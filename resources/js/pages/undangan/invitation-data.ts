import bridePortrait from '../../../images/editorial/bride-portrait.jpg';
import gallery01 from '../../../images/editorial/gallery-01.jpg';
import gallery02 from '../../../images/editorial/gallery-02.jpg';
import gallery03 from '../../../images/editorial/gallery-03.jpg';
import gallery04 from '../../../images/editorial/gallery-04.jpg';
import gallery05 from '../../../images/editorial/gallery-05.jpg';
import gallery06 from '../../../images/editorial/gallery-06.jpg';
import gallery07 from '../../../images/editorial/gallery-07.jpg';
import gallery08 from '../../../images/editorial/gallery-08.jpg';
import gallery09 from '../../../images/editorial/gallery-09.jpg';
import gallery10 from '../../../images/editorial/gallery-10.jpg';
import groomPortrait from '../../../images/editorial/groom-portrait.jpg';

export type Attendance = 'hadir' | 'tidak' | 'belum';

export type Wish = {
    id: number;
    name: string;
    attendance: Attendance;
    message: string;
};

export type StoryChapter = {
    number: string;
    title: string;
    body: string;
    photo: string;
    photoAlt: string;
    width: number;
    height: number;
    objectPosition?: string;
};

export type GalleryPhoto = {
    id: string;
    src: string;
    alt: string;
    caption: string;
    featured?: boolean;
    width: number;
    height: number;
    objectPosition?: string;
};

const venueAddress =
    'Gerih RT 08/RW 01 (Utara Pasar Gerih), Kec. Gerih, Kab. Ngawi, Jawa Timur';
const venueMapsUrl =
    'https://www.google.com/maps/place/AGIS+HAIR+SALON/@-7.5259561,111.4091763,17z/data=!4m6!3m5!1s0x2e79eb0015bbf43d:0xd11f379f87175839!8m2!3d-7.5260785!4d111.41221!16s%2Fg%2F11x76lm8my';
const giftDeliveryAddress =
    'Dusun Krajan RT 08/RW 01, Desa Gerih, Kec. Gerih, Kab. Ngawi, Jawa Timur';

