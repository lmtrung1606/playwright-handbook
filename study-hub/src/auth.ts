import NextAuth, { type NextAuthConfig } from 'next-auth';
import Google from 'next-auth/providers/google';
import Credentials from 'next-auth/providers/credentials';
import { getOrInitUser, isAdminEmail } from '@/lib/store';

const allowLocalTestAuth =
  process.env.ENABLE_LOCAL_TEST_AUTH === '1' && process.env.VERCEL !== '1';

const providers: NextAuthConfig['providers'] = [
  Google({
    clientId:
      process.env.AUTH_GOOGLE_ID ||
      process.env.GOOGLE_CLIENT_ID ||
      'unconfigured-google-client-id',
    clientSecret:
      process.env.AUTH_GOOGLE_SECRET ||
      process.env.GOOGLE_CLIENT_SECRET ||
      'unconfigured-google-client-secret',
    authorization: {
      params: {
        prompt: 'select_account',
      },
    },
  }),
];

if (allowLocalTestAuth) {
  providers.push(
    Credentials({
      id: 'local-test',
      name: 'Local E2E Test Login',
      credentials: {
        email: { label: 'Email', type: 'email' },
        name: { label: 'Name', type: 'text' },
      },
      async authorize(credentials) {
        const email = String(credentials?.email || '').trim().toLowerCase();
        if (!email || !email.includes('@')) return null;
        const name = String(credentials?.name || email.split('@')[0]).trim();
        await getOrInitUser({ email, name, image: null });
        return { id: email, email, name };
      },
    }),
  );
}

export const authConfig: NextAuthConfig = {
  trustHost: true,
  secret:
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    (process.env.VERCEL === '1'
      ? undefined
      : 'local-dev-playwright-handbook-auth-secret-2026'),
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60,
  },
  providers,
  callbacks: {
    async signIn({ user }) {
      if (!user?.email) return false;
      try {
        await getOrInitUser({
          email: user.email,
          name: user.name,
          image: user.image,
        });
      } catch {
        // Allow sign-in even if storage is warming up; /api/me will surface storage status
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user?.email) {
        token.email = user.email.trim().toLowerCase();
        token.name = user.name || token.name;
        token.picture = user.image || token.picture;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.email) {
        session.user.email = String(token.email);
        (session.user as { role?: string }).role = isAdminEmail(String(token.email))
          ? 'admin'
          : 'learner';
      }
      return session;
    },
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
