import { jwtVerify } from 'jose'
import { z } from 'zod'

import { env } from '~/env'

export const JWT_COOKIE = 'admin-token'

const adminUserSchema = z.object({ email: z.string(), name: z.string() })

export default async function isAuthorized(jwt: string | undefined) {
  if (!jwt || typeof jwt !== 'string' || jwt.trim().length === 0) {
    return false
  }

  try {
    const secret = new TextEncoder().encode(env.AUTH_SECRET)

    const { payload } = await jwtVerify(jwt, secret, {
      algorithms: ['HS256'],
      issuer: 'fk-vaalimasiina'
    })

    if (!payload || typeof payload !== 'object' || !('user' in payload)) {
      return false
    }

    const parsedUser = adminUserSchema.safeParse(payload.user)
    if (!parsedUser.success) {
      return false
    }
    const adminPayload = parsedUser.data

    // Allow test email in test and development environments for testing
    if (
      (env.NODE_ENV === 'test' || env.NODE_ENV === 'development') &&
      adminPayload.email === 'test@email.com'
    ) {
      return true
    }

    // Check if email is in the admin emails list
    return env.ADMIN_EMAILS.includes(adminPayload.email)
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('JWT verification failed:', error)
    }

    return false
  }
}
