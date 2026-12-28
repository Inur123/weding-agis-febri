import type { CSSProperties } from 'react';

type Tone = 'gold' | 'ink' | 'ivory';

/**
 * Architectural editorial frame corner ticks inspired by cinema viewfinders
 * and luxury monochrome print editions.
 */
export function EditorialCorner({
    position,
    tone = 'gold',
    className = '',
}: {
    position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
    tone?: Tone;
    className?: string;
}) {
    return (
        <span
            className={`editorial-corner editorial-corner--${position} editorial-corner--${tone} ${className}`}
            aria-hidden="true"
        >
            <svg viewBox="0 0 28 28" fill="none">
                <path
                    d="M1 27V1H27"
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeOpacity="0.65"
                />
                <circle
                    cx="6"
                    cy="6"
                    r="1.4"
                    fill="currentColor"
                    fillOpacity="0.8"
                />
            </svg>
        </span>
    );
}

/**
 * Fine editorial horizontal hairline divider with central four-point diamond star.
 */
export function EditorialRule({
    tone = 'gold',
    label,
    className = '',
}: {
    tone?: Tone;
    label?: string;
    className?: string;
}) {
    return (
        <div
            className={`editorial-rule editorial-rule--${tone} ${className}`}
            aria-hidden="true"
        >
            <span className="editorial-rule__line" />
            {label ? (
                <span className="editorial-rule__label">{label}</span>
            ) : (
                <svg
                    className="editorial-rule__star"
                    viewBox="0 0 20 20"
                    width="14"
                    height="14"
                    fill="none"
                >
                    <path
                        d="M10 1L11.8 8.2L19 10L11.8 11.8L10 19L8.2 11.8L1 10L8.2 8.2L10 1Z"
                        fill="currentColor"
                    />
                </svg>
            )}
            <span className="editorial-rule__line" />
        </div>
    );
}

/**
 * Newspaper / magazine double hairline masthead divider.
 */
export function GazetteBand({
    leftText,
    rightText,
    tone = 'dark',
}: {
    leftText: string;
    rightText: string;
    tone?: 'dark' | 'paper';
}) {
    return (
        <div
            className={`gazette-band gazette-band--${tone}`}
            aria-hidden="true"
        >
            <span>{leftText}</span>
            <span className="gazette-band__dot" />
            <span>{rightText}</span>
        </div>
    );
}

/**
 * Minimalist geometric cinema monogram crest (A · F).
 */
export function EditorialMonogram({
    first,
    second,
    tone = 'gold',
    size = 'md',
    className = '',
}: {
    first: string;
    second: string;
    tone?: Tone;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}) {
    return (
        <div
            className={`editorial-monogram editorial-monogram--${tone} editorial-monogram--${size} ${className}`}
            aria-hidden="true"
        >
            <span className="editorial-monogram__ring" />
            <span className="editorial-monogram__letters">
                <span>{first}</span>
                <em>&amp;</em>
                <span>{second}</span>
            </span>
        </div>
    );
}

/**
 * Subtle warm dusk lantern bokeh motes drifting softly in dark cinema panels.
 */
const emberSeeds = [
    { left: 10, delay: 0, duration: 15, size: 5, drift: 18, opacity: 0.45 },
    { left: 26, delay: 3.4, duration: 18, size: 4, drift: -14, opacity: 0.35 },
    { left: 48, delay: 6.1, duration: 16, size: 6, drift: 12, opacity: 0.4 },
    { left: 68, delay: 1.8, duration: 19, size: 4, drift: -16, opacity: 0.35 },
    { left: 86, delay: 4.9, duration: 14, size: 5, drift: 14, opacity: 0.42 },
];

export function DuskEmbers({ className = '' }: { className?: string }) {
    return (
        <div
            className={`dusk-embers ${className}`}
            data-ambient
            aria-hidden="true"
        >
            {emberSeeds.map((ember, index) => (
                <span
                    key={index}
                    className="dusk-ember"
                    data-loop
                    style={
                        {
                            left: `${ember.left}%`,
                            '--ember-delay': `${ember.delay}s`,
                            '--ember-duration': `${ember.duration}s`,
                            '--ember-size': `${ember.size}px`,
                            '--ember-drift': `${ember.drift}px`,
                            '--ember-opacity': ember.opacity,
                        } as CSSProperties
                    }
                />
            ))}
        </div>
    );
}