export const invitation = {
    coupleDisplay: {
        firstShort: 'Agis',
        secondShort: 'Febri',
        pairLabel: 'Agis & Febri',
        pairAria: 'Agis dan Febri',
    },
    bride: {
        short: 'Agis',
        full: 'Yaya Mugis Agisni',
        role: 'Mempelai Wanita',
        childLabel: 'Putri dari',
        father: 'Abah Rosyid',
        mother: 'Ibu Sri Wahyuni',
        photo: bridePortrait,
        photoAlt:
            'Potret solo Yaya Mugis Agisni dalam balutan blazer hitam memegang payung transparan dengan kilau cahaya malam',
        photoWidth: 2473,
        photoHeight: 4160,
        photoPosition: 'center 62%',
    },
    groom: {
        short: 'Febri',
        full: 'Ahmad Febri Kurniawan',
        role: 'Mempelai Pria',
        childLabel: 'Putra dari',
        father: 'Bapak Saeroni',
        mother: 'Ibu Binti Amanah',
        photo: groomPortrait,
        photoAlt:
            'Potret solo Ahmad Febri Kurniawan dalam balutan blazer hitam memegang koran di bawah lampu malam',
        photoWidth: 2552,
        photoHeight: 4160,
        photoPosition: 'center 62%',
    },
    monogram: {
        first: 'A',
        second: 'F',
    },
    date: {
        dayName: 'Minggu',
        dayNumber: '24',
        monthName: 'Januari',
        year: '2027',
        fullLabel: 'Minggu, 24 Januari 2027',
        compactLabel: '24 JANUARI 2027',
        numericLabel: '24 · 01 · 2027',
        cityLabel: 'Gerih, Ngawi',
        countdownTargetIso: '2027-01-24T07:00:00+07:00',
    },
    musicTitle: 'Light in the Dark',
    coverBackdrop: {
        src: gallery02,
        alt: 'Potret senja Agis dan Febri dalam busana serba hitam di bawah lampu kafe hangat',
        width: 833,
        height: 1280,
    },
    coupleHeroPhoto: {
        src: gallery01,
        alt: 'Potret editorial Agis dan Febri berdiri di tangga beton dalam setelan hitam dan kacamata hitam',
        width: 849,
        height: 1280,
    },
    storyLeadPhoto: {
        src: gallery03,
        alt: 'Agis dan Febri tertawa hangat di bangku taman malam sambil memegang koran',
        width: 853,
        height: 1280,
        caption: 'Edisi Spesial · Minggu, 24 Januari 2027',
    },
    storyChapters: [
        {
            number: '01',
            title: 'Awal Kisah',
            body: 'Tak ada yang menyangka bahwa sebuah pertemuan singkat akan menjadi awal dari segalanya. Di antara miliaran kemungkinan, semesta memilih untuk mempertemukan kami dalam satu waktu yang tak terduga, memulai cerita yang telah Tuhan gariskan.',
            photo: gallery04,
            photoAlt:
                'Agis dan Febri berdiri di tangga beton minimalis dalam busana serba hitam',
            width: 791,
            height: 1280,
            objectPosition: 'center 64%',
        },
        {
            number: '02',
            title: 'Saling Mendewasakan',
            body: 'Perjalanan kami bukan hanya tentang kebahagiaan, tapi tentang proses saling mendewasakan. Kami belajar menyatukan perbedaan, membangun fondasi kepercayaan, dan meyakini bahwa setiap tantangan adalah cara kami untuk semakin kokoh sebagai satu kesatuan.',
            photo: gallery06,
            photoAlt:
                'Agis dan Febri duduk di kafe senja membaca koran di bawah cahaya lampu hangat',
            width: 825,
            height: 1280,
            objectPosition: 'center 68%',
        },
        {
            number: '03',
            title: 'Janji Setia',
            body: 'Di titik ini, kami memilih untuk berhenti mencari. Momen lamaran menjadi bukti nyata dari kesungguhan hati, sebuah pernyataan bahwa kami siap melangkah lebih jauh. Kami memilih untuk saling menjaga, mulai dari detik ini hingga selamanya.',
            photo: gallery05,
            photoAlt:
                'Agis dan Febri saling menggenggam tangan dan bertatapan hangat',
            width: 828,
            height: 1280,
            objectPosition: 'center 50%',
        },
        {
            number: '04',
            title: 'Awal Selamanya',
            body: 'Hari ini, dua doa menyatu menjadi satu tujuan. Di hadapan Sang Pencipta, kami mengukir janji suci untuk memulai hidup baru. Pernikahan ini bukanlah akhir, melainkan gerbang menuju petualangan abadi yang kami tempuh bersama.',
            photo: gallery07,
            photoAlt:
                'Agis dan Febri melangkah bersama di bawah cahaya lampu malam membawa payung transparan',
            width: 808,
            height: 1280,
            objectPosition: 'center 76%',
        },
    ] satisfies StoryChapter[],
    // Susunan 10 foto simetris penuh di grid 2 kolom (tanpa ruang kosong):
    // [01 full] -> [02 | 03] -> [04 full] -> [05 | 06] -> [07 | 08] -> [09 | 10]
    gallery: [
        {
            id: '01',
            src: gallery01,
            alt: 'Potret editorial Agis dan Febri berdiri berdampingan di tangga beton dalam setelan hitam',
            caption: 'Monokrom & Langkah Pertama',
            featured: true,
            width: 849,
            height: 1280,
            objectPosition: 'center 52%',
        },
        {
            id: '02',
            src: gallery02,
            alt: 'Agis dan Febri duduk menikmati cahaya senja di kafe terbuka dengan lampu hangat',
            caption: 'Cahaya Senja',
            width: 833,
            height: 1280,
            objectPosition: 'center 62%',
        },
        {
            id: '03',
            src: gallery04,
            alt: 'Agis dan Febri menatap ke arah yang sama di tangga beton modern',
            caption: 'Satu Arah Pandang',
            width: 791,
            height: 1280,
            objectPosition: 'center 64%',
        },
        {
            id: '04',
            src: gallery03,
            alt: 'Agis dan Febri tertawa lepas di bangku taman malam sambil memegang koran',
            caption: 'Tawa di Edisi Malam',
            featured: true,
            width: 853,
            height: 1280,
            objectPosition: 'center 68%',
        },
        {
            id: '05',
            src: gallery05,
            alt: 'Agis dan Febri bergandengan tangan dengan kilau cahaya di latar belakang',
            caption: 'Genggaman Janji',
            width: 828,
            height: 1280,
            objectPosition: 'center 50%',
        },
        {
            id: '06',
            src: gallery06,
            alt: 'Agis dan Febri duduk membaca koran di bawah langit senja keemasan',
            caption: 'Berita Bahagia',
            width: 825,
            height: 1280,
            objectPosition: 'center 68%',
        },
        {
            id: '07',
            src: gallery07,
            alt: 'Agis dan Febri berdiri di bawah dua lampu malam membawa payung transparan',
            caption: 'Di Bawah Lampu Malam',
            width: 808,
            height: 1280,
            objectPosition: 'center 76%',
        },
        {
            id: '08',
            src: gallery08,
            alt: 'Agis menyandarkan tangan pada bahu Febri di sudut kafe temaram',
            caption: 'Ruang Teduh',
            width: 839,
            height: 1280,
            objectPosition: 'center 56%',
        },
        {
            id: '09',
            src: gallery09,
            alt: 'Agis dan Febri duduk berdampingan membaca koran di bangku malam',
            caption: 'Babak Tenang',
            width: 853,
            height: 1280,
            objectPosition: 'center 66%',
        },
        {
            id: '10',
            src: gallery10,
            alt: 'Agis menggandeng lengan Febri dalam busana hitam dan kacamata gelap di malam hari',
            caption: 'Langkah Berdua',
            width: 853,
            height: 1280,
            objectPosition: 'center 70%',
        },
    ] satisfies GalleryPhoto[],
    events: [
        {
            number: '01',
            name: 'Akad Nikah',
            subtitle: 'Prosesi Akad & Pengucapan Janji Suci',
            day: 'Minggu',
            date: '24',
            month: 'Januari 2027',
            time: '07.00 WIB – Selesai',
            venue: 'Kediaman Mempelai Wanita',
            address: venueAddress,
            mapsUrl: venueMapsUrl,
        },
        {
            number: '02',
            name: 'Resepsi',
            subtitle: 'Walimatul Ursy & Ramah Tamah',
            day: 'Minggu',
            date: '24',
            month: 'Januari 2027',
            time: '10.00 WIB – Selesai',
            venue: 'Kediaman Mempelai Wanita',
            address: venueAddress,
            mapsUrl: venueMapsUrl,
        },
    ],
    calendar: {
        start: '20270124T000000Z',
        end: '20270124T100000Z',
        mapsUrl: venueMapsUrl,
        venue: 'Kediaman Mempelai Wanita',
        address: venueAddress,
    },
    gifts: [
        {
            id: 'bri',
            provider: 'Bank BRI',
            number: '644001035641530',
            holder: 'Yaya Mugis Agisni',
        },
    ],
    giftDelivery: {
        recipient: 'Yaya Mugis Agisni',
        address: giftDeliveryAddress,
    },
};

