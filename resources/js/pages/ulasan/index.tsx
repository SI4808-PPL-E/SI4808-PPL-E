import InputError from '@/components/input-error';
import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';

type UlasanSaya = {
    id: number;
    rating: number;
    komentar: string;
    dikirim: string;
    dimoderasi: boolean;
    bisa_disunting: boolean;
};

type ProyekSelesai = {
    id: number;
    mitra: string;
    tgl_selesai: string | null;
    ulasan: UlasanSaya | null;
};

type UlasanDiterima = {
    id: number;
    pemberi: string;
    rating: number;
    komentar: string;
    dikirim: string;
};

type Props = {
    proyek: ProyekSelesai[];
    diterima: UlasanDiterima[];
    ringkasan: { rata_rata: number | null; jumlah: number };
    batasHariSunting: number;
};

type FormUlasan = {
    rating: number;
    komentar: string;
    ulasan?: string;
};

function Bintang({ nilai, onPilih }: { nilai: number; onPilih?: (n: number) => void }) {
    const [hovered, setHovered] = useState<number>(0);
    const activeVal = onPilih && hovered > 0 ? hovered : nilai;

    return (
        <div className="inline-flex items-center gap-0.5" onMouseLeave={() => onPilih && setHovered(0)}>
            {[1, 2, 3, 4, 5].map((n) => {
                const filled = n <= activeVal;
                const icon = (
                    <span
                        className={`material-symbols-outlined text-[20px] transition-colors ${
                            filled ? 'text-amber-500' : 'text-[#D1D5DB]'
                        }`}
                        style={{ fontVariationSettings: filled ? "'FILL' 1" : "'FILL' 0" }}
                    >
                        star
                    </span>
                );

                return onPilih ? (
                    <button
                        key={n}
                        type="button"
                        aria-label={`${n} bintang`}
                        onMouseEnter={() => setHovered(n)}
                        onClick={() => onPilih(n)}
                        className="cursor-pointer rounded p-0.5 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#7C3AED]"
                    >
                        {icon}
                    </button>
                ) : (
                    <span key={n} className="inline-flex">
                        {icon}
                    </span>
                );
            })}
        </div>
    );
}

