import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  // Inspect request route for future authentication guards or header rewrites
  const { pathname } = request.nextUrl;
  if (pathname.startsWith('/api/')) {
    return NextResponse.next();
  }
  return NextResponse.next();
}

// Next.js requires the proxy to match specific paths to optimize performance.
// We ignore static files, images, and next.js internals.
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|images|icons).*)',
  ],
};
