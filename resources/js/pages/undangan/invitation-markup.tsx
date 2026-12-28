import {
    ArrowDown,
    ArrowUpRight,
    BookOpen,
    CalendarDays,
    Check,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Clock,
    Copy,
    Gift,
    Heart,
    House,
    Images,
    MapPin,
    MessageCircle,
    Music,
    Pause,
    Play,
    Send,
    Sparkles,
    X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ProtectedText } from '@/components/protected-text';
import { EditorialScenicPanel, InvitationCover } from './invitation-cover';
import {
    attendanceLabels,
    formatAccountNumber,
    getGoogleCalendarUrl,
    invitation,
    type GalleryPhoto,
} from './invitation-data';
import {
    EditorialCorner,
    EditorialMonogram,
    EditorialRule,
    GazetteBand,
} from './invitation-ornaments';
import type { useInvitation } from './use-invitation';
import {
    MUSIC_PROGRESS_CIRCUMFERENCE,
    MUSIC_PROGRESS_RADIUS,
} from './use-invitation-music';

const navigation = [
    { id: 'beranda', label: 'Awal', icon: House },
    { id: 'kisah', label: 'Kisah', icon: BookOpen },
    { id: 'mempelai', label: 'Mempelai', icon: Heart },
    { id: 'acara', label: 'Acara', icon: CalendarDays },
    { id: 'galeri', label: 'Galeri', icon: Images },
    { id: 'ucapan', label: 'RSVP', icon: MessageCircle },
];

type CountdownParts = {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    finished: boolean;
};

function computeCountdown(targetIso: string): CountdownParts {
    const diff = new Date(targetIso).getTime() - Date.now();
    if (Number.isNaN(diff) || diff <= 0) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0, finished: true };
    }
    const totalSeconds = Math.floor(diff / 1000);
    return {
        days: Math.floor(totalSeconds / 86400),
        hours: Math.floor((totalSeconds % 86400) / 3600),
        minutes: Math.floor((totalSeconds % 3600) / 60),
        seconds: totalSeconds % 60,
        finished: false,
    };
}

function useCountdown(targetIso: string): CountdownParts {
    const [parts, setParts] = useState<CountdownParts>(() =>
        computeCountdown(targetIso),
    );

    useEffect(() => {
        const tick = () => setParts(computeCountdown(targetIso));
        tick();
        const interval = window.setInterval(tick, 1000);
        return () => window.clearInterval(interval);
    }, [targetIso]);

    return parts;
}

function useIsMobileLayout(): boolean {
    const [isMobile, setIsMobile] = useState(() =>
        typeof window !== 'undefined'
            ? window.matchMedia('(max-width: 960px)').matches
            : false,
    );

    useEffect(() => {
        const media = window.matchMedia('(max-width: 960px)');
        const sync = () => setIsMobile(media.matches);
        sync();
        if (typeof media.addEventListener === 'function') {
            media.addEventListener('change', sync);
            return () => media.removeEventListener('change', sync);
        }
        media.addListener(sync);
        return () => media.removeListener(sync);
    }, []);

    return isMobile;
}

function CopyButton({
    value,
    label,
    ariaLabel,
}: {
    value: string;
    label: string;
    ariaLabel: string;
}) {
    const [copied, setCopied] = useState(false);
    const [failed, setFailed] = useState(false);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(
        () => () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        },
        [],
    );

    const handleCopy = async () => {
        if (timerRef.current) clearTimeout(timerRef.current);

        let success = false;
        try {
            await navigator.clipboard.writeText(value);
            success = true;
        } catch {
            const focused = document.activeElement as HTMLElement | null;
            const input = document.createElement('textarea');
            input.value = value;
            input.readOnly = true;
            input.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
            document.body.append(input);
            input.select();
            try {
                success = document.execCommand('copy');
            } catch {
                success = false;
            } finally {
                input.remove();
                focused?.focus({ preventScroll: true });
            }
        }

        setCopied(success);
        setFailed(!success);
        timerRef.current = setTimeout(() => {
            setCopied(false);
            setFailed(false);
        }, 2500);
    };

    return (
        <button
            type="button"
            className="copy-button"
            aria-label={ariaLabel}
            onClick={() => void handleCopy()}
        >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? 'Tersalin' : failed ? 'Salin manual' : label}</span>
        </button>
    );
}

