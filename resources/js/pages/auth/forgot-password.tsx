import { AuthField, AuthGlass, AuthSubmit } from '@/components/auth-glass';
import { Link, useForm } from '@inertiajs/react';
import { CircleCheck, Mail } from 'lucide-react';
import { FormEventHandler } from 'react';

export default function ForgotPassword({ status }: { status?: string }) {
    const { data, setData, post, processing, errors } = useForm({ email: '' });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('password.email'));
    };

    return (
        <AuthGlass title="JobMate - Lupa kata sandi">
            <h1 className="text-3xl font-bold tracking-tight">Lupa kata sandi</h1>
            <p className="mt-2 mb-8 text-sm">Masukkan email akun Anda. Kami kirimkan tautan untuk membuat kata sandi baru.</p>
            {status && (
                <div
                    role="status"
                    className="mb-5 flex items-center gap-2 rounded-xl border border-[#DCFCE7] bg-[#F0FDF4] px-4 py-3 text-xs font-semibold text-[#166534]"
                >
                    <CircleCheck size={16} aria-hidden="true" />
                    <span>Jika akun terdaftar, tautan sudah dikirim ke email tersebut.</span>
                </div>
            )}

            <form onSubmit={submit} className="space-y-4">
                <AuthField
                    id="email"
                    label="Alamat email"
                    icon={Mail}
                    type="email"
                    autoComplete="username"
                    placeholder="nama@email.com"
                    required
                    autoFocus
                    value={data.email}
                    onChange={(e) => setData('email', e.target.value)}
                    error={errors.email}
                />
                <AuthSubmit processing={processing}>{processing ? 'Mengirim...' : 'Kirim tautan'}</AuthSubmit>
            </form>

            <p className="mt-8 text-center text-sm">
                Sudah ingat?{' '}
                <Link className="font-semibold text-[#105B80] hover:underline" href={route('login')}>
                    Kembali masuk
                </Link>
            </p>
        </AuthGlass>
    );
}
