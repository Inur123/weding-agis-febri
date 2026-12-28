import { Head } from '@inertiajs/react';

export default function InvitationNotFound() {
    return (
        <>
            <Head title="Undangan tidak ditemukan" />
            <main className="flex min-h-screen items-center justify-center bg-[#0d0c0f] px-5 py-12 text-[#f3ede2]">
                <section className="w-full max-w-md rounded-2xl border border-[#2b262a] bg-[#151317] px-7 py-10 shadow-[0_24px_64px_rgba(0,0,0,0.55)] sm:px-10">
                    <div className="mb-8 h-0.5 w-12 rounded-full bg-[#c8a46e]" />
                    <p className="text-xs font-semibold tracking-[0.28em] text-[#c8a46e] uppercase">
                        Undangan pernikahan
                    </p>
                    <p
                        className="mt-5 font-serif text-6xl leading-none text-[#d6b682]"
                        aria-hidden="true"
                    >
                        404
                    </p>
                    <h1 className="mt-5 font-serif text-2xl font-medium text-[#f7f1e6]">
                        Undangan tidak ditemukan
                    </h1>
                    <p className="mt-3 text-sm leading-7 text-[#a9a196]">
                        Nama pada tautan ini tidak terdaftar. Periksa kembali
                        tautan yang dibagikan pengundang atau minta tautan yang
                        benar.
                    </p>
                </section>
            </main>
        </>
    );
}