function GalleryLightbox({
    photos,
    activeIndex,
    onClose,
    onNavigate,
}: {
    photos: GalleryPhoto[];
    activeIndex: number;
    onClose: () => void;
    onNavigate: (nextIndex: number) => void;
}) {
    const photo = photos[activeIndex];

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            } else if (event.key === 'ArrowRight') {
                onNavigate((activeIndex + 1) % photos.length);
            } else if (event.key === 'ArrowLeft') {
                onNavigate((activeIndex - 1 + photos.length) % photos.length);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [activeIndex, onClose, onNavigate, photos.length]);

    if (!photo) return null;

    return (
        <div
            className="gallery-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={photo.caption}
            onClick={onClose}
        >
            <div
                className="gallery-lightbox__dialog"
                onClick={(event) => event.stopPropagation()}
            >
                <button
                    type="button"
                    className="gallery-lightbox__close"
                    onClick={onClose}
                    aria-label="Tutup pratinjau foto"
                >
                    <X size={20} />
                </button>
                <button
                    type="button"
                    className="gallery-lightbox__nav gallery-lightbox__nav--prev"
                    onClick={() =>
                        onNavigate(
                            (activeIndex - 1 + photos.length) % photos.length,
                        )
                    }
                    aria-label="Foto sebelumnya"
                >
                    <ChevronLeft size={22} />
                </button>
                <figure className="gallery-lightbox__figure">
                    <img
                        src={photo.src}
                        alt={photo.alt}
                        width={photo.width}
                        height={photo.height}
                    />
                    <figcaption>
                        <span>NO. {photo.id}</span> {photo.caption}
                    </figcaption>
                </figure>
                <button
                    type="button"
                    className="gallery-lightbox__nav gallery-lightbox__nav--next"
                    onClick={() =>
                        onNavigate((activeIndex + 1) % photos.length)
                    }
                    aria-label="Foto berikutnya"
                >
                    <ChevronRight size={22} />
                </button>
            </div>
        </div>
    );
}

