import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware(routing);

export const config = {
  // Match only internationalized pathnames
  matcher: [
    // Match all pathnames except for
    // - API routes
    // - Static files (e.g. _next, favicon.ico)
    // - Media files (png, jpg, jpeg, svg, etc.)
    '/((?!api|_next|_vercel|.*\\..*).*)',
    // Match all root paths and subpaths for locales
    '/',
    '/(en|si|ta|fr|de|es|zh|ja)/:path*',
  ],
};
