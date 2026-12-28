import { ArrowUpRight, MailOpen } from 'lucide-react';
import { useEffect, useRef, type PointerEvent } from 'react';
import { ProtectedText } from '@/components/protected-text';
import { invitation } from './invitation-data';
import { dismissInvitationLoader } from './invitation-loader';
import {
    DuskEmbers,
    EditorialCorner,
    EditorialMonogram,
    EditorialRule,
} from './invitation-ornaments';
import type { useInvitation } from './use-invitation';

export function EditorialScenicPanel({
    className = '',
    priority = false,
    variant = 'cover',
}: {
    className?: string;
    priority?: boolean;
    variant?: 'cover' | 'aside';
}) {
    const depthRef = useRef<HTMLDivElement>(null);
    const bgImgRef = useRef<HTMLImageElement>(null);
    const tiltFrameRef = useRef(0);
    const pointerRef = useRef<{ x: number; y: number } | null>(null);

    useEffect(() => {
        if (!priority) return;

        let cancelled = false;
        let raf1 = 0;
        let raf2 = 0;
        let fontTimer = 0;
        const cleanups: Array<() => void> = [];

        const criticalImages = [bgImgRef.current].filter(
            (img): img is HTMLImageElement => img !== null,
        );

        const waitForImage = (img: HTMLImageElement): Promise<void> =>
            new Promise((resolve) => {
                let settled = false;
                const finish = () => {
                    if (settled) return;
                    settled = true;
                    window.clearTimeout(fallbackTimer);
                    resolve();
                };
                const fallbackTimer = window.setTimeout(finish, 3000);

                const decodeAndResolve = () => {
                    if (
                        typeof img.decode === 'function' &&
                        img.naturalWidth > 0
                    ) {
                        void img.decode().then(finish, finish);
                        return;
                    }
                    finish();
                };

                if (img.complete) {
                    decodeAndResolve();
                    return;
                }

                const onSettled = () => {
                    img.removeEventListener('load', onSettled);
                    img.removeEventListener('error', onSettled);
                    decodeAndResolve();
                };

                img.addEventListener('load', onSettled, { once: true });
                img.addEventListener('error', onSettled, { once: true });
                cleanups.push(() => {
                    window.clearTimeout(fallbackTimer);
                    img.removeEventListener('load', onSettled);
                    img.removeEventListener('error', onSettled);
                });
            });

        const waitForImages = Promise.all(criticalImages.map(waitForImage));

        const waitForFonts =
            'fonts' in document && document.fonts?.ready
                ? Promise.race([
                      document.fonts.ready.catch(() => undefined),
                      new Promise<void>((resolve) => {
                          fontTimer = window.setTimeout(resolve, 2500);
                      }),
                  ])
                : Promise.resolve();

        void Promise.all([waitForImages, waitForFonts]).then(() => {
            if (cancelled) return;
            raf1 = window.requestAnimationFrame(() => {
                raf2 = window.requestAnimationFrame(() => {
                    if (!cancelled) {
                        dismissInvitationLoader();
                    }
                });
            });
        });

        return () => {
            cancelled = true;
            cleanups.forEach((cleanup) => cleanup());
            if (fontTimer) window.clearTimeout(fontTimer);
            if (raf1) window.cancelAnimationFrame(raf1);
            if (raf2) window.cancelAnimationFrame(raf2);
        };
    }, [priority]);

    useEffect(
        () => () => {
            if (tiltFrameRef.current) {
                window.cancelAnimationFrame(tiltFrameRef.current);
            }
        },
        [],
    );

    const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
        if (
            event.pointerType !== 'mouse' ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            return;
        }
        const target = event.currentTarget;
        pointerRef.current = { x: event.clientX, y: event.clientY };
        if (tiltFrameRef.current) return;
        tiltFrameRef.current = window.requestAnimationFrame(() => {
            tiltFrameRef.current = 0;
            const point = pointerRef.current;
            const depth = depthRef.current;
            if (!point || !depth) return;
            const bounds = target.getBoundingClientRect();
            if (!bounds.width || !bounds.height) return;
            depth.style.setProperty(
                '--shift-x',
                `${((point.x - bounds.left) / bounds.width - 0.5) * -12}px`,
            );
            depth.style.setProperty(
                '--shift-y',
                `${((point.y - bounds.top) / bounds.height - 0.5) * -8}px`,
            );
        });
    };

    const handlePointerLeave = () => {
        if (tiltFrameRef.current) {
            window.cancelAnimationFrame(tiltFrameRef.current);
            tiltFrameRef.current = 0;
        }
        pointerRef.current = null;
        depthRef.current?.style.setProperty('--shift-x', '0px');
        depthRef.current?.style.setProperty('--shift-y', '0px');
    };

    return (
        <div
            className={`noir-stage noir-stage--${variant} ${className}`}
            data-ambient
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
        >
            <div className="noir-stage__depth" ref={depthRef}>
                <img
                    ref={bgImgRef}
                    data-cover-critical={priority ? '' : undefined}
                    className="noir-stage__photo"
                    data-loop
                    src={invitation.coverBackdrop.src}
                    alt={invitation.coverBackdrop.alt}
                    width={invitation.coverBackdrop.width}
                    height={invitation.coverBackdrop.height}
                    decoding={priority ? 'sync' : 'async'}
                    fetchPriority={priority ? 'high' : 'auto'}
                    loading={priority ? 'eager' : 'lazy'}
                />
                <div className="noir-stage__vignette" aria-hidden="true" />
                <div className="noir-stage__grain" aria-hidden="true" />

                <div className="noir-stage__frame" aria-hidden="true">
                    <EditorialCorner position="top-left" tone="gold" />
                    <EditorialCorner position="top-right" tone="gold" />
                    <EditorialCorner position="bottom-left" tone="gold" />
                    <EditorialCorner position="bottom-right" tone="gold" />
                </div>

                <div className="noir-stage__overlay">
                    <div className="noir-stage__masthead">
                        <span>THE WEDDING EDITION</span>
                        <span>{invitation.date.numericLabel}</span>
                    </div>

                    <div className="noir-stage__footbar">
                        <span>
                            <ProtectedText>
                                {invitation.coupleDisplay.pairLabel}
                            </ProtectedText>
                        </span>
                        <span className="noir-stage__footbar-rule" />
                        <span>{invitation.date.cityLabel.toUpperCase()}</span>
                    </div>
                </div>

                <DuskEmbers />
            </div>
        </div>
    );
}