export default function Ulasan({ proyek, diterima, ringkasan, batasHariSunting }: Props) {
    const [activeTab, setActiveTab] = useState<'proyek' | 'diterima'>('proyek');
    const [dialogTerbuka, setDialogTerbuka] = useState(false);
    const [proyekAktif, setProyekAktif] = useState<ProyekSelesai | null>(null);
    const form = useForm<FormUlasan>({ rating: 0, komentar: '' });

    const bukaDialog = (p: ProyekSelesai) => {
        setProyekAktif(p);
        form.clearErrors();
        form.setData({ rating: p.ulasan?.rating ?? 0, komentar: p.ulasan?.komentar ?? '' });
        setDialogTerbuka(true);
    };

    const tutupDialog = () => {
        setDialogTerbuka(false);
        form.reset();
    };

    const simpan: FormEventHandler = (e) => {
        e.preventDefault();
        if (!proyekAktif) return;

        const opsi = { preserveScroll: true, onSuccess: tutupDialog };

        if (proyekAktif.ulasan) {
            form.put(route('ulasan.update', proyekAktif.ulasan.id), opsi);
        } else {
            form.post(route('ulasan.store', proyekAktif.id), opsi);
        }
    };

    const belumDiulasCount = proyek.filter((p) => !p.ulasan).length;

    return (
        <JobMateProyekShell activeNav="ulasan">
            <Head title="Ulasan & Rating - JobMate" />

            <div className="mx-auto w-full max-w-[1280px] flex-1 px-5 pt-6 pb-16 sm:px-8 lg:pr-12 lg:pl-16">
                <div className="flex flex-col gap-7">
                    {/* Clean Header + Rating Summary Pill */}
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-[#0F1115] sm:text-[28px]">
                                Ulasan &amp; Rating
                            </h1>
                            <p className="mt-1 text-sm text-[#5A6270]">
                                Beri ulasan untuk proyek yang telah selesai. Ulasan dapat disunting maksimal{' '}
                                {batasHariSunting} hari sejak dikirim.
                            </p>
                        </div>

                        <div className="inline-flex items-center gap-2.5 self-start rounded-full border border-[#E5E7EB] bg-[#F9F9FB] px-4 py-2 text-xs sm:self-auto">
                            <span
                                className="material-symbols-outlined text-[18px] text-amber-500"
                                style={{ fontVariationSettings: "'FILL' 1" }}
                            >
                                star
                            </span>
                            <span className="text-[#5A6270]">Rating Anda:</span>
                            <span className="font-bold text-[#0F1115] tabular-nums">
                                {ringkasan.rata_rata !== null ? `${ringkasan.rata_rata} / 5` : 'Belum ada'}
                            </span>
                            <span className="text-[#5A6270] tabular-nums">({ringkasan.jumlah} ulasan)</span>
                        </div>
                    </div>

                    {/* Underline Tabs */}
                    <div className="flex items-center gap-7 overflow-x-auto border-b border-[#E5E7EB]" role="tablist">
                        <button
                            type="button"
                            role="tab"
                            aria-selected={activeTab === 'proyek'}
                            onClick={() => setActiveTab('proyek')}
                            className={`inline-flex cursor-pointer items-center gap-2 border-b-2 pb-3 text-sm whitespace-nowrap transition-colors ${
                                activeTab === 'proyek'
                                    ? 'border-[#7C3AED] font-semibold text-[#0F1115]'
                                    : 'border-transparent font-medium text-[#5A6270] hover:text-[#0F1115]'
                            }`}
                        >
                            <span>Proyek Selesai ({proyek.length})</span>
                            {belumDiulasCount > 0 && (
                                <span className="rounded-full bg-[#EDE9FE] px-2 py-0.5 text-[10px] font-semibold text-[#6D28D9]">
                                    {belumDiulasCount} belum diulas
                                </span>
                            )}
                        </button>

                        <button
                            type="button"
                            role="tab"
                            aria-selected={activeTab === 'diterima'}
                            onClick={() => setActiveTab('diterima')}
                            className={`cursor-pointer border-b-2 pb-3 text-sm whitespace-nowrap transition-colors ${
                                activeTab === 'diterima'
                                    ? 'border-[#7C3AED] font-semibold text-[#0F1115]'
                                    : 'border-transparent font-medium text-[#5A6270] hover:text-[#0F1115]'
                            }`}
                        >
                            Ulasan Diterima ({diterima.length})
                        </button>
                    </div>

                    {/* Tab 1: Proyek Selesai */}
                    {activeTab === 'proyek' && (
                        <section className="flex flex-col gap-3.5">
                            {proyek.length === 0 ? (
                                <div className="flex flex-col items-center justify-center rounded-2xl bg-[#F9F9FB] px-6 py-16 text-center">
                                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E5E7EB] bg-white text-[#7C3AED]">
                                        <span className="material-symbols-outlined text-[24px]">rate_review</span>
                                    </div>
                                    <h2 className="text-base font-bold text-[#0F1115]">Belum ada proyek selesai</h2>
                                    <p className="mt-1 max-w-md text-sm text-[#5A6270]">
                                        Setelah proyek selesai dan dikonfirmasi, Anda dapat memberikan rating dan ulasan di sini.
                                    </p>
                                    <Link
                                        href="/proyek"
                                        className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#0F1115] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1F242D]"
                                    >
                                        <span>Lihat Proyek Saya</span>
                                        <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                                    </Link>
                                </div>
                            ) : (
                                proyek.map((p) => (
                                    <article
                                        key={p.id}
                                        className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-6 md:flex-row md:items-start"
                                    >
                                        <div className="flex flex-1 flex-col gap-2">
                                            <div className="flex flex-wrap items-center gap-2 text-xs">
                                                <span className="font-mono text-[11px] font-semibold text-[#5A6270]">
                                                    #PRJ-{p.id.toString().padStart(4, '0')}
                                                </span>
                                                <span className="font-semibold text-[#0F1115]">{p.mitra}</span>
                                                {p.tgl_selesai && (
                                                    <>
                                                        <span className="text-[#5A6270]">·</span>
                                                        <span className="text-[#5A6270]">Selesai {p.tgl_selesai}</span>
                                                    </>
                                                )}
                                                {p.ulasan?.dimoderasi && (
                                                    <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[10px] font-semibold text-rose-800">
                                                        Dihapus Admin
                                                    </span>
                                                )}
                                            </div>

                                            {p.ulasan ? (
                                                <div className="mt-1 flex flex-col gap-1.5">
                                                    <div className="flex items-center gap-2">
                                                        <Bintang nilai={p.ulasan.rating} />
                                                        <span className="text-xs font-bold text-[#0F1115] tabular-nums">
                                                            {p.ulasan.rating}.0
                                                        </span>
                                                    </div>
                                                    <p className="text-sm leading-relaxed text-[#374151]">{p.ulasan.komentar}</p>
                                                    <p className="text-xs text-[#5A6270]">Dikirim {p.ulasan.dikirim}</p>
                                                </div>
                                            ) : (
                                                <p className="text-sm text-[#5A6270]">
                                                    Anda belum memberikan ulasan untuk proyek ini.
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex shrink-0 items-center gap-2">
                                            {!p.ulasan && (
                                                <button
                                                    type="button"
                                                    onClick={() => bukaDialog(p)}
                                                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#7C3AED] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#6D28D9]"
                                                >
                                                    <span className="material-symbols-outlined text-[16px]">star</span>
                                                    <span>Beri Ulasan</span>
                                                </button>
                                            )}
                                            {p.ulasan?.bisa_disunting && (
                                                <button
                                                    type="button"
                                                    onClick={() => bukaDialog(p)}
                                                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#0F1115] transition-colors hover:border-[#0F1115]"
                                                >
                                                    <span className="material-symbols-outlined text-[15px]">edit</span>
                                                    <span>Sunting</span>
                                                </button>
                                            )}
                                        </div>
                                    </article>
                                ))
                            )}
                        </section>
                    )}

                    {/* Tab 2: Ulasan Diterima */}
                    {activeTab === 'diterima' && (
                        <section className="flex flex-col gap-3.5">
                            {diterima.length === 0 ? (
                                <div className="flex flex-col items-center justify-center rounded-2xl bg-[#F9F9FB] px-6 py-16 text-center">
                                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E5E7EB] bg-white text-amber-500">
                                        <span className="material-symbols-outlined text-[24px]">star_outline</span>
                                    </div>
                                    <h2 className="text-base font-bold text-[#0F1115]">Belum ada ulasan diterima</h2>
                                    <p className="mt-1 max-w-md text-sm text-[#5A6270]">
                                        Ulasan dan rating yang diberikan mitra setelah proyek selesai akan tampil di sini.
                                    </p>
                                </div>
                            ) : (
                                diterima.map((u) => (
                                    <article
                                        key={u.id}
                                        className="flex flex-col gap-2.5 rounded-2xl border border-[#E5E7EB] bg-white p-6"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div className="flex items-center gap-2.5">
                                                <span className="text-sm font-bold text-[#0F1115]">{u.pemberi}</span>
                                                <Bintang nilai={u.rating} />
                                                <span className="text-xs font-bold text-[#0F1115] tabular-nums">
                                                    {u.rating}.0
                                                </span>
                                            </div>
                                            <span className="text-xs text-[#5A6270]">{u.dikirim}</span>
                                        </div>
                                        <p className="text-sm leading-relaxed text-[#374151]">{u.komentar}</p>
                                    </article>
                                ))
                            )}
                        </section>
                    )}
                </div>
            </div>

            {/* Review Modal Dialog */}
            <Dialog open={dialogTerbuka} onOpenChange={(buka) => (buka ? setDialogTerbuka(true) : tutupDialog())}>
                <DialogContent className="rounded-2xl sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold text-[#0F1115]">
                            {proyekAktif?.ulasan ? 'Sunting Ulasan' : 'Beri Ulasan'}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-[#5A6270]">
                            Proyek #{proyekAktif?.id} bersama {proyekAktif?.mitra}.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={simpan} className="flex flex-col gap-4">
                        <div className="grid gap-1.5">
                            <Label className="text-xs font-semibold text-[#0F1115]">Rating</Label>
                            <Bintang nilai={form.data.rating} onPilih={(n) => form.setData('rating', n)} />
                            <InputError message={form.errors.rating} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="komentar" className="text-xs font-semibold text-[#0F1115]">
                                Komentar
                            </Label>
                            <textarea
                                id="komentar"
                                rows={4}
                                placeholder="Bagikan pengalaman kerja sama Anda selama proyek berlangsung..."
                                className="w-full rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#0F1115] placeholder:text-[#9CA3AF] focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/15"
                                value={form.data.komentar}
                                onChange={(e) => form.setData('komentar', e.target.value)}
                            />
                            <InputError message={form.errors.komentar} />
                        </div>

                        <InputError message={form.errors.ulasan} />

                        <DialogFooter className="gap-2 sm:gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={tutupDialog}
                                className="rounded-full text-xs"
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={form.processing}
                                className="rounded-full bg-[#7C3AED] text-xs text-white hover:bg-[#6D28D9]"
                            >
                                {form.processing ? 'Menyimpan...' : 'Kirim Ulasan'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </JobMateProyekShell>
    );
}
