import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useForm } from '@inertiajs/react';
import { useId, useState, type FormEvent } from 'react';

export interface BuktiKerjaData {
    id: number;
    unduh_url: string | null;
    tautan: string | null;
    catatan_freelancer: string | null;
    umpan_balik_klien: string | null;
    dikirim_pada: string | null;
}

interface Props {
    proyekId: number;
    milestoneId: number;
    judul: string;
    bukti: BuktiKerjaData[];
    bolehKirim: boolean;
    bolehMintaPerbaikan: boolean;
}

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]';
const field = `w-full min-w-0 rounded-xl border border-[#D4D4D8] bg-white p-3 text-sm text-[#0F1115] ${focus}`;
const action = `min-h-11 w-fit max-w-full cursor-pointer rounded-full bg-[#7C3AED] px-4 text-sm font-semibold text-white hover:bg-[#6D28D9] ${focus} disabled:cursor-not-allowed disabled:opacity-60`;
const link = `inline-flex min-h-11 w-fit max-w-full items-center break-words rounded-sm text-sm font-semibold text-[#6D28D9] underline underline-offset-4 ${focus}`;

const waktuKirim = new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Jakarta',
});

export default function BuktiKerja({ proyekId, milestoneId, judul, bukti, bolehKirim, bolehMintaPerbaikan }: Props) {
    const id = useId();
    const [fileInputVersion, setFileInputVersion] = useState(0);
    const [status, setStatus] = useState('');
    const upload = useForm<{ berkas: File | null; tautan: string; catatan_freelancer: string; proyek?: string }>({
        berkas: null,
        tautan: '',
        catatan_freelancer: '',
    });
    const revisi = useForm<{ umpan_balik_klien: string; proyek?: string }>({ umpan_balik_klien: '' });
    const terbaru = bukti[0];
    const statusTerbaru = terbaru
        ? terbaru.umpan_balik_klien
            ? 'Perbaikan diminta'
            : bolehMintaPerbaikan
              ? 'Siap ditinjau'
              : null
        : null;
    const endpoint = `/proyek/${proyekId}/milestone/${milestoneId}/bukti`;

    function kirim(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (upload.processing) return;

        setStatus('');
        upload.post(endpoint, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                upload.reset();
                setFileInputVersion((version) => version + 1);
                setStatus('Bukti kerja dikirim.');
            },
        });
    }

    function mintaPerbaikan(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!terbaru || revisi.processing) return;

        revisi.post(`${endpoint}/${terbaru.id}/perbaikan`, {
            preserveScroll: true,
            onSuccess: () => revisi.reset(),
        });
    }

    return (
        <Dialog>
            <DialogTrigger asChild>
                <button
                    type="button"
                    aria-label={`Bukti kerja untuk ${judul} (${bukti.length})`}
                    className={`flex min-h-11 w-full cursor-pointer flex-wrap items-center justify-between gap-x-3 rounded-xl border border-[#D4D4D8] px-3 py-2 text-left text-sm font-semibold text-[#0F1115] hover:bg-[#F6F6F9] ${focus}`}
                >
                    <span>Bukti kerja</span>
                    <span className="text-xs font-medium text-[#52525B]">{statusTerbaru ?? `${bukti.length} kiriman`}</span>
                </button>
            </DialogTrigger>

            <DialogContent className="max-h-[calc(100dvh-2rem)] min-w-0 overflow-y-auto bg-white text-[#0F1115] sm:max-w-xl">
                <DialogHeader className="min-w-0 pr-5">
                    <DialogTitle>Bukti kerja</DialogTitle>
                    <DialogDescription className="wrap-anywhere text-[#52525B]">{judul}</DialogDescription>
                </DialogHeader>

                {bukti.length === 0 ? (
                    <p className="rounded-xl bg-[#F6F6F9] px-4 py-3 text-sm text-[#52525B]">Belum ada bukti yang dikirim untuk milestone ini.</p>
                ) : (
                    <ol aria-label="Riwayat bukti kerja" className="grid min-w-0 gap-3">
                        {bukti.map((item, index) => (
                            <li key={item.id} className="grid min-w-0 gap-2 rounded-xl border border-[#E4E4E7] p-4">
                                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                                    <h3 className="text-sm font-bold">
                                        Kiriman {bukti.length - index}
                                        {index === 0 && ' (terbaru)'}
                                    </h3>
                                    {item.dikirim_pada && (
                                        <time dateTime={item.dikirim_pada} className="text-xs text-[#52525B]">
                                            {waktuKirim.format(new Date(item.dikirim_pada))} WIB
                                        </time>
                                    )}
                                </div>
                                {item.catatan_freelancer && <p className="wrap-anywhere text-sm whitespace-pre-wrap">{item.catatan_freelancer}</p>}
                                <div className="flex min-w-0 flex-wrap gap-x-4">
                                    {item.unduh_url && (
                                        <a href={item.unduh_url} className={link}>
                                            Unduh berkas
                                        </a>
                                    )}
                                    {item.tautan && (
                                        <a href={item.tautan} target="_blank" rel="noreferrer" className={link}>
                                            Buka tautan (tab baru)
                                        </a>
                                    )}
                                </div>
                                {item.umpan_balik_klien && (
                                    <div className="rounded-lg bg-[#FEF3C7] px-3 py-2 text-sm text-[#7C4A03]">
                                        <p className="font-bold">Perbaikan yang diminta</p>
                                        <p className="wrap-anywhere mt-1 whitespace-pre-wrap">{item.umpan_balik_klien}</p>
                                    </div>
                                )}
                            </li>
                        ))}
                    </ol>
                )}

                {bolehMintaPerbaikan && terbaru && !terbaru.umpan_balik_klien && (
                    <form onSubmit={mintaPerbaikan} className="grid min-w-0 gap-3 border-t border-[#E4E4E7] pt-4">
                        <label htmlFor={`${id}-revisi`} className="text-sm font-semibold">
                            Umpan balik untuk kiriman terbaru
                        </label>
                        <textarea
                            id={`${id}-revisi`}
                            rows={3}
                            maxLength={2000}
                            required
                            value={revisi.data.umpan_balik_klien}
                            onChange={(event) => revisi.setData('umpan_balik_klien', event.target.value)}
                            aria-invalid={Boolean(revisi.errors.umpan_balik_klien)}
                            aria-describedby={revisi.errors.umpan_balik_klien ? `${id}-revisi-error` : undefined}
                            className={field}
                        />
                        <FormError id={`${id}-revisi-error`} message={revisi.errors.umpan_balik_klien || revisi.errors.proyek} />
                        <button type="submit" disabled={revisi.processing} className={action}>
                            {revisi.processing ? 'Menyimpan umpan balik...' : 'Minta perbaikan'}
                        </button>
                    </form>
                )}

                {bolehKirim && (
                    <form onSubmit={kirim} className="grid min-w-0 gap-3 border-t border-[#E4E4E7] pt-4">
                        <h3 className="text-sm font-bold">{bukti.length ? 'Kirim bukti baru' : 'Kirim bukti pertama'}</h3>
                        <p id={`${id}-petunjuk`} className="text-sm text-[#52525B]">
                            Unggah berkas PDF, JPG, atau PNG maksimal 5 MB, atau masukkan tautan. Bukti yang sudah dikirim tidak bisa dihapus.
                        </p>
                        <div className="grid min-w-0 gap-2">
                            <label htmlFor={`${id}-berkas`} className="text-sm font-semibold">
                                Berkas hasil kerja
                            </label>
                            <input
                                key={fileInputVersion}
                                id={`${id}-berkas`}
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(event) => upload.setData('berkas', event.target.files?.[0] ?? null)}
                                aria-invalid={Boolean(upload.errors.berkas)}
                                aria-describedby={`${id}-petunjuk${upload.errors.berkas ? ` ${id}-berkas-error` : ''}`}
                                className={`${field} file:mr-2 file:cursor-pointer file:rounded-md file:border-0 file:bg-[#F3EEFF] file:px-2 file:py-1 file:font-semibold file:text-[#6D28D9]`}
                            />
                            <FormError id={`${id}-berkas-error`} message={upload.errors.berkas} />
                        </div>
                        <div className="grid min-w-0 gap-2">
                            <label htmlFor={`${id}-tautan`} className="text-sm font-semibold">
                                Tautan hasil kerja
                            </label>
                            <input
                                id={`${id}-tautan`}
                                type="url"
                                maxLength={2048}
                                value={upload.data.tautan}
                                onChange={(event) => upload.setData('tautan', event.target.value)}
                                aria-invalid={Boolean(upload.errors.tautan)}
                                aria-describedby={upload.errors.tautan ? `${id}-tautan-error` : undefined}
                                className={field}
                            />
                            <FormError id={`${id}-tautan-error`} message={upload.errors.tautan} />
                        </div>
                        <div className="grid min-w-0 gap-2">
                            <label htmlFor={`${id}-catatan`} className="text-sm font-semibold">
                                Catatan untuk Klien (opsional)
                            </label>
                            <textarea
                                id={`${id}-catatan`}
                                rows={3}
                                maxLength={2000}
                                value={upload.data.catatan_freelancer}
                                onChange={(event) => upload.setData('catatan_freelancer', event.target.value)}
                                aria-invalid={Boolean(upload.errors.catatan_freelancer)}
                                aria-describedby={upload.errors.catatan_freelancer ? `${id}-catatan-error` : undefined}
                                className={field}
                            />
                            <FormError id={`${id}-catatan-error`} message={upload.errors.catatan_freelancer} />
                        </div>
                        <FormError message={upload.errors.proyek} />
                        <button type="submit" disabled={upload.processing} className={action}>
                            {upload.processing ? 'Mengirim bukti...' : 'Kirim bukti kerja'}
                        </button>
                        <p role="status" className="text-sm font-semibold text-[#166534]">
                            {status}
                        </p>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    );
}

function FormError({ id, message }: { id?: string; message?: string }) {
    return message ? (
        <p id={id} role="alert" className="text-sm text-[#93000A]">
            {message}
        </p>
    ) : null;
}
