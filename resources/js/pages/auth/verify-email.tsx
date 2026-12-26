import { AuthGlass, AuthSubmit } from '@/components/auth-glass';
import { Link, useForm } from '@inertiajs/react';
import { CircleCheck } from 'lucide-react';
import { FormEventHandler } from 'react';

export default function VerifyEmail({ status }: { status?: string }) {
    const { post, processing } = useForm({});

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('verification.send'));
    };

    return (
        <AuthGlass title="JobMate - Verifikasi email">
            <h1 className="text-3xl font-bold tracking-tight">Verifikasi email</h1>
            <p className="mt-2 mb-8 text-sm">Buka tautan yang kami kirim ke email Anda. Belum menerimanya? Kirim ulang di sini.</p>
            {status === 'verification-link-sent' && (
                <div
                    role="status"
                    className="mb-5 flex items-center gap-2 rounded-xl border border-[#DCFCE7] bg-[#F0FDF4] px-4 py-3 text-xs font-semibold text-[#166534]"
                >
                    <CircleCheck size={16} className="shrink-0" aria-hidden="true" />
                    <span>Tautan verifikasi baru sudah dikirim ke email Anda.</span>
                </div>
            )}

            <form onSubmit={submit}>
                <AuthSubmit processing={processing}>{processing ? 'Mengirim...' : 'Kirim ulang tautan'}</AuthSubmit>
            </form>

            <p className="mt-8 text-center text-sm">
                <Link href={route('logout')} method="post" as="button" className="font-semibold text-[#105B80] hover:underline">
                    Keluar
                </Link>
            </p>
        </AuthGlass>
    );
}
