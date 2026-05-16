import { NextResponse } from 'next/server'

// Permissive CORS for local development. Allows any chrome-extension origin
// plus localhost. Tighten in production.
export function withCors(res: NextResponse, origin?: string | null): NextResponse {
  const allowed =
    origin &&
    (origin.startsWith('chrome-extension://') ||
      origin.startsWith('http://localhost') ||
      origin.startsWith('http://127.0.0.1'))
      ? origin
      : '*'
  res.headers.set('Access-Control-Allow-Origin', allowed)
  res.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  res.headers.set(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization, X-Oraion-Client'
  )
  res.headers.set('Access-Control-Max-Age', '86400')
  return res
}

export function corsPreflight(origin?: string | null): NextResponse {
  return withCors(new NextResponse(null, { status: 204 }), origin)
}
