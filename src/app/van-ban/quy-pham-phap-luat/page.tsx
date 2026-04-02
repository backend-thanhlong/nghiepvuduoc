import { getVanBanQuyPhamPhapLuat } from '@/lib/actions/van-ban-quy-pham-phap-luat';
import VanBanQuyPhamPhapLuatClient from './VanBanQuyPhamPhapLuatClient';
import { auth } from '@/auth';

export default async function VanBanQuyPhamPhapLuatPage() {
    const session = await auth();
    const documents = await getVanBanQuyPhamPhapLuat();

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold text-blue-900 mb-6">Văn bản quy phạm pháp luật</h1>
            <VanBanQuyPhamPhapLuatClient documents={documents} session={session} />
        </div>
    );
}
