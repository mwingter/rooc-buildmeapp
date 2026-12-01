import { PrismaAdapter } from "@auth/prisma-adapter";
import type { NextAuthOptions } from "next-auth";
import DiscordProvider from "next-auth/providers/discord";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    ...(process.env.DISCORD_CLIENT_ID && process.env.DISCORD_CLIENT_SECRET
      ? [
          DiscordProvider({
            clientId: process.env.DISCORD_CLIENT_ID,
            clientSecret: process.env.DISCORD_CLIENT_SECRET,
            authorization: {
              url: "https://discord.com/oauth2/authorize",
              params: { scope: "identify email" },
            },
            token: "https://discord.com/api/oauth2/token",
            userinfo: "https://discord.com/api/users/@me",
            issuer: "https://discord.com",
          }),
        ]
      : []),
    ...(process.env.ENABLE_MOCK_AUTH === "true" && process.env.NODE_ENV !== "production"
      ? [
          CredentialsProvider({
            name: "Desenvolvimento mock",
            credentials: { name: { label: "Name", type: "text" } },
            async authorize(credentials) {
              const name = credentials?.name?.trim() || "Jogador Demo";
              const identity = name.toLowerCase().replace(/[^a-z0-9]/g, "") || "demo";
              return prisma.user.upsert({
                where: { email: `${identity}@mock.local` },
                update: { name },
                create: { name, email: `${identity}@mock.local` },
              });
            },
          }),
        ]
      : []),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.uid = user.id;
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        if (typeof token.uid === "string") (session.user as typeof session.user & { id: string }).id = token.uid;
        if (typeof token.picture === "string") session.user.image = token.picture;
      }
      return session;
    },
  },
  pages: { signIn: "/login" },
};