/**
 * Full-screen Cinema Iris Aperture & Upward Curtain Lift Opening:
 * Completely distinct from twin sliding doors — opens with a golden cinema
 * projector sweep, expands a circular camera-lens iris with rotating brass
 * aperture rings while developing the couple portrait from monochrome B&W
 * into warm cinema tone, unveils masked editorial typography, and lifts
 * smoothly upward like a luxury projection screen / magazine cover turn.
 */
function CinemaApertureOpening({ onFinish }: { onFinish: () => void }) {
    return (
        <div
            className="cinema-aperture"
            aria-hidden="true"
            onAnimationEnd={(event) => {
                if (
                    event.target === event.currentTarget &&
                    event.animationName === 'cinema-aperture-end'
                ) {
                    onFinish();
                }
            }}
        >
            {/* Cinema letterbox film headers */}
            <div className="cinema-aperture__bar cinema-aperture__bar--top">
                <span>THE WEDDING EDITION</span>
                <span>{invitation.date.numericLabel}</span>
            </div>

            {/* Expanding circular camera-iris viewport */}
            <div className="cinema-iris">
                <img
                    className="cinema-iris__ambient"
                    src={invitation.coverBackdrop.src}
                    alt=""
                    width={invitation.coverBackdrop.width}
                    height={invitation.coverBackdrop.height}
                />
                <div className="cinema-iris__stage">
                    <img
                        className="cinema-iris__photo"
                        src={invitation.coupleHeroPhoto.src}
                        alt=""
                        width={invitation.coupleHeroPhoto.width}
                        height={invitation.coupleHeroPhoto.height}
                    />
                </div>
                <div className="cinema-iris__scrim" />
            </div>

            {/* Rotating golden camera aperture rings & viewfinder ticks */}
            <div className="aperture-rings">
                <span className="aperture-ring aperture-ring--outer" />
                <span className="aperture-ring aperture-ring--inner" />
                <span className="aperture-beam" />
            </div>

            {/* Masked editorial cinema title reveal */}
            <div className="aperture-title">
                <div className="aperture-title__clip">
                    <p className="aperture-title__eyebrow">
                        A New Chapter Begins
                    </p>
                </div>
                <div className="aperture-title__rule" />
                <div className="aperture-title__clip">
                    <p className="aperture-title__names">
                        {invitation.coupleDisplay.firstShort}
                        <span>&amp;</span>
                        {invitation.coupleDisplay.secondShort}
                    </p>
                </div>
                <div className="aperture-title__clip">
                    <p className="aperture-title__date">
                        {invitation.date.compactLabel} ·{' '}
                        {invitation.date.cityLabel.toUpperCase()}
                    </p>
                </div>
            </div>

            <div className="cinema-aperture__bar cinema-aperture__bar--bottom">
                <span>
                    {invitation.monogram.first} &amp;{' '}
                    {invitation.monogram.second}
                </span>
                <span>{invitation.date.cityLabel.toUpperCase()}</span>
            </div>
        </div>
    );
}

