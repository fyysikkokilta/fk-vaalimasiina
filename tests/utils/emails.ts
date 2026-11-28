import type { APIRequestContext } from '@playwright/test'

import { z } from 'zod'

const capturedEmailSchema = z.object({
  to: z.string(),
  subject: z.string(),
  electionTitle: z.string(),
  votingLinkFi: z.string(),
  votingLinkEn: z.string()
})

export type CapturedEmail = z.infer<typeof capturedEmailSchema>

export const getTestEmails = async (request: APIRequestContext): Promise<Array<CapturedEmail>> => {
  const response = await request.get('/api/test/emails')
  return z.array(capturedEmailSchema).parse(await response.json())
}

export const clearTestEmails = async (request: APIRequestContext) => {
  await request.delete('/api/test/emails')
}

export const setSmtpFailure = async (request: APIRequestContext, fail: boolean) => {
  await request.post('/api/test/smtp-failure', { data: { fail } })
}
