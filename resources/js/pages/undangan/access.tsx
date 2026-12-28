import { Form, Head } from '@inertiajs/react';
import { ArrowUpRight, LockKeyhole, MailOpen } from 'lucide-react';
import { ProtectedText } from '@/components/protected-text';
import { claim } from '@/routes/undangan';
import { EditorialScenicPanel } from './invitation-cover';
import { invitation } from './invitation-data';
import {
    EditorialCorner,
    EditorialMonogram,
    EditorialRule,
} from './invitation-ornaments';

type Props = {
    guestName: string;
    guestSlug: string;
    invitationAssets: { style: string; compat: string };
    locked: boolean;
};

export default function InvitationAccess({
    guestName,
    guestSlug,
    invitationAssets,
    locked,
}: Props) {
    return (
        <>
            <Head title="Undangan Pernikahan">
                <link
                    head-key="invitation-style"
                    rel="stylesheet"
                    href={invitationAssets.style}
                />
                <link
                    head-key="invitation-compat"
                    rel="stylesheet"
                    href={invitationAssets.compat}
                />
            </Head>
            <main className="noir-invitation">
                <section className="noir-cover" aria-label="Akses undangan">
                    <div className="cover-visual">
                        <EditorialScenicPanel
                            priority
                            variant="cover"
                            className="is-in-view"
                        />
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
                            {invitation.date.fullLabel} ·{' '}
                            {invitation.date.cityLabel}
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
                                {locked
                                    ? 'Batas browser untuk undangan ini sudah penuh.'
                                    : 'Tekan tombol di bawah untuk membuka undangan pribadi Anda.'}
                            </p>
                        </div>

                        {locked ? (
                            <p className="access-locked">
                                <LockKeyhole size={16} />
                                <span>
                                    Hubungi pengirim undangan agar akses browser
                                    Anda direset.
                                </span>
                            </p>
                        ) : (
                            <Form
                                action={claim().url}
                                method={claim().method}
                                className="access-form"
                            >
                                {({ processing, errors }) => (
                                    <>
                                        <input
                                            type="hidden"
                                            name="guest_slug"
                                            value={guestSlug}
                                        />
                                        <button
                                            className="noir-button noir-button--sheen"
                                            type="submit"
                                            disabled={processing}
                                        >
                                            <MailOpen size={17} />
                                            <span>
                                                {processing
                                                    ? 'Membuka…'
                                                    : 'Buka Undangan'}
                                            </span>
                                            <ArrowUpRight size={16} />
                                        </button>
                                        {errors.access && (
                                            <p
                                                className="form-error access-error"
                                                role="alert"
                                            >
                                                {errors.access}
                                            </p>
                                        )}
                                    </>
                                )}
                            </Form>
                        )}

                        <p className="cover-footnote">
                            Mohon maaf apabila ada kesalahan penulisan nama atau
                            gelar.
                        </p>
                    </div>
                </section>
            </main>
        </>
    );
}
