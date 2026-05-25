import { NextRequest, NextResponse } from 'next/server'
import { normalizeDomain, isValidDomain } from '@/lib/utils/validation'
import { getAuditFromCache } from '@/lib/data/supabase/client'
import { generatePdfBuffer } from '@/lib/utils/pdfGenerator'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { domain } = body

    if (!domain) {
      return NextResponse.json({ error: 'Missing domain parameter.' }, { status: 400 })
    }

    const normalized = normalizeDomain(domain)
    if (!normalized || !isValidDomain(normalized)) {
      return NextResponse.json({ error: 'Invalid domain format.' }, { status: 400 })
    }

    const cached = await getAuditFromCache(normalized)
    if (!cached) {
      return NextResponse.json({ error: 'No report found for this domain' }, { status: 404 })
    }

    // Generate PDF buffer using our pdfkit helper
    const pdfBuffer = await generatePdfBuffer(cached)

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="cqi-${normalized}.pdf"`,
      },
    })
  } catch (err) {
    console.error('[API Export PDF] Server error:', err)
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 })
  }
}
