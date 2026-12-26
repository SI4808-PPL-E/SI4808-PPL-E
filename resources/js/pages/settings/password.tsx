import InputError from '@/components/input-error';
import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import SettingsLayout from '@/layouts/settings/layout';
import { Transition } from '@headlessui/react';
import { Head, useForm } from '@inertiajs/react';
import { FormEventHandler, useRef } from 'react';

export default function Password() {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);

    const { data, setData, errors, put, reset, processing, recentlySuccessful } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const updatePassword: FormEventHandler = (e) => {
        e.preventDefault();

        put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => reset(),
            onError: (errors) => {
                if (errors.password) {
                    reset('password', 'password_confirmation');
                    passwordInput.current?.focus();
                }

                if (errors.current_password) {
                    reset('current_password');
                    currentPasswordInput.current?.focus();
                }
            },
        });
    };

    return (
        <JobMateProyekShell activeNav="akun">
            <Head title="Kata Sandi & Keamanan - Pengaturan" />

            <SettingsLayout title="Kata Sandi & Keamanan">
                <div className="border-ws-edge bg-ws-paper rounded-2xl border p-6 sm:p-8">
                    <div>
                        <h3 className="text-ws-ink text-lg font-semibold">Ubah Kata Sandi</h3>
                        <p className="text-ws-soft mt-1 text-sm">Gunakan kombinasi kata sandi yang panjang dan unik agar akun Anda tetap aman.</p>
                    </div>

                    <form onSubmit={updatePassword} className="mt-6 space-y-5">
                        <div className="space-y-1.5">
                            <label htmlFor="current_password" className="text-ws-ink block text-sm font-semibold">
                                Kata Sandi Saat Ini
                            </label>
                            <input
                                id="current_password"
                                ref={currentPasswordInput}
                                value={data.current_password}
                                onChange={(e) => setData('current_password', e.target.value)}
                                type="password"
                                autoComplete="current-password"
                                placeholder="Masukkan kata sandi saat ini"
                                className="border-ws-edge bg-ws-tint text-ws-ink placeholder-ws-soft focus:border-ws-action focus:bg-ws-paper focus:ring-ws-action/15 w-full rounded-xl border px-3.5 py-2.5 text-sm transition-colors focus:ring-2 focus:outline-none"
                            />
                            <InputError message={errors.current_password} />
                        </div>

                        <div className="space-y-1.5">
                            <label htmlFor="password" className="text-ws-ink block text-sm font-semibold">
                                Kata Sandi Baru
                            </label>
                            <input
                                id="password"
                                ref={passwordInput}
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                type="password"
                                autoComplete="new-password"
                                placeholder="Minimal 8 karakter"
                                className="border-ws-edge bg-ws-tint text-ws-ink placeholder-ws-soft focus:border-ws-action focus:bg-ws-paper focus:ring-ws-action/15 w-full rounded-xl border px-3.5 py-2.5 text-sm transition-colors focus:ring-2 focus:outline-none"
                            />
                            <InputError message={errors.password} />
                        </div>

                        <div className="space-y-1.5">
                            <label htmlFor="password_confirmation" className="text-ws-ink block text-sm font-semibold">
                                Konfirmasi Kata Sandi Baru
                            </label>
                            <input
                                id="password_confirmation"
                                value={data.password_confirmation}
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                type="password"
                                autoComplete="new-password"
                                placeholder="Ulangi kata sandi baru"
                                className="border-ws-edge bg-ws-tint text-ws-ink placeholder-ws-soft focus:border-ws-action focus:bg-ws-paper focus:ring-ws-action/15 w-full rounded-xl border px-3.5 py-2.5 text-sm transition-colors focus:ring-2 focus:outline-none"
                            />
                            <InputError message={errors.password_confirmation} />
                        </div>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            <button
                                type="submit"
                                disabled={processing}
                                className="bg-ws-brand hover:bg-ws-brand-deep focus-visible:outline-ws-action inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {processing ? 'Menyimpan...' : 'Simpan Kata Sandi'}
                            </button>

                            <Transition
                                show={recentlySuccessful}
                                enter="transition ease-in-out duration-200"
                                enterFrom="opacity-0"
                                leave="transition ease-in-out duration-200"
                                leaveTo="opacity-0"
                            >
                                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
                                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                        check_circle
                                    </span>
                                    Kata sandi diperbarui
                                </span>
                            </Transition>
                        </div>
                    </form>
                </div>
            </SettingsLayout>
        </JobMateProyekShell>
    );
}
