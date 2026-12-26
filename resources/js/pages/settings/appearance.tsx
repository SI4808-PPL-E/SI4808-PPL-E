import AppearanceTabs from '@/components/appearance-tabs';
import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import SettingsLayout from '@/layouts/settings/layout';
import { Head } from '@inertiajs/react';

export default function Appearance() {
    return (
        <JobMateProyekShell activeNav="akun">
            <Head title="Tampilan - Pengaturan" />

            <SettingsLayout title="Tampilan">
                <div className="border-ws-edge bg-ws-paper rounded-2xl border p-6 sm:p-8">
                    <div>
                        <h3 className="text-ws-ink text-lg font-semibold">Preferensi Tema</h3>
                        <p className="text-ws-soft mt-1 text-sm">Pilih mode warna antarmuka yang paling nyaman untuk perangkat Anda.</p>
                    </div>

                    <div className="mt-6">
                        <AppearanceTabs />
                    </div>
                </div>
            </SettingsLayout>
        </JobMateProyekShell>
    );
}
