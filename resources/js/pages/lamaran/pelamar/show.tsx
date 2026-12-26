import ApplicantWorkspace from '@/components/lamaran/applicant-workspace';
import { type ComponentProps } from 'react';

export default function DetailPelamar(props: ComponentProps<typeof ApplicantWorkspace>) {
    return <ApplicantWorkspace {...props} />;
}