export const attendanceLabels: Record<Attendance, string> = {
    hadir: 'Hadir',
    tidak: 'Berhalangan',
    belum: 'Belum pasti',
};

export function formatAccountNumber(number: string): string {
    return number
        .replace(/\D/g, '')
        .replace(/(.{4})/g, '$1 ')
        .trim();
}

export function getGoogleCalendarUrl(): string {
    const scheduleLines = invitation.events.map(
        (event) => `${event.name}: ${event.time}`,
    );

    const parameters = new URLSearchParams({
        action: 'TEMPLATE',
        text: `Pernikahan ${invitation.coupleDisplay.pairLabel}`,
        dates: `${invitation.calendar.start}/${invitation.calendar.end}`,
        ctz: 'Asia/Jakarta',
        details: [
            `Pernikahan ${invitation.bride.full} & ${invitation.groom.full}`,
            '',
            `Tanggal: ${invitation.date.fullLabel}`,
            ...scheduleLines,
            `Lokasi: ${invitation.calendar.venue}, ${invitation.calendar.address}`,
            `Google Maps: ${invitation.calendar.mapsUrl}`,
        ].join('\n'),
        location: `${invitation.calendar.venue}, ${invitation.calendar.address}`,
    });

    return `https://calendar.google.com/calendar/render?${parameters.toString()}`;
}
