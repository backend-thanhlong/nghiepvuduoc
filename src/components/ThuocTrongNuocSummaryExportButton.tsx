'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { FileSpreadsheet, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { exportThuocTrongNuocSummaryToExcel } from '@/lib/actions/thuoc-trong-nuoc-summary';

function downloadBase64File(data: string, fileName: string) {
    const binaryString = window.atob(data);
    const bytes = new Uint8Array(binaryString.length);

    for (let index = 0; index < binaryString.length; index += 1) {
        bytes[index] = binaryString.charCodeAt(index);
    }

    const blob = new Blob([bytes], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
}

export default function ThuocTrongNuocSummaryExportButton() {
    const searchParams = useSearchParams();
    const [isLoading, setIsLoading] = useState(false);

    const handleExport = async () => {
        setIsLoading(true);

        try {
            const result = await exportThuocTrongNuocSummaryToExcel({
                namBaoCao: searchParams.get('namBaoCao') ?? undefined,
                kyBaoCao: searchParams.get('kyBaoCao') ?? undefined,
                trangThaiDuyet: searchParams.get('trangThaiDuyet') ?? undefined,
            });

            if (!result.success) {
                alert(result.message);
                return;
            }

            downloadBase64File(result.data, result.fileName);
            alert(result.message);
        } catch (error) {
            console.error('Error exporting domestic medicine summary:', error);
            alert('Có lỗi xảy ra khi xuất Excel.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Button type="button" onClick={handleExport} disabled={isLoading}>
            {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
                <FileSpreadsheet className="h-4 w-4" />
            )}
            {isLoading ? 'Đang xuất...' : 'Xuất Excel'}
        </Button>
    );
}
