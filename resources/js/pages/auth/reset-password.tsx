import { AuthField, AuthGlass, AuthSubmit } from '@/components/auth-glass';
import { useForm } from '@inertiajs/react';
import { Lock, Mail } from 'lucide-react';
import { FormEventHandler } from 'react';

interface ResetPasswordProps {
    token: string;
    email: string;
}

export default function ResetPassword({ token, email }: ResetPasswordProps) {
    const { data, setData, post, processing, errors, reset } = useForm({
        token,
        email,
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('password.store'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <AuthGlass title="JobMate - Kata sandi baru">
            <h1 className="text-3xl font-bold tracking-tight">Buat kata sandi baru</h1>
            <p className="mt-2 mb-8 text-sm">Setelah disimpan, gunakan kata sandi ini untuk masuk.</p>

            <form onSubmit={submit} className="space-y-4">
                <AuthField
                    id="email"
                    label="Alamat email"
                    icon={Mail}
                    type="email"
                    autoComplete="username"
                    readOnly
                    value={data.email}
                    error={errors.email}
                />
                <AuthField
                    id="password"
                    label="Kata sandi baru"
                    icon={Lock}
                    type="password"
                    autoComplete="new-password"
                    placeholder="Kata sandi baru"
                    required
                    autoFocus
                    value={data.password}
                    onChange={(e) => setData('password', e.target.value)}
                    error={errors.password}
                />
                <AuthField
                    id="password_confirmation"
                    label="Ulangi kata sandi baru"
                    icon={Lock}
                    type="password"
                    autoComplete="new-password"
                    placeholder="Ulangi kata sandi"
                    required
                    value={data.password_confirmation}
                    onChange={(e) => setData('password_confirmation', e.target.value)}
                    error={errors.password_confirmation}
                />
                <AuthSubmit processing={processing}>{processing ? 'Menyimpan...' : 'Simpan kata sandi'}</AuthSubmit>
            </form>
        </AuthGlass>
    );
}
