import { NextRequest, NextResponse } from 'next/server'
import { normalizeDomain, isValidDomain } from '@/lib/utils/validation'

export const dynamic = 'force-dynamic'
import { getAuditFromCache } from '@/lib/data/supabase/client'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const domain = searchParams.get('domain')

    if (!domain) {
      return NextResponse.json({ error: 'Missing domain parameter.' }, { status: 400 })
    }

    const normalized = normalizeDomain(domain)
    if (!normalized || !isValidDomain(normalized)) {
      return NextResponse.json({ error: 'Invalid domain format.' }, { status: 400 })
    }

    const cached = await getAuditFromCache(normalized)
    if (!cached) {
      return NextResponse.json({ error: 'Audit report not found.' }, { status: 404 })
    }

    return NextResponse.json(cached)
  } catch (err) {
    console.error('[API Report] Server error:', err)
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 })
  }
}
