import AppearanceTabs from '@/components/appearance-tabs';
import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import SettingsLayout from '@/layouts/settings/layout';
import { Head } from '@inertiajs/react';

export default function Appearance() {
    return (
        <JobMateProyekShell activeNav="akun">
            <Head title="Tampilan - Pengaturan" />

            <SettingsLayout title="Tampilan">
                <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 sm:p-8">
                    <div>
                        <h3 className="text-lg font-semibold text-[#0F1115]">Preferensi Tema</h3>
                        <p className="mt-1 text-sm text-[#5A6270]">
                            Pilih mode warna antarmuka yang paling nyaman untuk perangkat Anda.
                        </p>
                    </div>

                    <div className="mt-6">
                        <AppearanceTabs />
                    </div>
                </div>
            </SettingsLayout>
        </JobMateProyekShell>
    );
}
