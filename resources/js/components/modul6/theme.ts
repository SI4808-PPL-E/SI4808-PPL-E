/**
 * Kelas Tailwind bersama untuk halaman Modul 6: Arctic Blue (light) dan Graphite (dark).
 * Palet mengikuti Modul 3; biru tombol dan tautan memakai #0369A1 agar kontras teks memenuhi WCAG AA.
 */

export const teksUtama = 'text-[#0F172A] dark:text-slate-100';
export const teksSekunder = 'text-[#475569] dark:text-slate-400';
export const teksAksen = 'text-[#0284C7] dark:text-[#38BDF8]';
export const teksGalat = 'text-rose-700 dark:text-rose-300';
export const tautan = 'font-semibold text-[#0369A1] hover:underline dark:text-sky-300';

/** Latar konten halaman Admin; sudut bawah mengikuti SidebarInset. */
export const latarAdmin = 'flex flex-1 flex-col gap-6 bg-[#EBF4FA] p-4 text-[#0F172A] sm:p-6 md:rounded-b-xl dark:bg-[#060B19] dark:text-slate-100';

export const kartu =
    'rounded-2xl border border-[#D6E6F2] bg-white text-[#0F172A] shadow-[0_2px_10px_rgba(15,23,42,0.04)] dark:border-slate-800/80 dark:bg-[#0C1427]/85 dark:text-slate-100 dark:shadow-[0_4px_24px_rgba(2,6,23,0.45)]';
export const panel = 'rounded-xl border border-[#DCE8F2] bg-[#F5FAFD] dark:border-slate-800 dark:bg-[#080E1E]/60';
export const kartuKosong =
    'rounded-2xl border border-dashed border-[#CBDCEB] bg-white/70 p-10 text-center text-sm text-[#475569] dark:border-slate-700/80 dark:bg-[#0C1427]/60 dark:text-slate-400';
export const kotakGalat =
    'rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-800/50 dark:bg-rose-950/50 dark:text-rose-300';
export const kotakPeringatan =
    'rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-800/50 dark:bg-amber-950/50 dark:text-amber-300';

export const garis = 'border-[#DCE8F2] dark:border-slate-800';
export const pemisah = 'divide-y divide-[#DCE8F2] dark:divide-slate-800';

export const tabelKepala =
    'border-b border-[#DCE8F2] bg-[#F5FAFD] text-xs text-[#475569] dark:border-slate-800 dark:bg-[#080E1E]/90 dark:text-slate-400';
export const tabelBaris = 'transition-colors hover:bg-[#F0F8FF] dark:hover:bg-sky-950/30';

const fokusTombol = 'focus-visible:ring-[#0284C7] dark:focus-visible:ring-[#38BDF8]';
export const tombolUtama = `rounded-full bg-[#0369A1] font-semibold text-white hover:bg-[#075985] dark:bg-[#0EA5E9] dark:text-slate-950 dark:hover:bg-[#38BDF8] ${fokusTombol}`;
export const tombolGaris = `rounded-full border-[#CBDCEB] bg-white font-semibold text-[#0F172A] hover:border-[#0284C7] hover:bg-[#F0F8FF] hover:text-[#0369A1] dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-sky-500/60 dark:hover:bg-sky-950/50 dark:hover:text-sky-300 ${fokusTombol}`;
export const tombolBahaya = `rounded-full bg-rose-700 font-semibold text-white hover:bg-rose-800 ${fokusTombol}`;

export const pilihan = 'accent-[#0369A1] dark:accent-[#38BDF8]';
export const inputan =
    'rounded-xl border-[#CBDCEB] bg-[#F5FAFD] text-[#0F172A] placeholder:text-slate-500 focus-visible:border-[#0284C7] focus-visible:ring-[#0284C7]/30 dark:border-slate-700/80 dark:bg-[#080E1E]/90 dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus-visible:border-[#38BDF8] dark:scheme-dark';

export const dialog =
    'w-[calc(100%-2rem)] rounded-2xl border-[#D6E6F2] bg-white text-[#0F172A] sm:rounded-2xl dark:border-slate-800 dark:bg-[#0C1427] dark:text-slate-100';

const pil = 'rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors';
export const pilAktif = `${pil} border-[#0369A1] bg-[#0369A1] text-white dark:border-[#0EA5E9] dark:bg-[#0EA5E9] dark:text-slate-950`;
export const pilNonaktif = `${pil} border-[#CBDCEB] bg-white text-[#475569] hover:border-[#0284C7] hover:bg-[#F0F8FF] hover:text-[#0369A1] dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:border-sky-500/60 dark:hover:text-sky-300`;

const paginasi = 'rounded-full border px-3.5 py-1.5 text-sm transition-colors';
export const paginasiAktif = `${paginasi} border-[#0369A1] bg-[#0369A1] font-semibold text-white dark:border-[#0EA5E9] dark:bg-[#0EA5E9] dark:text-slate-950`;
export const paginasiTautan = `${paginasi} border-[#CBDCEB] bg-white text-[#0F172A] hover:border-[#0284C7] hover:bg-[#F0F8FF] hover:text-[#0369A1] dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-sky-500/60 dark:hover:text-sky-300`;
export const paginasiNonaktif = `${paginasi} border-[#DCE8F2] text-slate-500 dark:border-slate-800 dark:text-slate-400`;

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