export function InvitationMarkup({
    guestName,
    model,
}: {
    guestName: string;
    model: ReturnType<typeof useInvitation>;
}) {
    const opened = model.coverPhase === 'open';
    const shellMounted = model.coverPhase !== 'closed';
    const isMobileLayout = useIsMobileLayout();
    const countdown = useCountdown(invitation.date.countdownTargetIso);
    const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

    const couplePeople = [invitation.bride, invitation.groom];

    return (
        <>
            {!opened && <InvitationCover guestName={guestName} model={model} />}
            {shellMounted && (
                <div
                    className="invitation-shell"
                    inert={!opened}
                    aria-hidden={!opened || undefined}
                >
                    <aside
                        className="invitation-aside"
                        aria-label={invitation.coupleDisplay.pairAria}
                    >
                        {!isMobileLayout && (
                            <EditorialScenicPanel variant="aside" />
                        )}
                    </aside>

                    <main className="invitation-content">
                        {/* 01 · HERO SECTION — EDITORIAL NOIR POSTER */}
                        <section id="beranda" className="hero-noir-section">
                            <div
                                className="hero-noir-section__glow"
                                aria-hidden="true"
                            />

                            <div className="hero-noir-section__inner">
                                <div className="page-topline">
                                    <span>
                                        {invitation.monogram.first} &amp;{' '}
                                        {invitation.monogram.second}
                                    </span>
                                    <span>UNDANGAN PERNIKAHAN</span>
                                    <span>{invitation.date.numericLabel}</span>
                                </div>

                                <div className="hero-editorial-stage hero-stagger">
                                    <p className="eyebrow">
                                        The Wedding Edition ·{' '}
                                        {invitation.date.cityLabel}
                                    </p>

                                    <h1
                                        ref={model.mainTitleRef}
                                        tabIndex={-1}
                                        className="hero-editorial-title"
                                    >
                                        <ProtectedText>
                                            {
                                                invitation.coupleDisplay
                                                    .firstShort
                                            }
                                        </ProtectedText>
                                        <span className="editorial-amp">
                                            &amp;
                                        </span>
                                        <ProtectedText>
                                            {
                                                invitation.coupleDisplay
                                                    .secondShort
                                            }
                                        </ProtectedText>
                                    </h1>

                                    <p className="hero-editorial-date">
                                        {invitation.date.fullLabel}
                                    </p>

                                    <div className="hero-poster">
                                        <EditorialCorner
                                            position="top-left"
                                            tone="gold"
                                        />
                                        <EditorialCorner
                                            position="top-right"
                                            tone="gold"
                                        />
                                        <EditorialCorner
                                            position="bottom-left"
                                            tone="gold"
                                        />
                                        <EditorialCorner
                                            position="bottom-right"
                                            tone="gold"
                                        />
                                        <div className="hero-poster__media">
                                            <img
                                                src={
                                                    invitation.coupleHeroPhoto
                                                        .src
                                                }
                                                alt={
                                                    invitation.coupleHeroPhoto
                                                        .alt
                                                }
                                                width={
                                                    invitation.coupleHeroPhoto
                                                        .width
                                                }
                                                height={
                                                    invitation.coupleHeroPhoto
                                                        .height
                                                }
                                                loading="eager"
                                                decoding="async"
                                            />
                                        </div>
                                        <div className="hero-poster__caption">
                                            <span>
                                                {
                                                    invitation.coupleDisplay
                                                        .pairLabel
                                                }
                                            </span>
                                            <span>
                                                {invitation.date.compactLabel}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="hero-countdown">
                                    {countdown.finished ? (
                                        <p className="countdown-finished">
                                            Hari Bahagia Telah Tiba
                                        </p>
                                    ) : (
                                        <div
                                            className="countdown-grid"
                                            aria-label="Hitung mundur hari pernikahan"
                                        >
                                            {[
                                                {
                                                    value: countdown.days,
                                                    label: 'Hari',
                                                },
                                                {
                                                    value: countdown.hours,
                                                    label: 'Jam',
                                                },
                                                {
                                                    value: countdown.minutes,
                                                    label: 'Menit',
                                                },
                                                {
                                                    value: countdown.seconds,
                                                    label: 'Detik',
                                                },
                                            ].map((unit) => (
                                                <div
                                                    className="countdown-pill"
                                                    key={unit.label}
                                                >
                                                    <strong>
                                                        {String(
                                                            unit.value,
                                                        ).padStart(2, '0')}
                                                    </strong>
                                                    <span>{unit.label}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <a
                                    className="text-link hero-scroll"
                                    href="#kisah"
                                >
                                    Baca kisah kami <ArrowDown size={15} />
                                </a>
                            </div>
                        </section>

                        {/* 02 · KISAH KAMI — NEWSPRINT GAZETTE EDITION */}
                        <section
                            id="kisah"
                            className="story-section section-paper section-spacing"
                        >
                            <div className="gazette-masthead" data-reveal>
                                <GazetteBand
                                    leftText="THE WEDDING CHRONICLE"
                                    rightText="EDISI SPESIAL · NGAWI"
                                    tone="paper"
                                />
                                <p className="eyebrow eyebrow--ink">
                                    Our Love Story
                                </p>
                                <h2>Kisah Kami</h2>
                                <p className="gazette-lead">
                                    Empat babak perjalanan dari pertemuan
                                    singkat hingga mengukir janji suci untuk
                                    memulai hidup baru bersama.
                                </p>
                            </div>

                            <figure className="gazette-feature" data-reveal>
                                <div className="gazette-feature__frame">
                                    <img
                                        src={invitation.storyLeadPhoto.src}
                                        alt={invitation.storyLeadPhoto.alt}
                                        width={invitation.storyLeadPhoto.width}
                                        height={
                                            invitation.storyLeadPhoto.height
                                        }
                                        loading="lazy"
                                        decoding="async"
                                    />
                                </div>
                                <figcaption>
                                    <span>
                                        {invitation.storyLeadPhoto.caption}
                                    </span>
                                    <span>
                                        {invitation.coupleDisplay.pairLabel}
                                    </span>
                                </figcaption>
                            </figure>

                            <ol className="story-chapters">
                                {invitation.storyChapters.map((chapter) => (
                                    <li
                                        className="story-chapter"
                                        key={chapter.number}
                                        data-reveal
                                    >
                                        <div className="story-chapter__thumb">
                                            <img
                                                src={chapter.photo}
                                                alt={chapter.photoAlt}
                                                width={chapter.width}
                                                height={chapter.height}
                                                loading="lazy"
                                                decoding="async"
                                                style={{
                                                    objectPosition:
                                                        chapter.objectPosition ??
                                                        'center 40%',
                                                }}
                                            />
                                        </div>
                                        <div className="story-chapter__copy">
                                            <span className="story-chapter__index">
                                                BABAK {chapter.number}
                                            </span>
                                            <h3>{chapter.title}</h3>
                                            <p>{chapter.body}</p>
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        </section>

                        {/* 03 · MEMPELAI — BRIDE FIRST (AGIS & FEBRI) */}
                        <section
                            id="mempelai"
                            className="couple-section section-obsidian section-spacing"
                        >
                            <div className="section-heading" data-reveal>
                                <p className="eyebrow">
                                    Bismillahirrahmanirrahim
                                </p>
                                <p className="salam-heading">
                                    Assalamu’alaikum Warahmatullahi Wabarakatuh
                                </p>
                                <h2>Mempelai Berbahagia</h2>
                                <EditorialRule tone="gold" />
                                <p>
                                    Dengan memohon rahmat dan rida Allah SWT,
                                    kami bermaksud menyelenggarakan pernikahan
                                    putra-putri kami:
                                </p>
                            </div>

                            <div className="couple-profiles">
                                {couplePeople.map((person, index) => (
                                    <div
                                        key={person.short}
                                        className="couple-profile-group"
                                    >
                                        <article
                                            className="couple-card"
                                            data-reveal
                                        >
                                            <EditorialCorner
                                                position="top-left"
                                                tone="gold"
                                            />
                                            <EditorialCorner
                                                position="bottom-right"
                                                tone="gold"
                                            />
                                            <div className="couple-card__frame">
                                                <img
                                                    src={person.photo}
                                                    alt={person.photoAlt}
                                                    loading="lazy"
                                                    decoding="async"
                                                    width={person.photoWidth}
                                                    height={person.photoHeight}
                                                    style={{
                                                        objectPosition:
                                                            person.photoPosition,
                                                    }}
                                                />
                                            </div>
                                            <p className="eyebrow couple-card__role">
                                                {person.role}
                                            </p>
                                            <ProtectedText
                                                as="h3"
                                                className="couple-card__name"
                                            >
                                                {person.full}
                                            </ProtectedText>
                                            <p className="couple-card__parents">
                                                {person.childLabel}
                                                <br />
                                                <ProtectedText>
                                                    {person.father}
                                                </ProtectedText>
                                                <br />
                                                <ProtectedText>
                                                    &amp; {person.mother}
                                                </ProtectedText>
                                            </p>
                                        </article>

                                        {index === 0 && (
                                            <div
                                                className="couple-connector"
                                                aria-hidden="true"
                                            >
                                                <span className="couple-connector__line" />
                                                <span className="couple-connector__amp">
                                                    &amp;
                                                </span>
                                                <span className="couple-connector__line" />
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* 04 · RANGKAIAN ACARA — AKAD NIKAH & RESEPSI */}
                        <section
                            id="acara"
                            className="events-section section-dusk section-spacing"
                        >
                            <div className="section-heading" data-reveal>
                                <p className="eyebrow">Save The Date</p>
                                <h2>Rangkaian Acara</h2>
                                <EditorialRule
                                    tone="gold"
                                    label={invitation.date.numericLabel}
                                />
                                <p>
                                    Merupakan suatu kehormatan dan kebahagiaan
                                    bagi kami apabila Bapak/Ibu/Saudara/i
                                    berkenan hadir untuk memberikan doa restu.
                                </p>
                            </div>

                            <div className="event-list">
                                {invitation.events.map((event) => (
                                    <article
                                        className="event-card"
                                        key={event.name}
                                        data-reveal
                                    >
                                        <EditorialCorner
                                            position="top-left"
                                            tone="gold"
                                        />
                                        <EditorialCorner
                                            position="bottom-right"
                                            tone="gold"
                                        />
                                        <div className="event-card__header">
                                            <span className="event-card__index">
                                                {event.number}
                                            </span>
                                            <p className="eyebrow event-card__sub">
                                                {event.subtitle}
                                            </p>
                                            <h3>{event.name}</h3>
                                        </div>

                                        <div className="event-date">
                                            <span className="event-date__day">
                                                {event.day}
                                            </span>
                                            <strong>{event.date}</strong>
                                            <span className="event-date__month">
                                                {event.month}
                                            </span>
                                        </div>

                                        <div className="event-info">
                                            <p className="event-time">
                                                <Clock size={14} />
                                                <span>{event.time}</span>
                                            </p>
                                            <h4>{event.venue}</h4>
                                            <ProtectedText
                                                as="p"
                                                className="event-address"
                                            >
                                                {event.address}
                                            </ProtectedText>
                                        </div>

                                        <a
                                            className="location-button"
                                            href={event.mapsUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            <MapPin size={15} />
                                            <span>Buka Google Maps</span>
                                            <ArrowUpRight size={14} />
                                        </a>
                                    </article>
                                ))}
                            </div>

                            <div className="calendar-action" data-reveal>
                                <a
                                    className="noir-button noir-button--sheen"
                                    href={getGoogleCalendarUrl()}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    <CalendarDays size={16} />
                                    <span>Simpan ke Google Calendar</span>
                                    <ArrowUpRight size={15} />
                                </a>
                                <p className="calendar-note">
                                    Tambahkan pengingat{' '}
                                    {invitation.date.fullLabel} ke kalender
                                    Anda.
                                </p>
                            </div>
                        </section>

                        {/* 05 · GALERI POTRET — DARKROOM EDITORIAL */}
                        <section
                            id="galeri"
                            className="gallery-section section-obsidian section-spacing"
                            aria-label="Galeri foto"
                        >
                            <div className="section-heading" data-reveal>
                                <p className="eyebrow">
                                    Editorial Contact Sheet
                                </p>
                                <h2>Galeri Potret</h2>
                                <EditorialRule tone="gold" />
                                <p>Ketuk foto untuk melihat tampilan penuh.</p>
                            </div>

                            <div className="gallery-grid">
                                {invitation.gallery.map((photo, index) => (
                                    <figure
                                        key={photo.id}
                                        data-reveal
                                        className={`gallery-photo${photo.featured ? ' gallery-photo--featured' : ''}`}
                                    >
                                        <button
                                            type="button"
                                            className="gallery-photo__trigger"
                                            onClick={() =>
                                                setLightboxIndex(index)
                                            }
                                            aria-label={`Perbesar foto: ${photo.caption}`}
                                        >
                                            <img
                                                src={photo.src}
                                                alt={photo.alt}
                                                loading="lazy"
                                                decoding="async"
                                                width={photo.width}
                                                height={photo.height}
                                                style={{
                                                    objectPosition:
                                                        photo.objectPosition ??
                                                        'center 42%',
                                                }}
                                            />
                                        </button>
                                        <figcaption>
                                            <span>NO. {photo.id}</span>
                                            <em>{photo.caption}</em>
                                        </figcaption>
                                    </figure>
                                ))}
                            </div>
                        </section>

                        {/* 06 · TANDA KASIH — WEDDING GIFT */}
                        <section
                            id="hadiah"
                            className="gift-section section-dusk section-spacing"
                        >
                            <div className="section-heading" data-reveal>
                                <Gift
                                    size={26}
                                    strokeWidth={1.3}
                                    className="section-icon"
                                />
                                <p className="eyebrow">Wedding Gift</p>
                                <h2>Tanda Kasih</h2>
                                <EditorialRule tone="gold" />
                                <p>
                                    Doa restu Anda merupakan karunia yang sangat
                                    berarti bagi kami. Apabila berkenan berbagi
                                    tanda kasih, dapat melalui:
                                </p>
                            </div>

                            <div className="gift-details" data-reveal>
                                <details open>
                                    <summary>
                                        <span>01</span> Transfer Rekening{' '}
                                        <ChevronDown size={18} />
                                    </summary>
                                    <div className="gift-detail-body gift-account-list">
                                        {invitation.gifts.map((account) => (
                                            <div
                                                className="gift-account-card"
                                                key={account.id}
                                            >
                                                <ProtectedText className="eyebrow gift-provider">
                                                    {account.provider}
                                                </ProtectedText>
                                                <ProtectedText
                                                    as="strong"
                                                    className="account-number"
                                                >
                                                    {formatAccountNumber(
                                                        account.number,
                                                    )}
                                                </ProtectedText>
                                                <p className="account-holder">
                                                    a.n.{' '}
                                                    <ProtectedText>
                                                        {account.holder}
                                                    </ProtectedText>
                                                </p>
                                                <CopyButton
                                                    value={account.number}
                                                    label="Salin nomor rekening"
                                                    ariaLabel={`Salin nomor ${account.provider}`}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </details>

                                <details>
                                    <summary>
                                        <span>02</span> Kirim Hadiah{' '}
                                        <ChevronDown size={18} />
                                    </summary>
                                    <div className="gift-detail-body">
                                        <div className="gift-account-card">
                                            <p className="eyebrow gift-provider">
                                                Alamat Pengiriman
                                            </p>
                                            <p className="gift-recipient">
                                                Penerima:{' '}
                                                <ProtectedText as="strong">
                                                    {
                                                        invitation.giftDelivery
                                                            .recipient
                                                    }
                                                </ProtectedText>
                                            </p>
                                            <ProtectedText
                                                as="p"
                                                className="gift-address"
                                            >
                                                {
                                                    invitation.giftDelivery
                                                        .address
                                                }
                                            </ProtectedText>
                                            <CopyButton
                                                value={`${invitation.giftDelivery.recipient} — ${invitation.giftDelivery.address}`}
                                                label="Salin alamat"
                                                ariaLabel="Salin alamat kirim hadiah"
                                            />
                                        </div>
                                    </div>
                                </details>
                            </div>
                        </section>

                        {/* 07 · RSVP & UCAPAN DOA — EDITORIAL PAPER EDITION */}
                        <section
                            id="ucapan"
                            className="rsvp-section section-paper section-spacing"
                        >
                            <div
                                className="section-heading section-heading--ink"
                                data-reveal
                            >
                                <p className="eyebrow eyebrow--ink">
                                    Ucapan &amp; Kehadiran
                                </p>
                                <h2>Titipkan Doa Restu</h2>
                                <EditorialRule tone="ink" />
                                <p>
                                    Konfirmasikan rencana kehadiran Anda dan
                                    tinggalkan sepatah doa untuk perjalanan baru
                                    kami.
                                </p>
                            </div>

                            <form
                                className="rsvp-form"
                                onSubmit={model.submitWish}
                            >
                                <label htmlFor="wish-name">Nama Anda</label>
                                <input
                                    id="wish-name"
                                    name="name"
                                    autoComplete="name"
                                    required
                                    maxLength={255}
                                    value={model.form.data.name}
                                    onChange={(event) =>
                                        model.form.setData(
                                            'name',
                                            event.target.value,
                                        )
                                    }
                                    aria-invalid={Boolean(
                                        model.form.errors.name,
                                    )}
                                    aria-describedby={
                                        model.form.errors.name
                                            ? 'name-error'
                                            : undefined
                                    }
                                />
                                {model.form.errors.name && (
                                    <p id="name-error" className="form-error">
                                        {model.form.errors.name}
                                    </p>
                                )}

                                <fieldset>
                                    <legend>Rencana kehadiran</legend>
                                    <div className="attendance-options">
                                        {Object.entries(attendanceLabels).map(
                                            ([value, label]) => (
                                                <label key={value}>
                                                    <input
                                                        type="radio"
                                                        name="attendance"
                                                        value={value}
                                                        required
                                                        checked={
                                                            model.form.data
                                                                .attendance ===
                                                            value
                                                        }
                                                        onChange={() =>
                                                            model.form.setData(
                                                                'attendance',
                                                                value as keyof typeof attendanceLabels,
                                                            )
                                                        }
                                                    />
                                                    <span>{label}</span>
                                                </label>
                                            ),
                                        )}
                                    </div>
                                </fieldset>
                                {model.form.errors.attendance && (
                                    <p className="form-error">
                                        {model.form.errors.attendance}
                                    </p>
                                )}

                                <label htmlFor="wish-message">
                                    Ucapan &amp; doa
                                </label>
                                <textarea
                                    id="wish-message"
                                    name="message"
                                    rows={4}
                                    required
                                    maxLength={1000}
                                    placeholder={`Tuliskan doa terbaik Anda untuk ${invitation.coupleDisplay.pairLabel}…`}
                                    value={model.form.data.message}
                                    onChange={(event) =>
                                        model.form.setData(
                                            'message',
                                            event.target.value,
                                        )
                                    }
                                    aria-invalid={Boolean(
                                        model.form.errors.message,
                                    )}
                                    aria-describedby={
                                        model.form.errors.message
                                            ? 'message-error'
                                            : undefined
                                    }
                                />
                                {model.form.errors.message && (
                                    <p
                                        id="message-error"
                                        className="form-error"
                                    >
                                        {model.form.errors.message}
                                    </p>
                                )}

                                <p className="form-hint">
                                    Nama, kehadiran, dan ucapan akan ditampilkan
                                    di halaman undangan.
                                </p>

                                <button
                                    className="noir-button noir-button--ink"
                                    disabled={model.form.processing}
                                    type="submit"
                                >
                                    <Send size={15} />
                                    <span>
                                        {model.form.processing
                                            ? 'Mengirim…'
                                            : 'Kirim Konfirmasi & Ucapan'}
                                    </span>
                                </button>

                                <p className="form-status" role="status">
                                    {model.formStatus}
                                </p>
                            </form>

                            <div className="wish-heading">
                                <h3>Doa-Doa Baik</h3>
                                <span>{model.wishTotal} ucapan</span>
                            </div>

                            <div className="wish-list">
                                {model.wishes.length ? (
                                    model.wishes.map((wish) => (
                                        <article className="wish" key={wish.id}>
                                            <div
                                                className="wish-avatar"
                                                aria-hidden="true"
                                            >
                                                {wish.name
                                                    .slice(0, 1)
                                                    .toLocaleUpperCase('id')}
                                            </div>
                                            <div>
                                                <div className="wish-meta">
                                                    <h4 translate="no">
                                                        {wish.name}
                                                    </h4>
                                                    <span className="wish-attendance">
                                                        {
                                                            attendanceLabels[
                                                                wish.attendance
                                                            ]
                                                        }
                                                    </span>
                                                </div>
                                                <p>{wish.message}</p>
                                            </div>
                                        </article>
                                    ))
                                ) : (
                                    <div className="wishes-empty">
                                        <Sparkles size={22} strokeWidth={1.3} />
                                        <p>
                                            Jadilah yang pertama menitipkan doa
                                            untuk{' '}
                                            {invitation.coupleDisplay.pairLabel}
                                            .
                                        </p>
                                    </div>
                                )}
                            </div>

                            {model.nextWishCursor && (
                                <button
                                    type="button"
                                    className="text-link text-link--ink wish-more-button"
                                    onClick={() => void model.loadMoreWishes()}
                                    disabled={model.wishesLoading}
                                >
                                    {model.wishesLoading
                                        ? 'Memuat ucapan…'
                                        : 'Baca ucapan lainnya'}{' '}
                                    <ChevronDown size={15} />
                                </button>
                            )}
                            {model.wishesError && (
                                <p className="form-error" role="alert">
                                    {model.wishesError}
                                </p>
                            )}
                        </section>

                        {/* 08 · FOOTER PENUTUP — CINEMA FINALE */}
                        <footer className="invitation-footer">
                            <div className="footer-inner">
                                <EditorialMonogram
                                    first={invitation.monogram.first}
                                    second={invitation.monogram.second}
                                    tone="gold"
                                    size="md"
                                    className="footer-monogram"
                                />
                                <p className="eyebrow">
                                    Wassalamu’alaikum Warahmatullahi Wabarakatuh
                                </p>
                                <p className="footer-thanks">
                                    Atas kehadiran serta doa restu
                                    Bapak/Ibu/Saudara/i, kami mengucapkan terima
                                    kasih yang sebesar-besarnya.
                                </p>
                                <h2 className="footer-names">
                                    <ProtectedText>
                                        {invitation.coupleDisplay.firstShort}
                                    </ProtectedText>
                                    <span className="editorial-amp">&amp;</span>
                                    <ProtectedText>
                                        {invitation.coupleDisplay.secondShort}
                                    </ProtectedText>
                                </h2>
                                <p className="footer-date">
                                    {invitation.date.compactLabel} ·{' '}
                                    {invitation.date.cityLabel.toUpperCase()}
                                </p>
                                <div className="footer-actions">
                                    <span className="footer-song">
                                        <Music size={12} />{' '}
                                        {invitation.musicTitle}
                                    </span>
                                    <a
                                        className="text-link footer-top-link"
                                        href="#beranda"
                                    >
                                        Kembali ke atas{' '}
                                        <ArrowUpRight size={15} />
                                    </a>
                                </div>
                            </div>
                        </footer>
                    </main>
                </div>
            )}

            {opened && (
                <nav className="noir-nav" aria-label="Bagian undangan">
                    {navigation.map(({ id, label, icon: Icon }) => (
                        <a
                            key={id}
                            href={`#${id}`}
                            aria-current={
                                model.activeSection === id
                                    ? 'location'
                                    : undefined
                            }
                        >
                            <Icon size={16} strokeWidth={1.6} />
                            <span>{label}</span>
                        </a>
                    ))}
                </nav>
            )}

            <div
                className={`music-control${!opened ? ' music-control--cover' : ''}`}
            >
                <button
                    type="button"
                    className={
                        model.music.starting && !model.music.playing
                            ? 'is-starting'
                            : model.music.playing
                              ? 'is-playing'
                              : undefined
                    }
                    onClick={model.music.toggle}
                    disabled={model.music.starting}
                    aria-label={
                        model.music.playing
                            ? `Jeda musik ${invitation.musicTitle}`
                            : `Putar musik ${invitation.musicTitle}`
                    }
                    aria-pressed={model.music.playing}
                >
                    <svg
                        className="music-progress"
                        viewBox="0 0 50 50"
                        aria-hidden="true"
                    >
                        <circle
                            className="music-progress__track"
                            cx="25"
                            cy="25"
                            r={MUSIC_PROGRESS_RADIUS}
                        />
                        <circle
                            ref={model.music.setProgressRing}
                            className="music-progress__bar"
                            cx="25"
                            cy="25"
                            r={MUSIC_PROGRESS_RADIUS}
                            strokeDasharray={MUSIC_PROGRESS_CIRCUMFERENCE}
                            strokeDashoffset={MUSIC_PROGRESS_CIRCUMFERENCE}
                        />
                    </svg>
                    <span className="music-control__icon">
                        {model.music.playing ? (
                            <Pause size={16} />
                        ) : (
                            <Play size={16} />
                        )}
                    </span>
                </button>
                {model.music.error && <p role="alert">{model.music.error}</p>}
            </div>

            {lightboxIndex !== null && (
                <GalleryLightbox
                    photos={invitation.gallery}
                    activeIndex={lightboxIndex}
                    onClose={() => setLightboxIndex(null)}
                    onNavigate={setLightboxIndex}
                />
            )}
        </>
    );
}
