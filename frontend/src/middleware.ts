import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // This middleware runs on every request. 
  // It's currently a pass-through, but you can add authentication checks (e.g. Supabase auth guards) here later.
  return NextResponse.next();
}

// Next.js requires the middleware to match specific paths to optimize performance.
// We ignore static files, images, and next.js internals.
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|images|icons).*)',
  ],
};
