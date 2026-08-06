import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import AdminHomePageCardsPage from '@/components/AdminHomePageCardsPage';

export const dynamic = 'force-dynamic';

export default async function QuanTriTrangChuPage() {
    const session = await auth();

    if (!session?.user || session.user.role !== 'ADMIN') {
        redirect('/');
    }

    return <AdminHomePageCardsPage />;
}
