import NextAuth, { DefaultSession } from "next-auth"
import { JWT } from "next-auth/jwt"

declare module "next-auth" {
    interface Session {
        user: {
            id: string
            role: string
            tenDangNhap?: string
            donViId?: string
            maDonVi?: string
        } & DefaultSession["user"]
    }

    interface User {
        role: string
        tenDangNhap?: string
        donViId?: string
        maDonVi?: string
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        role: string
        tenDangNhap?: string
        donViId?: string
        maDonVi?: string
    }
}
