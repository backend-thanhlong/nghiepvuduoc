'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import ReportTemplate from './ReportTemplate';
import { MedicineRow } from './Step2MedicineInventory';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Loader2, Eye, FileDown, CheckCircle } from 'lucide-react';

type Step1Data = {
    tuNgay: string;
    denNgay: string;
    tenCoSo: string;
    soVanBan: string;
    daiDienDonVi: string;
    ngayBaoCao: string;
};

type Props = {
    step1Data: Step1Data;
    medicineData: MedicineRow[];
    onPrevious: () => void;
    onComplete: (signature: string, pdfBase64: string, fileName: string) => Promise<void>;
    isCompleted?: boolean;
    donViTen?: string;
};

export default function Step3Preview({ step1Data, medicineData, onPrevious, onComplete, isCompleted, donViTen }: Props) {
    const [signature, setSignature] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handlePreview = () => {
        window.print();
    };

    // ... generatePDF function remains same ...
    const generatePDF = async (): Promise<{ pdfBase64: string; fileName: string } | null> => {
        try {
            setLoading(true);
            setError('');

            const element = document.getElementById('report-template');
            if (!element) {
                throw new Error('Report template not found');
            }

            // Capture the HTML as canvas with aggressive oklch fix
            const canvas = await html2canvas(element, {
                scale: 2,
                useCORS: true,
                logging: true, // Enable to see what's causing the error
                allowTaint: true,
                backgroundColor: '#ffffff',
                foreignObjectRendering: false, // Disable to avoid CSS parsing issues
                // Inject RGB fallback colors aggressively
                onclone: (clonedDoc) => {
                    // Create style tag with comprehensive RGB overrides
                    const style = clonedDoc.createElement('style');
                    style.textContent = `
                        :root, * {
                            /* Force all oklch colors to RGB equivalents */
                            --background: #ffffff !important;
                            --foreground: #0a0a0a !important;
                            --card: #ffffff !important;
                            --card-foreground: #0a0a0a !important;
                            --popover: #ffffff !important;
                            --popover-foreground: #0a0a0a !important;
                            --primary: #18181b !important;
                            --primary-foreground: #fafafa !important;
                            --secondary: #f4f4f5 !important;
                            --secondary-foreground: #18181b !important;
                            --muted: #f4f4f5 !important;
                            --muted-foreground: #71717a !important;
                            --accent: #f4f4f5 !important;
                            --accent-foreground: #18181b !important;
                            --destructive: #ef4444 !important;
                            --destructive-foreground: #fafafa !important;
                            --border: #e4e4e7 !important;
                            --input: #e4e4e7 !important;
                            --ring: #71717a !important;
                            
                            /* Force color scheme */
                            color-scheme: light !important;
                        }
                        
                        html, body {
                            background-color: #ffffff !important;
                            color: #0a0a0a !important;
                        }
                        
                        * {
                            background: initial !important;
                            color: inherit !important;
                        }
                    `;

                    if (clonedDoc.head.firstChild) {
                        clonedDoc.head.insertBefore(style, clonedDoc.head.firstChild);
                    } else {
                        clonedDoc.head.appendChild(style);
                    }

                    const clonedElement = clonedDoc.getElementById('report-template');
                    if (clonedElement) {
                        clonedElement.style.backgroundColor = '#ffffff';
                        clonedElement.style.color = '#0a0a0a';
                    }
                },
            });

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const imgWidth = canvas.width;
            const imgHeight = canvas.height;
            const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
            const imgX = (pdfWidth - imgWidth * ratio) / 2;
            const imgY = 0;

            pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);

            const pdfBase64 = pdf.output('datauristring').split(',')[1];
            const timestamp = Date.now();
            const fileName = `report_${step1Data.tenCoSo.replace(/\s+/g, '_')}_${timestamp}.pdf`;

            return { pdfBase64, fileName };
        } catch (err) {
            console.error('Error generating PDF:', err);
            setError('Lỗi khi tạo PDF. Vui lòng thử lại.');
            return null;
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadPDF = async () => {
        const result = await generatePDF();
        if (result) {
            const link = document.createElement('a');
            link.href = `data:application/pdf;base64,${result.pdfBase64}`;
            link.download = result.fileName;
            link.click();
        }
    };

    const handleComplete = async () => {
        if (!signature.trim()) {
            setError('Vui lòng nhập tên người ký');
            return;
        }

        const result = await generatePDF();
        if (result) {
            await onComplete(signature, result.pdfBase64, result.fileName);
        }
    };

    // Removed handleSubmitReport

    return (
        <div className="space-y-6">
            <h2 className="text-xl font-semibold">Bước 3: Xem trước và hoàn thành</h2>

            {/* Signature Input */}
            <div className="bg-blue-50 p-4 rounded-lg space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="signature">Người ký *</Label>
                    <Input
                        id="signature"
                        type="text"
                        value={signature}
                        onChange={(e) => {
                            setSignature(e.target.value);
                            setError('');
                        }}
                        placeholder="Nhập tên người ký"
                        className="max-w-md"
                    />
                    {error && <p className="text-sm text-red-500">{error}</p>}
                </div>

                <div className="flex gap-3">
                    <Button onClick={handlePreview} variant="outline" disabled={loading}>
                        <Eye className="mr-2 h-4 w-4" />
                        Xem trước
                    </Button>
                    <Button onClick={handleDownloadPDF} variant="outline" disabled={loading}>
                        {loading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Đang tạo PDF...
                            </>
                        ) : (
                            <>
                                <FileDown className="mr-2 h-4 w-4" />
                                Tải PDF
                            </>
                        )}
                    </Button>
                </div>
            </div>

            {/* Report Preview */}
            <div className="border rounded-lg shadow-sm overflow-hidden">
                <ReportTemplate
                    step1Data={step1Data}
                    medicineData={medicineData}
                    signature={signature}
                    donViTen={donViTen}
                />
            </div>

            {/* Navigation Buttons */}
            <div className="flex justify-between print:hidden">
                <Button onClick={onPrevious} variant="outline" disabled={loading}>
                    ← Quay lại
                </Button>
                <div className="flex gap-3">
                    <Button
                        onClick={handleComplete}
                        className="bg-blue-600 hover:bg-blue-700"
                        disabled={loading || isCompleted}
                    >
                        {loading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Đang xử lý...
                            </>
                        ) : isCompleted ? (
                            <>
                                <CheckCircle className="mr-2 h-4 w-4" />
                                Đã hoàn thành
                            </>
                        ) : (
                            <>
                                <CheckCircle className="mr-2 h-4 w-4" />
                                Hoàn thành & Lưu nháp
                            </>
                        )}
                    </Button>
                    {/* Removed Nộp báo cáo button */}
                </div>
            </div>

            {/* Print Styles */}
            <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #report-template,
          #report-template * {
            visibility: visible;
          }
          #report-template {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .print\\:hidden {
            display: none !important;
          }
        }
      `}</style>
        </div>
    );
}
