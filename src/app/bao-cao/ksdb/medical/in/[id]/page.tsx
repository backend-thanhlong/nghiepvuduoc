import { notFound } from 'next/navigation';
import { getBaoCaoById } from '@/lib/actions/bao-cao-co-so-kcb';
import MedicalInventoryPrintView from '@/components/MedicalInventoryPrintView';

type PrintPageProps = {
    params: Promise<{
        id: string;
    }>;
};

export default async function MedicalInventoryPrintPage({ params }: PrintPageProps) {
    const { id } = await params;
    const result = await getBaoCaoById(id);

    if (!result.success || !result.data) {
        notFound();
    }

    return (
        <div className="bg-gray-100 px-4 py-6 print:bg-white print:p-0">
            <MedicalInventoryPrintView report={result.data} />
        </div>
    );
}
