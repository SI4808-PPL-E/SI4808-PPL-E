import { AuthField, AuthGlass, AuthSubmit } from '@/components/auth-glass';
import { useForm } from '@inertiajs/react';
import { Lock } from 'lucide-react';
import { FormEventHandler } from 'react';

export default function ConfirmPassword() {
    const { data, setData, post, processing, errors, reset } = useForm({ password: '' });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('password.confirm'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <AuthGlass title="JobMate - Konfirmasi kata sandi">
            <h1 className="text-3xl font-bold tracking-tight">Konfirmasi kata sandi</h1>
            <p className="mt-2 mb-8 text-sm">Bagian ini dilindungi. Masukkan kata sandi Anda untuk melanjutkan.</p>

            <form onSubmit={submit} className="space-y-4">
                <AuthField
                    id="password"
                    label="Kata sandi"
                    icon={Lock}
                    type="password"
                    autoComplete="current-password"
                    placeholder="Kata sandi"
                    required
                    autoFocus
                    value={data.password}
                    onChange={(e) => setData('password', e.target.value)}
                    error={errors.password}
                />
                <AuthSubmit processing={processing}>{processing ? 'Memeriksa...' : 'Lanjutkan'}</AuthSubmit>
            </form>
        </AuthGlass>
    );
}
