import type { NextAuthConfig } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';

export const authConfig = {
    secret: process.env.AUTH_SECRET || 'f6f9d0118d3e38b21f5c20769ea7fd42',
    pages: {
        signIn: '/dang-nhap',
    },
    trustHost: true,
    callbacks: {
        authorized({ auth, request: { nextUrl } }) {
            const isLoggedIn = !!auth?.user;
            const isAuthRoute = nextUrl.pathname.startsWith('/dang-nhap');
            const isPublicRoute = nextUrl.pathname === '/' || nextUrl.pathname.startsWith('/gioi-thieu') || nextUrl.pathname.startsWith('/bao-cao/ksdb/business') || nextUrl.pathname.startsWith('/van-ban') || nextUrl.pathname.startsWith('/cong-bo-thong-tin');

            if (!isLoggedIn && !isAuthRoute && !isPublicRoute) {
                return false;
            }

            if (isLoggedIn && nextUrl.pathname.startsWith('/quan-tri') && (auth?.user as any).role !== 'ADMIN') {
                return Response.redirect(new URL('/', nextUrl));
            }

            if (isLoggedIn && isAuthRoute) {
                return Response.redirect(new URL('/', nextUrl));
            }

            return true;
        },
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id;
                token.role = (user as any).role;
                token.tenDangNhap = (user as any).tenDangNhap;
                token.donViId = (user as any).donViId;
                token.maDonVi = (user as any).donVi?.maDonVi;
                token.loaiDonVi = (user as any).donVi?.loaiDonVi;
            }
            return token;
        },
        async session({ session, token }) {
            session.user.id = token.id as string;
            (session.user as any).role = token.role;
            (session.user as any).tenDangNhap = token.tenDangNhap;
            (session.user as any).donViId = token.donViId;
            (session.user as any).maDonVi = token.maDonVi;
            (session.user as any).loaiDonVi = token.loaiDonVi;
            return session;
        },
    },
    providers: [], // Providers are added in auth.ts
    session: {
        strategy: 'jwt',
    },
} satisfies NextAuthConfig;
