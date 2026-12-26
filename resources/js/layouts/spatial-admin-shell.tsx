import JobMateProyekShell from '@/components/proyek/jobmate-proyek-shell';
import type { ReactNode } from 'react';
import '../../css/spatial-admin.css';

export function SpatialShell({ children }: { children: ReactNode }) {
    return (
        <JobMateProyekShell activeNav="dashboard">
            <div className="spatial-admin">
                <div className="sp-main">{children}</div>
            </div>
        </JobMateProyekShell>
    );
}
