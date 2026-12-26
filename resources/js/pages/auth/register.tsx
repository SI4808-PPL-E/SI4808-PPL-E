import { AuthGlass, AuthSubmit } from '@/components/auth-glass';
import { Link, useForm } from '@inertiajs/react';
import { ArrowRight, BriefcaseBusiness, Eye, EyeOff, Laptop, Repeat2 } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';

const choices = [
    { role: 'Freelancer', icon: Laptop, title: 'Saya seorang talenta', detail: 'Cari proyek freelance, magang, atau pekerjaan tetap.' },
    { role: 'Klien', icon: BriefcaseBusiness, title: 'Saya ingin merekrut', detail: 'Pasang lowongan dan temukan talenta untuk tim saya.' },
] as const;
type Role = (typeof choices)[number]['role'];
const fields = [
    ['name', 'Nama lengkap', 'name', 'text'],
    ['email', 'Alamat email', 'username', 'email'],
    ['nama_organisasi', 'Nama organisasi', 'organization', 'text'],
    ['password', 'Kata sandi', 'new-password', 'password'],
    ['password_confirmation', 'Konfirmasi kata sandi', 'new-password', 'password'],
] as const;

export default function Register() {
    const [role, setRole] = useState<Role | null>(null);
    const [visible, setVisible] = useState<Record<string, boolean>>({});
    const heading = useRef<HTMLHeadingElement>(null);
    const { data, setData, post, processing, errors, clearErrors, reset, transform } = useForm({
        name: '',
        email: '',
        role: 'Freelancer' as Role,
        nama_organisasi: '',
        password: '',
        password_confirmation: '',
    });
    function changeRole(next: Role | null) {
        clearErrors();
        setVisible({});
        if (next) setData('role', next);
        setRole(next);
        requestAnimationFrame(() => heading.current?.focus());
    }
    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (processing || !role) return;
        transform((values) => ({ ...values, nama_organisasi: role === 'Klien' ? values.nama_organisasi : '' }));
        post(route('register'), {
            onError: (issues) =>
                requestAnimationFrame(() => {
                    const first = fields.find(([key]) => issues[key]);
                    if (first) document.getElementById(first[0])?.focus();
                    else heading.current?.focus();
                }),
            onFinish: () => {
                reset('password', 'password_confirmation');
                setVisible({});
            },
        });
    }
    return (
        <AuthGlass title="JobMate - Daftar Akun">
            <div className="jm-register" key={role ?? 'choose'}>
                <div className="jm-step">
                    <span>Langkah {role ? 2 : 1} dari 2</span>
                    {role && (
                        <button type="button" disabled={processing} onClick={() => changeRole(null)}>
                            <Repeat2 size={15} />
                            Ganti peran
                        </button>
                    )}
                </div>
                <h1 ref={heading} tabIndex={-1} className="font-bold">
                    {!role ? 'Pilih peran Anda' : role === 'Klien' ? 'Daftar untuk merekrut talenta' : 'Daftar untuk mulai bekerja'}
                </h1>
                {!role ? (
                    <div className="mt-6 grid gap-3">
                        {choices.map(({ role: option, icon: Icon, title, detail }) => (
                            <button className="jm-choice" key={option} onClick={() => changeRole(option)} type="button">
                                <Icon aria-hidden="true" />
                                <span>
                                    <strong>{title}</strong>
                                    {detail}
                                </span>
                                <ArrowRight aria-hidden="true" size={18} />
                            </button>
                        ))}
                    </div>
                ) : (
                    <form className="mt-5 grid gap-4" onSubmit={submit}>
                        {errors.role && (
                            <p role="alert" className="text-sm text-red-800">
                                {errors.role}
                            </p>
                        )}
                        {fields.map(([key, label, autoComplete, type]) => {
                            if (key === 'nama_organisasi' && role !== 'Klien') return null;
                            const secret = type === 'password';
                            const error = errors[key];
                            return (
                                <div key={key}>
                                    <label className="mb-1.5 block font-semibold" htmlFor={key}>
                                        {label}
                                    </label>
                                    <div className="relative">
                                        <input
                                            id={key}
                                            name={key}
                                            type={visible[key] ? 'text' : type}
                                            autoComplete={autoComplete}
                                            required
                                            maxLength={secret ? undefined : 255}
                                            value={data[key]}
                                            onChange={(e) => {
                                                setData(key, e.target.value);
                                                clearErrors(key);
                                            }}
                                            aria-invalid={!!error}
                                            aria-describedby={error ? key + '-error' : undefined}
                                            className={'h-11 w-full rounded-xl border px-3.5 text-base sm:text-sm ' + (secret ? 'pr-12' : '')}
                                        />
                                        {secret && (
                                            <button
                                                type="button"
                                                aria-label={(visible[key] ? 'Sembunyikan ' : 'Tampilkan ') + label.toLowerCase()}
                                                className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-xl text-slate-600"
                                                onClick={() => setVisible((prev) => ({ ...prev, [key]: !prev[key] }))}
                                            >
                                                {visible[key] ? <EyeOff size={18} /> : <Eye size={18} />}
                                            </button>
                                        )}
                                    </div>
                                    {error && (
                                        <p className="mt-1 text-sm text-red-800" role="alert" id={key + '-error'}>
                                            {error}
                                        </p>
                                    )}
                                </div>
                            );
                        })}
                        <AuthSubmit processing={processing}>{processing ? 'Mendaftarkan...' : 'Buat akun ' + role}</AuthSubmit>
                    </form>
                )}
                <p className="mt-6 text-center text-sm">
                    Sudah punya akun?{' '}
                    <Link className="font-semibold text-[#094362] hover:underline" href={route('login')}>
                        Masuk
                    </Link>
                </p>
            </div>
        </AuthGlass>
    );
}
