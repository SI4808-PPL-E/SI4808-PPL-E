import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface Props {
    open: boolean;
    judul: string;
    deskripsi: string;
    labelAksi: string;
    memproses: boolean;
    onKonfirmasi: () => void;
    onTutup: () => void;
}

export default function KonfirmasiDialog({ open, judul, deskripsi, labelAksi, memproses, onKonfirmasi, onTutup }: Props) {
    return (
        <Dialog open={open} onOpenChange={(buka) => !buka && !memproses && onTutup()}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>{judul}</DialogTitle>
                    <DialogDescription>{deskripsi}</DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button type="button" variant="outline" disabled={memproses} onClick={onTutup}>
                        Batal
                    </Button>
                    <Button type="button" disabled={memproses} onClick={onKonfirmasi} className="bg-rose-700 text-white hover:bg-rose-800">
                        {memproses ? 'Menghapus...' : labelAksi}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
