import { withAuth } from 'next-auth/middleware';

export const middleware = withAuth({
  callbacks: {
    authorized: ({ token }) => !!token,
  },
  pages: {
    signIn: '/',
  },
});

export const config = {
  matcher: ['/dashboard/:path*', '/api/cart/:path*'],
};
