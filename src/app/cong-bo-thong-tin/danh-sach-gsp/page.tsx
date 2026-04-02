import { getCongBoGSP } from '@/lib/actions/cong-bo-gsp';
import DanhSachGSPClient from './DanhSachGSPClient';
import { auth } from '@/auth';

export const metadata = {
    title: 'Danh sách công bố GSP',
    description: 'Danh sách cơ sở thông báo đáp ứng Thực hành tốt bảo quản thuốc (GSP)',
};

export default async function DanhSachGSPPage() {
    const session = await auth();
    const records = await getCongBoGSP();

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold text-blue-900 mb-2">Danh sách công bố GSP</h1>
            <p className="text-gray-600 mb-6">
                Danh sách cơ sở thông báo đáp ứng Thực hành tốt bảo quản thuốc, nguyên liệu làm thuốc (GSP)
            </p>
            <DanhSachGSPClient records={records} session={session} />
        </div>
    );
}
