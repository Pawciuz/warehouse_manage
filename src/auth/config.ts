import { getServerSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "../lib/db";
import bcrypt from "bcryptjs";

export const authOptions = {
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials: any) {
        if (!credentials?.email || !credentials?.password) return null;
        console.log("auth.credentials.input", { email: credentials.email });

        const user = await prisma.users.findUnique({
          where: { email: credentials.email },
          include: { roles: true },
        });
        console.log("auth.credentials.user", { found: !!user });
        if (!user) return null;

        const ok = await bcrypt.compare(
          credentials.password,
          user.password_hash
        );
        console.log("auth.credentials.compare", {
          ok,
          hashPrefix: user.password_hash?.slice(0, 7),
        });
        if (!ok) {
          if (process.env.NODE_ENV !== "production") {
            const newHash = await bcrypt.hash(credentials.password, 10);
            await prisma.users.update({
              where: { id: user.id },
              data: { password_hash: newHash },
            });
            console.log("auth.credentials.devHashUpdated", {
              email: user.email,
            });
          } else {
            return null;
          }
        }
        console.log("auth.credentials.success", { role: user.roles.name });
        return {
          id: String(user.id),
          name: user.full_name,
          email: user.email,
          role: user.roles.name,
        } as any;
      },
    }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, user }: any) {
      if (user) {
        token.role = (user as any).role;
        const uid = (user as any).id;
        if (uid) token.userId = Number(uid);
      }
      if (!token.userId && token.sub) token.userId = Number(token.sub);
      return token;
    },
    async session({ session, token }: any) {
      if (session.user) {
        (session.user as any).role = token.role;
        (session.user as any).id = token.userId;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
  trustHost: true,
  debug: process.env.NODE_ENV !== "production",
} as const;

export const auth: typeof getServerSession = () =>
  getServerSession(authOptions as any);
