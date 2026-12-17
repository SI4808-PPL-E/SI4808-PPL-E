/**
 * Progres escrow 3 tahap di rincian tagihan (PBI-M6-03): Tagihan terbit, Dana ditahan, Selesai.
 * Hanya membaca data tagihan; pembaruan berkala diatur halaman lewat usePoll.
 */

import { badge, kartu, teksSekunder, teksUtama, warnaBadge } from '@/components/modul6/theme';
import { formatWaktu, StatusTagihanBadge } from '@/components/pembayaran/tagihan-ui';
import { Check, Circle, CircleDot, type LucideIcon, X } from 'lucide-react';
import { type ReactNode } from 'react';

type TagihanProgres = {
    status: string;
    waktu_terbit: string | null;
    jatuh_tempo: string | null;
    waktu_bayar: string | null;
    waktu_lepas: string | null;
    waktu_kembali: string | null;
    waktu_batal: string | null;
    lewat_jatuh_tempo: boolean;
    kendala_aktif: boolean;
};

type Keadaan = 'lewat' | 'aktif' | 'belum' | 'berhenti';

type Tahap = {
    judul: string;
    keadaan: Keadaan;
    waktu: string | null;
    isi?: ReactNode;
};

const gaya: Record<Keadaan, { warna: string; ikon: LucideIcon; label: string }> = {
    lewat: { warna: warnaBadge.hijau, ikon: Check, label: 'sudah dilewati' },
    aktif: { warna: warnaBadge.biru, ikon: CircleDot, label: 'sedang berjalan' },
    belum: { warna: warnaBadge.abu, ikon: Circle, label: 'belum dimulai' },
    berhenti: { warna: warnaBadge.merah, ikon: X, label: 'berhenti' },
};

function susunTahap(tagihan: TagihanProgres): Tahap[] {
    const menungguSetoran = tagihan.status === 'Belum Dibayar';
    const ditahan = tagihan.status === 'Dana Ditahan';
    const dibatalkan = tagihan.status === 'Dibatalkan';
    const selesai = !menungguSetoran && !ditahan && !dibatalkan;

    // Klien juga dapat membatalkan sebelum batas setoran, jadi alasannya dibaca dari waktunya.
    const batasTerlewat =
        tagihan.waktu_batal !== null && tagihan.jatuh_tempo !== null && new Date(tagihan.waktu_batal) >= new Date(tagihan.jatuh_tempo);

    let keadaanDana: Keadaan = 'belum';
    if (selesai) keadaanDana = 'lewat';
    if (ditahan) keadaanDana = 'aktif';
    if (dibatalkan) keadaanDana = 'berhenti';

    return [
        {
            judul: 'Tagihan terbit',
            keadaan: menungguSetoran ? 'aktif' : 'lewat',
            waktu: tagihan.waktu_terbit,
            isi: menungguSetoran && (
                <p>
                    {tagihan.lewat_jatuh_tempo ? 'Batas setoran sudah lewat.' : `Menunggu setoran Klien sampai ${formatWaktu(tagihan.jatuh_tempo)}.`}
                </p>
            ),
        },
        {
            judul: 'Dana ditahan',
            keadaan: keadaanDana,
            waktu: dibatalkan ? tagihan.waktu_batal : tagihan.waktu_bayar,
            isi: dibatalkan ? (
                <>
                    <span className={`${badge} ${warnaBadge.merah}`}>Dibatalkan</span>
                    <p>{batasTerlewat ? 'Batas setor terlewat.' : 'Dibatalkan oleh Klien sebelum batas setor.'}</p>
                </>
            ) : (
                tagihan.kendala_aktif && <span className={`${badge} ${warnaBadge.kuning}`}>Dalam peninjauan Admin</span>
            ),
        },
        {
            judul: 'Selesai',
            keadaan: selesai ? 'lewat' : 'belum',
            // waktu_kembali dipakai oleh status Dikembalikan maupun Dibagi.
            waktu: selesai ? (tagihan.waktu_lepas ?? tagihan.waktu_kembali) : null,
            isi: selesai && <StatusTagihanBadge status={tagihan.status} />,
        },
    ];
}

export function ProgresEscrow({ tagihan }: { tagihan: TagihanProgres }) {
    const tahap = susunTahap(tagihan);

    return (
        <section className={`${kartu} p-5 sm:p-6`} aria-labelledby="judul-progres-escrow">
            <h2 id="judul-progres-escrow" className="mb-4 text-base font-semibold">
                Progres Escrow
            </h2>
            <p role="status" className="sr-only">
                Status tagihan: {tagihan.status}
                {tagihan.kendala_aktif ? ', dalam peninjauan Admin' : ''}
            </p>

            <ol className="flex flex-col sm:grid sm:grid-cols-3">
                {tahap.map(({ judul, keadaan, waktu, isi }, i) => {
                    const { warna, ikon: Ikon, label } = gaya[keadaan];

                    return (
                        <li
                            key={judul}
                            aria-current={keadaan === 'aktif' ? 'step' : undefined}
                            className="relative flex gap-4 pb-6 last:pb-0 sm:flex-col sm:gap-3 sm:pr-4 sm:pb-0"
                        >
                            {i < tahap.length - 1 && (
                                <span
                                    aria-hidden="true"
                                    className={`absolute top-11 bottom-2 left-[17px] w-0.5 rounded-full sm:top-[17px] sm:right-2 sm:bottom-auto sm:left-11 sm:h-0.5 sm:w-auto ${
                                        keadaan === 'lewat' ? 'bg-emerald-500 dark:bg-emerald-600' : 'bg-slate-200 dark:bg-slate-700'
                                    }`}
                                />
                            )}
                            <span className={`flex size-9 shrink-0 items-center justify-center rounded-full border ${warna}`}>
                                <Ikon className="size-4" aria-hidden="true" />
                            </span>
                            <div className={`flex min-w-0 flex-col items-start gap-1 text-xs leading-relaxed ${teksSekunder}`}>
                                <p className={`text-sm font-semibold ${keadaan === 'belum' ? '' : teksUtama}`}>
                                    {judul}
                                    <span className="sr-only"> ({label})</span>
                                </p>
                                {waktu && <p className="tabular-nums">{formatWaktu(waktu)}</p>}
                                {isi}
                            </div>
                        </li>
                    );
                })}
            </ol>
        </section>
    );
}
