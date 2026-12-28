import { useCallback, useEffect, useRef, useState } from 'react';
import invitationMusicSource from '../../../audio/light-in-the-dark.mp3';

export const MUSIC_PROGRESS_RADIUS = 22.5;
export const MUSIC_PROGRESS_CIRCUMFERENCE = 2 * Math.PI * MUSIC_PROGRESS_RADIUS;

export function useInvitationMusic() {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const ringRef = useRef<SVGCircleElement | null>(null);
    const startingRef = useRef(false);
    const userPausedRef = useRef(false);
    const resumeOnVisibleRef = useRef(false);
    const [playing, setPlaying] = useState(false);
    const [starting, setStarting] = useState(false);
    const [error, setError] = useState('');

    const syncProgress = useCallback(() => {
        const ring = ringRef.current;
        if (!ring) {
            return;
        }

        const audio = audioRef.current;
        const duration = audio?.duration ?? 0;
        const currentTime = audio?.currentTime ?? 0;
        const ratio =
            Number.isFinite(duration) && duration > 0
                ? Math.min(Math.max(currentTime / duration, 0), 1)
                : 0;
        const offset = MUSIC_PROGRESS_CIRCUMFERENCE * (1 - ratio);

        ring.style.strokeDashoffset = offset.toFixed(2);
        ring.style.opacity = ratio > 0.001 ? '1' : '0';
    }, []);

    const setProgressRing = useCallback(
        (node: SVGCircleElement | null) => {
            ringRef.current = node;
            if (node) {
                syncProgress();
            }
        },
        [syncProgress],
    );

    const stop = useCallback(
        (options?: { userInitiated?: boolean }) => {
            if (options?.userInitiated) {
                userPausedRef.current = true;
                resumeOnVisibleRef.current = false;
            }
            const audio = audioRef.current;
            if (audio) {
                audio.pause();
            }
            startingRef.current = false;
            setPlaying(false);
            setStarting(false);
            syncProgress();
        },
        [syncProgress],
    );

    const start = useCallback(
        async (options?: {
            silent?: boolean;
            force?: boolean;
            fromGesture?: boolean;
        }) => {
            const audio = audioRef.current;
            if (!audio || !audio.paused) {
                return;
            }
            if (!options?.force && userPausedRef.current) {
                return;
            }
            // Jangan biarkan upaya autoplay latar sebelumnya memblokir ketukan
            // pengguna asli (click/touchend/Buka Undangan) di Safari/Chrome.
            if (
                startingRef.current &&
                !options?.fromGesture &&
                !options?.force
            ) {
                return;
            }

            if (options?.force) {
                userPausedRef.current = false;
            }

            startingRef.current = true;
            setStarting(true);
            setError('');

            try {
                const playResult = audio.play();
                if (playResult !== undefined) {
                    await playResult;
                }
                if (audioRef.current === audio) {
                    setPlaying(true);
                }
            } catch {
                if (audioRef.current === audio) {
                    audio.pause();
                    setPlaying(false);
                    if (!options?.silent) {
                        setError(
                            'Musik belum dapat diputar. Ketuk tombol musik untuk mencoba lagi.',
                        );
                    }
                }
            } finally {
                if (audioRef.current === audio) {
                    startingRef.current = false;
                    setStarting(false);
                }
            }
        },
        [],
    );

    useEffect(() => {
        const audio = new Audio(invitationMusicSource);
        audio.loop = true;
        audio.preload = 'auto';
        audio.volume = 0.65;
        audio.setAttribute('playsinline', '');
        audio.load();

        startingRef.current = false;
        audioRef.current = audio;

        let unlockAttached = false;

        const detachUnlockListeners = () => {
            if (!unlockAttached) {
                return;
            }
            unlockAttached = false;
            window.removeEventListener('click', handleFirstGesture, true);
            window.removeEventListener('touchend', handleFirstGesture, true);
            window.removeEventListener('pointerup', handleFirstGesture, true);
            window.removeEventListener('keydown', handleFirstGesture, true);
        };

        const handleFirstGesture = (event: Event) => {
            if (userPausedRef.current || !audio.paused) {
                detachUnlockListeners();
                return;
            }
            const target = event.target;
            if (
                target instanceof Element &&
                target.closest('.music-control') !== null
            ) {
                return;
            }
            void start({ silent: true, fromGesture: true });
        };

        const attachUnlockListeners = () => {
            if (unlockAttached) {
                return;
            }
            unlockAttached = true;
            window.addEventListener('click', handleFirstGesture, {
                capture: true,
                passive: true,
            });
            window.addEventListener('touchend', handleFirstGesture, {
                capture: true,
                passive: true,
            });
            window.addEventListener('pointerup', handleFirstGesture, {
                capture: true,
                passive: true,
            });
            window.addEventListener('keydown', handleFirstGesture, {
                capture: true,
                passive: true,
            });
        };

        const handlePlay = () => {
            detachUnlockListeners();
            setPlaying(true);
            setError('');
            syncProgress();
        };

        const handlePause = () => {
            setPlaying(false);
            syncProgress();
        };

        const handleCanPlay = () => {
            if (audio.paused && !userPausedRef.current && !document.hidden) {
                void start({ silent: true });
            }
        };

        audio.addEventListener('play', handlePlay);
        audio.addEventListener('pause', handlePause);
        audio.addEventListener('canplay', handleCanPlay, { once: true });
        audio.addEventListener('timeupdate', syncProgress);
        audio.addEventListener('loadedmetadata', syncProgress);
        audio.addEventListener('durationchange', syncProgress);
        audio.addEventListener('seeked', syncProgress);

        const onVisibilityChange = () => {
            if (document.hidden) {
                resumeOnVisibleRef.current = !audio.paused;
                stop();
            } else if (resumeOnVisibleRef.current && !userPausedRef.current) {
                resumeOnVisibleRef.current = false;
                void start({ silent: true });
            }
        };

        const onPageHide = () => {
            resumeOnVisibleRef.current = !audio.paused;
            stop();
        };

        document.addEventListener('visibilitychange', onVisibilityChange);
        window.addEventListener('pagehide', onPageHide);

        // Pasang listener interaksi sejak awal sekaligus langsung coba putar
        // musik otomatis begitu halaman terbuka. Jika browser mengizinkan
        // autoplay, musik langsung menyala; jika browser memblokir suara
        // sebelum interaksi pertama (kebijakan iOS Safari/Chrome), sentuhan
        // atau klik pertama di mana saja langsung memutarnya seketika.
        attachUnlockListeners();
        void start({ silent: true });

        return () => {
            detachUnlockListeners();
            document.removeEventListener(
                'visibilitychange',
                onVisibilityChange,
            );
            window.removeEventListener('pagehide', onPageHide);
            audio.removeEventListener('play', handlePlay);
            audio.removeEventListener('pause', handlePause);
            audio.removeEventListener('canplay', handleCanPlay);
            audio.removeEventListener('timeupdate', syncProgress);
            audio.removeEventListener('loadedmetadata', syncProgress);
            audio.removeEventListener('durationchange', syncProgress);
            audio.removeEventListener('seeked', syncProgress);
            audio.pause();
            audio.removeAttribute('src');
            audio.load();
            if (audioRef.current === audio) {
                audioRef.current = null;
                startingRef.current = false;
            }
        };
    }, [start, stop, syncProgress]);

    useEffect(() => {
        syncProgress();
        if (!playing) {
            return;
        }

        const interval = window.setInterval(syncProgress, 100);

        return () => {
            window.clearInterval(interval);
        };
    }, [playing, syncProgress]);

    return {
        playing,
        starting,
        error,
        start,
        stop,
        setProgressRing,
        toggle: () => {
            if (playing) {
                stop({ userInitiated: true });
            } else {
                void start({ force: true, fromGesture: true });
            }
        },
    };
}
