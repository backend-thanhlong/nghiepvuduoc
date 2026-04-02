'use client';

import { useState, useRef } from 'react';
import { Upload, X, FileText, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

interface FileUploadModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (file: File | null) => Promise<void>;
    isLoading?: boolean;
}

export default function FileUploadModal({
    isOpen,
    onClose,
    onSubmit,
    isLoading = false,
}: FileUploadModalProps) {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [error, setError] = useState<string>('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        if (file.type !== 'application/pdf') {
            setError('Chỉ chấp nhận file PDF');
            setSelectedFile(null);
            return;
        }

        // Validate file size (50MB max)
        const maxSize = 50 * 1024 * 1024; // 50MB
        if (file.size > maxSize) {
            setError('Kích thước file không được vượt quá 50MB');
            setSelectedFile(null);
            return;
        }

        setError('');
        setSelectedFile(file);
    };

    const handleRemoveFile = () => {
        setSelectedFile(null);
        setError('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleSubmit = async () => {
        await onSubmit(selectedFile);
        // Reset state after submission
        setSelectedFile(null);
        setError('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const formatFileSize = (bytes: number): string => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Đính kèm tệp báo cáo</DialogTitle>
                    <DialogDescription>
                        Đính kèm file PDF (tùy chọn) để nộp cùng báo cáo. Kích thước tối đa 50MB.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    {/* File Upload Area */}
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">
                            Chọn file PDF
                        </label>

                        {!selectedFile ? (
                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept=".pdf,application/pdf"
                                    onChange={handleFileChange}
                                    className="hidden"
                                    id="file-upload"
                                    disabled={isLoading}
                                />
                                <label
                                    htmlFor="file-upload"
                                    className="cursor-pointer flex flex-col items-center"
                                >
                                    <Upload className="h-12 w-12 text-gray-400 mb-3" />
                                    <p className="text-sm font-medium text-gray-700">
                                        Nhấp để chọn file PDF
                                    </p>
                                    <p className="text-xs text-gray-500 mt-1">
                                        Kích thước tối đa: 50MB
                                    </p>
                                </label>
                            </div>
                        ) : (
                            <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-start gap-3 flex-1">
                                        <FileText className="h-8 w-8 text-red-500 flex-shrink-0 mt-1" />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-gray-900 truncate">
                                                {selectedFile.name}
                                            </p>
                                            <p className="text-xs text-gray-500 mt-1">
                                                {formatFileSize(selectedFile.size)}
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleRemoveFile}
                                        disabled={isLoading}
                                        className="ml-2 p-1 hover:bg-gray-200 rounded transition-colors disabled:opacity-50"
                                    >
                                        <X className="h-5 w-5 text-gray-500" />
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Error Message */}
                        {error && (
                            <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-md">
                                <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                                <p className="text-sm text-red-800">{error}</p>
                            </div>
                        )}
                    </div>

                    {/* Info Note */}
                    <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
                        <p className="text-xs text-blue-800">
                            <strong>Lưu ý:</strong> Việc đính kèm file là tùy chọn. Bạn có thể nộp báo cáo mà không cần đính kèm file.
                        </p>
                    </div>
                </div>

                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                        disabled={isLoading}
                    >
                        Hủy
                    </Button>
                    <Button
                        type="button"
                        onClick={handleSubmit}
                        disabled={isLoading || !!error}
                        className="bg-blue-600 hover:bg-blue-700"
                    >
                        {isLoading ? 'Đang nộp...' : 'Nộp báo cáo'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
