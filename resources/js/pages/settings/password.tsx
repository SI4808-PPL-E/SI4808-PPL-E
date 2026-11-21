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
                <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 sm:p-8">
                    <div>
                        <h3 className="text-lg font-semibold text-[#0F1115]">Ubah Kata Sandi</h3>
                        <p className="mt-1 text-sm text-[#5A6270]">
                            Gunakan kombinasi kata sandi yang panjang dan unik agar akun Anda tetap aman.
                        </p>
                    </div>

                    <form onSubmit={updatePassword} className="mt-6 space-y-5">
                        <div className="space-y-1.5">
                            <label htmlFor="current_password" className="block text-sm font-semibold text-[#0F1115]">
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
                                className="w-full rounded-xl border border-[#E5E7EB] bg-[#F9F9FB] px-3.5 py-2.5 text-sm text-[#0F1115] placeholder-[#9CA3AF] transition-colors focus:border-[#7C3AED] focus:bg-white focus:ring-2 focus:ring-[#7C3AED]/15 focus:outline-none"
                            />
                            <InputError message={errors.current_password} />
                        </div>

                        <div className="space-y-1.5">
                            <label htmlFor="password" className="block text-sm font-semibold text-[#0F1115]">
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
                                className="w-full rounded-xl border border-[#E5E7EB] bg-[#F9F9FB] px-3.5 py-2.5 text-sm text-[#0F1115] placeholder-[#9CA3AF] transition-colors focus:border-[#7C3AED] focus:bg-white focus:ring-2 focus:ring-[#7C3AED]/15 focus:outline-none"
                            />
                            <InputError message={errors.password} />
                        </div>

                        <div className="space-y-1.5">
                            <label htmlFor="password_confirmation" className="block text-sm font-semibold text-[#0F1115]">
                                Konfirmasi Kata Sandi Baru
                            </label>
                            <input
                                id="password_confirmation"
                                value={data.password_confirmation}
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                type="password"
                                autoComplete="new-password"
                                placeholder="Ulangi kata sandi baru"
                                className="w-full rounded-xl border border-[#E5E7EB] bg-[#F9F9FB] px-3.5 py-2.5 text-sm text-[#0F1115] placeholder-[#9CA3AF] transition-colors focus:border-[#7C3AED] focus:bg-white focus:ring-2 focus:ring-[#7C3AED]/15 focus:outline-none"
                            />
                            <InputError message={errors.password_confirmation} />
                        </div>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#7C3AED] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED] disabled:cursor-not-allowed disabled:opacity-60"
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
