import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import { SessionProvider } from 'next-auth/react';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Nghiệp vụ Dược',
  description: 'Hệ thống quản lý nghiệp vụ Dược',
  icons: {
    icon: '/logo-medical.png',
    shortcut: '/logo-medical.png',
    apple: '/logo-medical.png',
  },
};

import { auth } from '@/auth';
import Footer from '@/components/Footer';
import ScrollingBanner from '@/components/ScrollingBanner';
import Menubar from '@/components/Menubar';

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const initialUser = session?.user ?? null;

  return (
    <html lang="vi">
      <body className={inter.className} suppressHydrationWarning={true}>
        <SessionProvider session={session}>
          <div className="flex min-h-screen flex-col">
            <Navbar initialUser={initialUser} />
            <ScrollingBanner />
            <Menubar initialUser={initialUser} />
            <main className="flex-1 bg-gray-50">
              {children}
            </main>
            <Footer />
          </div>
        </SessionProvider>
      </body>
    </html>
  );
}
