// The Worker side of the first-party analytics (shared/config/analytics.ts), as the Umami Proxy Playbook sets it out.
// Only these paths are forwarded; anything else under /_e/ is a 404, so the Umami admin API is never exposed.
//   /_e/p.js                                GET, HEAD   /script.js
//   /_e/r.js                                GET, HEAD   /recorder.js
//   /_e/api/send                            POST        /api/send
//   /_e/api/record                          POST        /api/record
//   /_e/api/websites/<website id>/recorder  GET         the same path
// The visitor's IP goes along as x-visitor-ip. The Umami server must have CLIENT_IP_HEADER=x-visitor-ip and
// SKIP_LOCATION_HEADERS=1, or every visitor shows up with this Worker's IP and location.
// Server only: the Umami server's address is read here so it never reaches browser code.

import { ANALYTICS_PATH, umamiWebsiteId } from '~/shared/config/analytics'

const UMAMI_SRC = (import.meta.env.VITE_UMAMI_SRC as string | undefined)?.trim()
const UMAMI_ORIGIN = UMAMI_SRC ? new URL(UMAMI_SRC).origin : 'https://umami.lok1.dev'
const FORWARDED_HEADERS = ['content-type', 'user-agent', 'accept-language', 'x-umami-website-id', 'x-umami-hostname', 'x-umami-cache']

type Route = { upstream: string; methods: readonly string[]; script?: boolean }

function route(path: string): Route | undefined {
  switch (path) {
    case '/p.js':
      return { upstream: '/script.js', methods: ['GET', 'HEAD'], script: true }
    case '/r.js':
      return { upstream: '/recorder.js', methods: ['GET', 'HEAD'], script: true }
    case '/api/send':
    case '/api/record':
      return { upstream: path, methods: ['POST'] }
  }
  if (umamiWebsiteId && path === `/api/websites/${umamiWebsiteId}/recorder`) return { upstream: path, methods: ['GET'] }
}

function clientIp(h: Headers) {
  return h.get('cf-connecting-ip') ?? h.get('x-real-ip') ?? h.get('x-forwarded-for')?.split(',')[0]?.trim() ?? undefined
}

/** Returns a Response for /_e/* requests, or undefined so the app handles the rest. */
export async function proxyAnalytics(request: Request): Promise<Response | undefined> {
  const url = new URL(request.url)
  if (url.pathname !== ANALYTICS_PATH && !url.pathname.startsWith(`${ANALYTICS_PATH}/`)) return undefined

  const target = umamiWebsiteId ? route(url.pathname.slice(ANALYTICS_PATH.length)) : undefined
  if (!target) return new Response('Not found', { status: 404 })
  if (!target.methods.includes(request.method)) {
    return new Response('Method not allowed', { status: 405, headers: { Allow: target.methods.join(', ') } })
  }

  const headers = new Headers()
  for (const name of FORWARDED_HEADERS) {
    const value = request.headers.get(name)
    if (value) headers.set(name, value)
  }
  const ip = clientIp(request.headers)
  if (ip) {
    headers.set('x-visitor-ip', ip)
    headers.set('x-forwarded-for', ip)
  }

  let upstream: Response
  try {
    upstream = await fetch(`${UMAMI_ORIGIN}${target.upstream}${url.search}`, {
      method: request.method,
      headers,
      body: request.method === 'POST' ? await request.arrayBuffer() : undefined,
      redirect: 'manual',
    })
  } catch {
    return new Response(null, { status: 502 })
  }

  // fresh headers: fetch has already decoded the body, so upstream content-encoding and content-length would be wrong
  const out = new Headers()
  const type = upstream.headers.get('content-type')
  if (type) out.set('content-type', type)
  out.set('cache-control', target.script && upstream.ok ? 'public, max-age=3600, stale-while-revalidate=86400' : 'no-store')
  out.set('x-robots-tag', 'noindex')
  return new Response(request.method === 'HEAD' ? null : upstream.body, { status: upstream.status, headers: out })
}