export function InvitationCover({
    guestName,
    model,
}: {
    guestName: string;
    model: ReturnType<typeof useInvitation>;
}) {
    return (
        <section
            id="cover"
            className={`noir-cover noir-cover--${model.coverPhase}`}
            aria-label="Sampul undangan"
        >
            <div className="cover-visual">
                <EditorialScenicPanel priority variant="cover" />
            </div>

            <div className="cover-editorial">
                <EditorialCorner position="top-left" tone="gold" />
                <EditorialCorner position="top-right" tone="gold" />
                <EditorialCorner position="bottom-left" tone="gold" />
                <EditorialCorner position="bottom-right" tone="gold" />

                <div className="cover-topline">
                    <span>ISSUE 01</span>
                    <span>{invitation.date.numericLabel}</span>
                </div>

                <div className="cover-mobile-photo">
                    <img
                        src={invitation.coverBackdrop.src}
                        alt={invitation.coverBackdrop.alt}
                        width={invitation.coverBackdrop.width}
                        height={invitation.coverBackdrop.height}
                        loading="eager"
                        decoding="sync"
                    />
                    <span className="cover-mobile-photo__tag">
                        {invitation.monogram.first} &amp;{' '}
                        {invitation.monogram.second}
                    </span>
                </div>

                <EditorialMonogram
                    first={invitation.monogram.first}
                    second={invitation.monogram.second}
                    tone="gold"
                    size="sm"
                    className="cover-monogram"
                />

                <p className="eyebrow">The Wedding Of</p>

                <h1 className="cover-title">
                    <ProtectedText>
                        {invitation.coupleDisplay.firstShort}
                    </ProtectedText>
                    <span className="editorial-amp">&amp;</span>
                    <ProtectedText>
                        {invitation.coupleDisplay.secondShort}
                    </ProtectedText>
                </h1>

                <p className="cover-date-line">
                    {invitation.date.fullLabel} · {invitation.date.cityLabel}
                </p>

                <EditorialRule tone="gold" className="cover-divider" />

                <div className="guest-card">
                    <p className="guest-card__salutation">
                        Kepada Yth. Bapak/Ibu/Saudara/i
                    </p>
                    <strong className="guest-card__name" translate="no">
                        {guestName}
                    </strong>
                    <p className="guest-card__note">
                        Tanpa mengurangi rasa hormat, kami mengundang Anda untuk
                        hadir dan memberikan doa restu pada hari bahagia kami.
                    </p>
                </div>

                {model.coverPhase === 'closed' ? (
                    <button
                        type="button"
                        className="noir-button noir-button--sheen"
                        onClick={model.openInvitation}
                    >
                        <MailOpen size={17} />
                        <span>Buka Undangan</span>
                        <ArrowUpRight size={16} />
                    </button>
                ) : (
                    <span className="cover-opening-label" role="status">
                        Membuka undangan…
                    </span>
                )}

                <p className="cover-footnote">
                    Mohon maaf apabila ada kesalahan penulisan nama atau gelar.
                </p>
            </div>

            {model.coverPhase === 'exiting' && (
                <>
                    <CinemaApertureOpening onFinish={model.finishOpening} />
                    <button
                        type="button"
                        className="opening-skip"
                        onClick={model.finishOpening}
                    >
                        Lewati animasi <ArrowUpRight size={15} />
                    </button>
                </>
            )}
        </section>
    );
}
