import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { prisma } from './lib/prisma';
import { authConfig } from './auth.config';

export const { handlers, auth, signIn, signOut } = NextAuth({
    ...authConfig,
    providers: [
        Credentials({
            async authorize(credentials) {
                const parsedCredentials = z
                    .object({ tenDangNhap: z.string(), matKhau: z.string().min(6) })
                    .safeParse(credentials);

                if (parsedCredentials.success) {
                    const { tenDangNhap, matKhau } = parsedCredentials.data;
                    const user = await prisma.taiKhoan.findUnique({
                        where: { tenDangNhap },
                        include: { donVi: true },
                    });

                    if (!user) return null;

                    const passwordsMatch = await bcrypt.compare(matKhau, user.matKhau);
                    if (passwordsMatch) return user;
                }

                console.log('Invalid credentials');
                return null;
            },
        }),
    ],
});
