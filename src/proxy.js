import { getToken } from 'next-auth/jwt'
import { NextResponse } from 'next/server'

const privateRoutes = ["/private", "/secret", "/admin", "/dashboard"]
const adminRoutes = ["/admin", "/dashboard"]

export async function proxy(req) {

    const token = await getToken({ req, secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET });
    console.log("Token", token);

    const isAuthenticated = Boolean(token);

    const isUser = token?.role === "user";
    const isPrivate = privateRoutes.some(route => req.nextUrl.pathname.startsWith(route));
    const isAdmin = token?.role === "admin";


    console.log({isAuthenticated});
    console.log({isPrivate});
    console.log({isUser});
    console.log({isAdmin});


    // Logic for private route only
    if(!isAuthenticated && isPrivate) {
        const loginUrl = new URL('/api/auth/signin', req.url);
        loginUrl.searchParams.set('callbackUrl', req.nextUrl.href);
        return NextResponse.redirect(loginUrl);

        // return NextResponse.redirect(new URL('/api/auth/signin', req.url))
    }

    // Login for admin route only
    if(isAuthenticated && !isAdmin && adminRoutes){
        // return NextResponse.redirect(new URL('/forbidden', req.url))
        return NextResponse.rewrite(new URL('/forbidden', req.url))
    }


    //   return NextResponse.redirect(new URL('/home', req.url))


    return NextResponse.next()
}

export const config = {
  matcher: ["/private/:path*", "/secret/:path*", "/admin/:path*", "/dashboard/:path*"],
}