import { useAppearance } from '@/hooks/use-appearance';
import { Toaster as Sonner, toast } from 'sonner';

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
    const { appearance = 'system' } = useAppearance();

    return (
        <Sonner
            theme={appearance as ToasterProps['theme']}
            className="toaster group"
            richColors
            closeButton
            position="top-right"
            {...props}
        />
    );
};

export { Toaster, toast };

