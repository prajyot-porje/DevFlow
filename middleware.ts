import { clerkMiddleware } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

export default clerkMiddleware(async (auth, req) => {
  const { userId } = await auth();
  const { pathname } = req.nextUrl;

  // If the user is authenticated and trying to access landing page, sign-in, or sign-up, redirect to /chat
  if (userId && (pathname === '/' || pathname === '/sign-in' || pathname === '/sign-up')) {
    return NextResponse.redirect(new URL('/chat', req.nextUrl.origin));
  }

  if (pathname === '/sign-in' || pathname === '/sign-up' || pathname ==='/') {
    return NextResponse.next();
  }
  if (pathname.startsWith('/chat') && !userId) {
    const signInUrl = new URL('/sign-in', req.nextUrl.origin);
    // Preserve the requested path so Clerk redirects back to it after sign-in
    // Set both Clerk's common params to be safe: `returnBackUrl` and `redirect_url`
    signInUrl.searchParams.set('returnBackUrl', pathname);
    signInUrl.searchParams.set('redirect_url', pathname);
    return NextResponse.redirect(signInUrl);
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    '/((?!_next|sign-in|sign-up|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};