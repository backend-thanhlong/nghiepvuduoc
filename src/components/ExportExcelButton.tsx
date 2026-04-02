'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import { exportApprovedMedicalReports } from '@/lib/actions/export-excel-medical';

export default function ExportExcelButton() {
    const [isLoading, setIsLoading] = useState(false);

    const handleExport = async () => {
        try {
            setIsLoading(true);

            const result = await exportApprovedMedicalReports();

            if (!result.success) {
                alert(result.message || 'Lỗi khi xuất file Excel');
                return;
            }

            // Convert base64 to blob and trigger download
            const base64 = result.data;
            const binaryString = window.atob(base64);
            const bytes = new Uint8Array(binaryString.length);
            for (let i = 0; i < binaryString.length; i++) {
                bytes[i] = binaryString.charCodeAt(i);
            }
            const blob = new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });

            // Create download link
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = result.fileName || 'Bao_cao_da_duyet.xlsx';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);

            // Show success message
            alert(result.message || 'Xuất file Excel thành công!');
        } catch (error) {
            console.error('Error exporting Excel:', error);
            alert('Đã xảy ra lỗi khi xuất file Excel');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <button
            onClick={handleExport}
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
            <Download className="h-5 w-5" />
            {isLoading ? 'Đang xuất...' : 'Xuất file Excel Đã Duyệt'}
        </button>
    );
}
