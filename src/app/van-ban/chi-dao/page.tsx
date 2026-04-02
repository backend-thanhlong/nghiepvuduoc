import { getVanBanChiDao } from '@/lib/actions/van-ban-chi-dao';
import VanBanChiDaoClient from './VanBanChiDaoClient';
import { auth } from '@/auth';

export default async function VanBanChiDaoPage() {
    const session = await auth();
    const documents = await getVanBanChiDao();

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold text-blue-900 mb-6">Văn bản chỉ đạo</h1>
            <VanBanChiDaoClient documents={documents} session={session} />
        </div>
    );
}
