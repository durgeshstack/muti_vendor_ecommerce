import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(req: NextRequest) {
  const url = req.nextUrl;
  const hostname = req.headers.get('host') || '';

  // Skip static assets, internal paths, and API routes
  if (
    url.pathname.startsWith('/_next') ||
    url.pathname.startsWith('/api') ||
    url.pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  let currentDomain = '';
  const hostNameWithoutPort = hostname.split(':')[0];

  // Detect environment (development localhost vs production platform domain)
  if (hostname.includes('localhost:3000')) {
    const parts = hostname.split('.');
    // If hostname has a subdomain part e.g. shop.localhost:3000
    if (parts.length > 1 && parts[parts.length - 1] !== parts[0]) {
      currentDomain = parts[0];
    } else {
      currentDomain = 'platform';
    }
  } else {
    // Production Mapping
    const platformDomain = process.env.NEXT_PUBLIC_PLATFORM_DOMAIN || 'myplatform.com';

    if (hostNameWithoutPort === platformDomain || hostNameWithoutPort === `www.${platformDomain}`) {
      currentDomain = 'platform';
    } else if (hostNameWithoutPort.endsWith(`.${platformDomain}`)) {
      currentDomain = hostNameWithoutPort.replace(`.${platformDomain}`, '').replace('www.', '');
    } else {
      // Custom Domain e.g. sunsetbakery.com
      currentDomain = hostNameWithoutPort;
    }
  }

  // Root platform landing page
  if (currentDomain === 'platform' && url.pathname === '/') {
    return NextResponse.next();
  }
 
  // Authentication check: Access token parsed from HTTP-only cookie
  const hasToken = req.cookies.has('accessToken');
  const isAuthPage = [
    '/login',
    '/register',
    '/forget-password',
    '/reset-password',
    '/portal/login',
  ].includes(url.pathname);

  const isProtectedPage =
    url.pathname.startsWith('/dashboard') ||
    url.pathname.startsWith('/admin-panel');

  if (!hasToken && isProtectedPage) {
    // Redirect unauthenticated request to tenant login
    const loginUrl = new URL('/login', req.url);
    return NextResponse.redirect(loginUrl);
  }

  if (hasToken && isAuthPage) {
    // Redirect authenticated users trying to access auth pages to dashboard
    const dashboardUrl = new URL('/dashboard', req.url);
    return NextResponse.redirect(dashboardUrl);
  }

  // Dynamically rewrite path internally to App Router folder /[domain]/path
  return NextResponse.rewrite(
    new URL(`/${currentDomain}${url.pathname}${url.search}`, req.url)
  );
}

// Limit the middleware to trigger only on pages
export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
};
