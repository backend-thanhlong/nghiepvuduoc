import { auth } from '@/auth';
import AccountPageClient from '@/components/AccountPageClient';

export default async function AccountPage() {
    const session = await auth();

    return <AccountPageClient user={session?.user ?? null} />;
}
