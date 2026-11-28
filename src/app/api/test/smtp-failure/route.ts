import { NextResponse } from 'next/server'
import { z } from 'zod'

import { env } from '~/env'
import { setTestEmailFailure } from '~/emails/testCapture'

const bodySchema = z.object({ fail: z.boolean() })

export async function POST(req: Request) {
  if (env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const parsed = bodySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Missing or invalid "fail" boolean' }, { status: 400 })
  }

  setTestEmailFailure(parsed.data.fail)
  return new NextResponse(null, { status: 204 })
}
