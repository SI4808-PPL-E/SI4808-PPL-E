import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import { type SharedData } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import { FileUser, Trash2 } from 'lucide-react';
import { type FormEventHandler, useMemo, useRef, useState } from 'react';

type SkillOption = {
    id: number;
    nama: string;
    aktif: boolean;
};

type Cv = {
    nama: string;
    url: string;
};

type Props = {
    skillOptions: SkillOption[];
    selectedSkillIds: number[];
    cv: Cv | null;
};

export default function KeahlianCvIndex({ skillOptions, selectedSkillIds, cv }: Props) {
    const fileInput = useRef<HTMLInputElement>(null);
    const skillForm = useForm({ keahlian_ids: selectedSkillIds });
    const cvForm = useForm<{ cv: File | null }>({ cv: null });
    const [skillQuery, setSkillQuery] = useState('');
    const { flash } = usePage<SharedData & { flash?: { success?: string | null } }>().props;
    const filteredSkills = useMemo(() => {
        const query = skillQuery.trim().toLocaleLowerCase();

        return skillOptions.filter((skill) => skill.nama.toLocaleLowerCase().includes(query));
    }, [skillOptions, skillQuery]);

    const simpanKeahlian: FormEventHandler = (event) => {
        event.preventDefault();
        skillForm.put(route('freelancer-profile.keahlian-cv.skills.update'), { preserveScroll: true });
    };

    const ubahKeahlian = (id: number, checked: boolean) => {
        skillForm.setData(
            'keahlian_ids',
            checked ? [...skillForm.data.keahlian_ids, id] : skillForm.data.keahlian_ids.filter((selected) => selected !== id),
        );
    };

    const unggahCv: FormEventHandler = (event) => {
        event.preventDefault();
        cvForm.post(route('freelancer-profile.keahlian-cv.cv.upload'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                cvForm.reset();
                if (fileInput.current) fileInput.current.value = '';
            },
        });
    };

    const hapusCv = () => {
        if (window.confirm('Hapus CV dari profil? Berkas privat akan ikut dihapus.')) {
            cvForm.delete(route('freelancer-profile.keahlian-cv.cv.destroy'), { preserveScroll: true });
        }
    };

    return (
        <JobMateProyekShell activeNav="profil">
            <Head title="Skill & CV Freelancer" />
            <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-5 pt-24 pb-6 sm:px-8 lg:pr-12 lg:pl-16">
                <header className="flex items-start gap-3">
                    <FileUser className="text-primary mt-1 size-6" aria-hidden="true" />
                    <div>
                        <h1 className="text-xl font-semibold">Skill & CV</h1>
                        <p className="text-muted-foreground max-w-2xl text-sm">
                            Pilih keahlian yang paling menggambarkan pekerjaanmu dan simpan CV untuk lamaran.
                        </p>
                    </div>
                </header>

                {flash?.success && (
                    <p role="status" className="rounded-lg border border-green-700/30 bg-green-50 p-3 text-sm text-green-900">
                        {flash.success}
                    </p>
                )}

                <section className="grid gap-4 rounded-xl border bg-background p-4 md:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-semibold">Keahlian profil</h2>
                            <p className="text-muted-foreground text-sm">
                                Pilih hingga 15 skill. Skill aktif dapat ditambahkan; skill yang dinonaktifkan Admin bisa dilepas.
                            </p>
                        </div>
                        <Badge variant="secondary">{skillForm.data.keahlian_ids.length} / 15 skill terpilih</Badge>
                    </div>

                    {skillOptions.length === 0 ? (
                        <p className="text-muted-foreground rounded-lg border border-dashed p-5 text-sm">
                            Belum ada skill aktif. Silakan kembali setelah Admin mengisi master keahlian.
                        </p>
                    ) : (
                        <form onSubmit={simpanKeahlian} className="grid gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="skill-search">Cari skill</Label>
                                <Input
                                    id="skill-search"
                                    type="search"
                                    value={skillQuery}
                                    onChange={(event) => setSkillQuery(event.target.value)}
                                    placeholder="Masukkan nama skill"
                                    className="min-h-11"
                                />
                            </div>
                            <fieldset
                                aria-invalid={Boolean(skillForm.errors.keahlian_ids)}
                                aria-describedby={skillForm.errors.keahlian_ids ? 'keahlian-error' : undefined}
                                className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3"
                            >
                                <legend className="sr-only">Pilih skill profil</legend>
                                {filteredSkills.map((skill) => {
                                    const checked = skillForm.data.keahlian_ids.includes(skill.id);
                                    const limitReached = !checked && skillForm.data.keahlian_ids.length >= 15;

                                    return (
                                        <label
                                            key={skill.id}
                                            className={`flex min-h-11 items-center gap-3 rounded-lg border px-3 py-2 text-sm ${
                                                limitReached ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:bg-muted/50'
                                            }`}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={checked}
                                                disabled={limitReached}
                                                onChange={(event) => ubahKeahlian(skill.id, event.target.checked)}
                                            />
                                            <span className="min-w-0 flex-1 break-words">{skill.nama}</span>
                                            {!skill.aktif && <Badge variant="outline">Nonaktif</Badge>}
                                        </label>
                                    );
                                })}
                            </fieldset>
                            {filteredSkills.length === 0 && (
                                <p className="text-muted-foreground rounded-lg border border-dashed p-4 text-sm">
                                    Tidak ada skill yang cocok dengan pencarian.
                                </p>
                            )}
                            <InputError id="keahlian-error" role="alert" message={skillForm.errors.keahlian_ids} />
                            <Button className="min-h-11 w-full sm:w-fit" type="submit" disabled={skillForm.processing}>
                                {skillForm.processing ? 'Menyimpan...' : 'Simpan keahlian'}
                            </Button>
                        </form>
                    )}
                </section>

                <section className="grid gap-4 rounded-xl border bg-background p-4 md:p-6">
                    <div>
                        <h2 className="text-lg font-semibold">CV PDF</h2>
                        <p className="text-muted-foreground max-w-2xl text-sm">
                            CV tidak ditampilkan pada profil publik. Hanya kamu, Admin, dan Klien pemilik lowongan dengan lamaran
                            berstatus Dikirim, Under Review, atau Accepted yang dapat mengunduhnya.
                        </p>
                    </div>

                    {cv ? (
                        <div className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="min-w-0">
                                <p className="truncate font-medium">{cv.nama}</p>
                                <p className="text-muted-foreground text-xs">Berkas tersimpan pada disk privat.</p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <Button asChild variant="outline" className="min-h-11">
                                    <a href={cv.url}>Unduh CV</a>
                                </Button>
                                <Button type="button" variant="destructive" className="min-h-11" onClick={hapusCv} disabled={cvForm.processing}>
                                    <Trash2 aria-hidden="true" className="size-4" />
                                    Hapus CV
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <p className="text-muted-foreground rounded-lg border border-dashed p-5 text-sm">Belum ada CV yang diunggah.</p>
                    )}

                    <form onSubmit={unggahCv} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
                        <div className="grid gap-2">
                            <Label htmlFor="cv-upload">{cv ? 'Ganti CV' : 'Pilih CV PDF'}</Label>
                            <Input
                                ref={fileInput}
                                id="cv-upload"
                                className="min-h-11"
                                type="file"
                                accept="application/pdf,.pdf"
                                required={!cv}
                                aria-invalid={Boolean(cvForm.errors.cv)}
                                aria-describedby={cvForm.errors.cv ? 'cv-error' : undefined}
                                onChange={(event) => cvForm.setData('cv', event.target.files?.[0] ?? null)}
                            />
                            <p className="text-muted-foreground text-xs">PDF saja, maksimal 5 MB.</p>
                            <InputError id="cv-error" role="alert" message={cvForm.errors.cv} />
                        </div>
                        <Button type="submit" className="min-h-11" disabled={cvForm.processing || !cvForm.data.cv}>
                            {cvForm.processing ? 'Mengunggah...' : cv ? 'Ganti CV' : 'Unggah CV'}
                        </Button>
                    </form>
                </section>
            </div>
        </JobMateProyekShell>
    );
}
