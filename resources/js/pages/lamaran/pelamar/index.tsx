import ApplicantWorkspace from '@/components/lamaran/applicant-workspace';
import { type ComponentProps } from 'react';

export default function DaftarPelamar(props: ComponentProps<typeof ApplicantWorkspace>) {
    return <ApplicantWorkspace {...props} />;
}
