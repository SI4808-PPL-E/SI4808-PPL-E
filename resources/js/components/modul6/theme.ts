/**
 * Kelas Tailwind bersama untuk halaman Modul 6: Arctic Blue (light) dan Graphite (dark).
 * Palet mengikuti Modul 3; biru tombol dan tautan memakai #0369A1 agar kontras teks memenuhi WCAG AA.
 */

export const teksUtama = 'text-ws-ink ';
export const teksSekunder = 'text-ws-soft ';
export const teksAksen = 'text-ws-action ';
export const teksGalat = 'text-rose-700 dark:text-rose-300';
export const tautan = 'font-semibold text-ws-action hover:underline ';

/** Susunan konten halaman Admin; kanvas dan jarak tepi berasal dari AppLayout. */
export const latarAdmin = 'flex flex-col gap-7 text-ws-ink';

export const kartu =
    'rounded-2xl border border-ws-edge bg-ws-paper text-ws-ink shadow-[0_2px_10px_rgba(15,23,42,0.04)] dark:shadow-[0_4px_24px_rgba(2,6,23,0.45)]';
export const panel = 'rounded-xl border border-ws-edge bg-ws-tint  ';
export const kartuKosong = 'rounded-2xl border border-dashed border-ws-edge bg-ws-paper p-10 text-center text-sm text-ws-soft   ';
export const kotakGalat =
    'rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-800/50 dark:bg-rose-950/50 dark:text-rose-300';
export const kotakPeringatan =
    'rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-800/50 dark:bg-amber-950/50 dark:text-amber-300';

export const garis = 'border-ws-edge ';
export const pemisah = 'divide-y divide-ws-edge ';

export const tabelKepala = 'border-b border-ws-edge bg-ws-tint text-xs text-ws-soft   ';
export const tabelBaris = 'transition-colors hover:bg-ws-tint ';

const fokusTombol = 'focus-visible:ring-ws-action ';
export const tombolUtama = `rounded-full bg-ws-brand font-semibold text-white hover:bg-ws-brand-deep  ${fokusTombol}`;
export const tombolGaris = `rounded-full border-ws-edge bg-ws-paper font-semibold text-ws-ink hover:border-ws-action hover:bg-ws-tint hover:text-ws-action       ${fokusTombol}`;
export const tombolBahaya = `rounded-full bg-rose-700 font-semibold text-white hover:bg-rose-800 ${fokusTombol}`;

/** Pemicu hapus di daftar; warna penuh disimpan untuk konfirmasi di dialog. */
export const tombolHapus = `rounded-full border-ws-edge bg-ws-paper font-semibold text-ws-danger hover:border-ws-danger hover:bg-ws-danger-soft hover:text-ws-danger ${fokusTombol}`;

export const pilihan = 'accent-ws-action ';
export const inputan =
    'rounded-xl border-ws-edge bg-ws-tint text-ws-ink placeholder:text-slate-500 focus-visible:border-ws-action focus-visible:ring-ws-action/30 dark:placeholder:text-slate-400 dark:scheme-dark';

export const dialog = 'w-[calc(100%-2rem)] rounded-2xl border-ws-edge bg-ws-paper text-ws-ink sm:rounded-2xl   ';

const pil = 'rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors';
export const pilAktif = `${pil} border-ws-action bg-ws-brand text-white`;
export const pilNonaktif = `${pil} border-ws-edge bg-ws-paper text-ws-soft hover:border-ws-action hover:bg-ws-tint hover:text-ws-action     `;

const paginasi = 'rounded-full border px-3.5 py-1.5 text-sm transition-colors';
export const paginasiAktif = `${paginasi} border-ws-action bg-ws-brand font-semibold text-white`;
export const paginasiTautan = `${paginasi} border-ws-edge bg-ws-paper text-ws-ink hover:border-ws-action hover:bg-ws-tint hover:text-ws-action     `;
export const paginasiNonaktif = `${paginasi} border-ws-edge text-slate-500 dark:text-slate-400`;

/** Bentuk badge; titik warna di depan label mengikuti warna teksnya. */
export const badge =
    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap before:size-1.5 before:shrink-0 before:rounded-full before:bg-current before:content-['']";

export const warnaBadge = {
    kuning: 'border-amber-200 bg-amber-100 text-amber-800 dark:border-amber-800/50 dark:bg-amber-950/60 dark:text-amber-300',
    biru: 'border-sky-200 bg-sky-100 text-sky-800 dark:border-sky-800/50 dark:bg-sky-950/60 dark:text-sky-300',
    hijau: 'border-emerald-200 bg-emerald-100 text-emerald-800 dark:border-emerald-800/50 dark:bg-emerald-950/60 dark:text-emerald-300',
    ungu: 'border-violet-200 bg-violet-100 text-violet-800 dark:border-violet-800/50 dark:bg-violet-950/60 dark:text-violet-300',
    toska: 'border-teal-200 bg-teal-100 text-teal-800 dark:border-teal-800/50 dark:bg-teal-950/60 dark:text-teal-300',
    abu: 'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700/80 dark:bg-slate-800/60 dark:text-slate-300',
    merah: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/50 dark:bg-rose-950/50 dark:text-rose-300',
};
