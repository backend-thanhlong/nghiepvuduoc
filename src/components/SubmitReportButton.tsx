'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Send, Loader2, UploadCloud } from 'lucide-react';
import { useRouter } from 'next/navigation';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface SubmitReportButtonProps {
    reportId: string;
}

export default function SubmitReportButton({ reportId }: SubmitReportButtonProps) {
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const router = useRouter();

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleSubmit = async () => {
        if (!file) {
            alert('Vui lòng chọn tệp báo cáo PDF đã ký.');
            return;
        }

        try {
            setLoading(true);

            const formData = new FormData();
            formData.append('baoCaoId', reportId);
            formData.append('file', file);

            const response = await fetch('/api/bao-cao/ksdb/medical/submit', {
                method: 'POST',
                body: formData,
            });
            const result = await response.json();

            if (result.success) {
                setOpen(false);
                setFile(null); // Reset file
                router.refresh();
                alert(result.message);
            } else {
                alert(result.message || 'Có lỗi xảy ra');
            }
        } catch (error) {
            console.error('Error submitting report:', error);
            alert('Có lỗi xảy ra khi nộp báo cáo');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={(val) => {
            setOpen(val);
            if (!val) setFile(null); // Reset when closing
        }}>
            <DialogTrigger asChild>
                <Button
                    variant="default"
                    size="sm"
                    className="bg-green-600 hover:bg-green-700"
                    suppressHydrationWarning
                >
                    <Send className="h-4 w-4 mr-1.5" />
                    Nộp báo cáo
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Nộp báo cáo</DialogTitle>
                    <DialogDescription>
                        Vui lòng tải lên tệp PDF báo cáo đã được ký đầy đủ để hoàn tất việc nộp báo cáo cho admin.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 py-4">
                    <div className="grid w-full max-w-sm items-center gap-1.5">
                        <Label htmlFor="report-file">Tệp báo cáo (PDF) *</Label>
                        <Input
                            id="report-file"
                            type="file"
                            accept=".pdf"
                            onChange={handleFileChange}
                        />
                        <p className="text-xs text-gray-500">
                            Chỉ chấp nhận định dạng .pdf
                        </p>
                    </div>
                </div>

                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => setOpen(false)}
                        disabled={loading}
                    >
                        Hủy
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={loading || !file}
                        className="bg-green-600 hover:bg-green-700"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Đang tải lên...
                            </>
                        ) : (
                            <>
                                <UploadCloud className="mr-2 h-4 w-4" />
                                Tải lên & Nộp
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
