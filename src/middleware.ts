import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { db } from '@/lib/db'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Se não for rota de admin, continua normalmente
  if (!pathname.startsWith('/admin')) {
    return NextResponse.next()
  }

  // Rota de login é pública
  if (pathname === '/admin/login') {
    return NextResponse.next()
  }

  try {
    const sessionId = request.cookies.get('admin-session')?.value

    if (!sessionId) {
      return NextResponse.redirect(new URL('/admin/login', request.url))
    }

    const admin = await db.admin.findUnique({
      where: { id: sessionId }
    })

    if (!admin) {
      const response = NextResponse.redirect(new URL('/admin/login', request.url))
      response.cookies.delete('admin-session')
      return response
    }

    return NextResponse.next()
  } catch (error) {
    console.error('Middleware error:', error)
    return NextResponse.redirect(new URL('/admin/login', request.url))
  }
}

export const config = {
  matcher: '/admin/:path*'
}