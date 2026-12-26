import InputError from '@/components/input-error';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useForm } from '@inertiajs/react';
import { FormEventHandler, useRef } from 'react';

interface DeleteUserProps {
    variant?: 'card' | 'link';
}

export default function DeleteUser({ variant = 'card' }: DeleteUserProps) {
    const passwordInput = useRef<HTMLInputElement>(null);
    const { data, setData, delete: destroy, processing, reset, errors, clearErrors } = useForm({ password: '' });

    const deleteUser: FormEventHandler = (e) => {
        e.preventDefault();

        destroy(route('profile.destroy'), {
            preserveScroll: true,
            onSuccess: () => closeModal(),
            onError: () => passwordInput.current?.focus(),
            onFinish: () => reset(),
        });
    };

    const closeModal = () => {
        clearErrors();
        reset();
    };

    const dialog = (
        <Dialog>
            <DialogTrigger asChild>
                {variant === 'link' ? (
                    <button
                        type="button"
                        className="text-ws-action hover:text-ws-action focus-visible:outline-ws-action cursor-pointer text-sm font-semibold transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
                    >
                        Tutup akun saya
                    </button>
                ) : (
                    <button
                        type="button"
                        className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
                    >
                        Hapus Akun
                    </button>
                )}
            </DialogTrigger>
            <DialogContent className="border-ws-edge bg-ws-paper text-ws-ink">
                <DialogTitle className="text-ws-ink text-lg font-bold">Yakin ingin menutup akun Anda?</DialogTitle>
                <DialogDescription className="text-ws-soft text-sm">
                    Setelah akun ditutup, seluruh data dan berkas terkait akan dihapus permanen. Masukkan kata sandi Anda untuk mengonfirmasi.
                </DialogDescription>
                <form className="mt-2 space-y-5" onSubmit={deleteUser}>
                    <div className="space-y-1.5">
                        <label htmlFor="delete-account-password" className="sr-only">
                            Kata Sandi
                        </label>
                        <input
                            id="delete-account-password"
                            type="password"
                            name="password"
                            ref={passwordInput}
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            placeholder="Masukkan kata sandi Anda"
                            autoComplete="current-password"
                            className="border-ws-edge bg-ws-tint text-ws-ink placeholder-ws-soft focus:bg-ws-paper w-full rounded-xl border px-3.5 py-2.5 text-sm transition-colors focus:border-red-500 focus:ring-2 focus:ring-red-500/15 focus:outline-none"
                        />
                        <InputError message={errors.password} />
                    </div>

                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <button
                                type="button"
                                onClick={closeModal}
                                className="border-ws-edge bg-ws-paper text-ws-soft hover:bg-ws-tint cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition-colors"
                            >
                                Batal
                            </button>
                        </DialogClose>

                        <button
                            type="submit"
                            disabled={processing}
                            className="cursor-pointer rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {processing ? 'Menghapus...' : 'Ya, Tutup Akun'}
                        </button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );

    if (variant === 'link') {
        return dialog;
    }

    return (
        <div className="bg-ws-paper rounded-2xl border border-red-200 p-6">
            <div className="border-b border-red-100 pb-4">
                <h3 className="text-ws-ink text-base font-bold">Hapus Akun</h3>
                <p className="text-ws-soft mt-1 text-sm">Hapus permanen akun Anda beserta seluruh data yang terhubung.</p>
            </div>

            <div className="mt-5 space-y-4 rounded-xl border border-red-200/80 bg-red-50/70 p-4">
                <div className="space-y-1 text-red-800">
                    <p className="text-sm font-semibold">Perhatian</p>
                    <p className="text-sm text-red-700">Tindakan ini bersifat permanen dan tidak dapat dibatalkan setelah dikonfirmasi.</p>
                </div>
                {dialog}
            </div>
        </div>
    );
}
