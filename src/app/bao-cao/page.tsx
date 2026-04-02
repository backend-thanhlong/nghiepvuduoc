import { redirect } from 'next/navigation';

export default function BaoCaoPage() {
    // Redirect to the KSDB business report page as the default
    redirect('/bao-cao/ksdb/business');
}
