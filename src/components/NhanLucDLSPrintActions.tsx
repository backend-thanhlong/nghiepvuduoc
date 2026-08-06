'use client';

import Link from 'next/link';
import { ArrowLeft, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NhanLucDLSPrintActions() {
    return (
        <div className="no-print mb-4 flex flex-wrap items-center justify-end gap-2">
            <Button asChild variant="outline">
                <Link href="/bao-cao/tt25/nhan-luc-dls">
                    <ArrowLeft className="h-4 w-4" />
                    Quay lại
                </Link>
            </Button>
            <Button onClick={() => window.print()} className="bg-blue-600 hover:bg-blue-700">
                <Printer className="h-4 w-4" />
                In báo cáo
            </Button>
        </div>
    );
}
