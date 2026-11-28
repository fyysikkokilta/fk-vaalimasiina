/**
 * OAuth provider configuration and types
 *
 * ⚠️ SECURITY NOTE:
 * - OAuthProviderConfig contains clientSecret - NEVER expose to client-side
 * - Use PublicOAuthProvider type for client-safe data
 * - Always use getPublicOAuthProviders() for client-facing code
 */

import { z } from 'zod'

export type OAuthProvider = 'google' | 'github' | 'microsoft' | 'custom'

/**
 * Full OAuth provider configuration including secrets
 *
 * ⚠️ CONTAINS SECRETS - Server-side only!
 */
export interface OAuthProviderConfig {
  id: string
  name: string
  displayName: string
  authorizationUrl: string
  tokenUrl: string
  userInfoUrl: string
  scopes: Array<string>
  clientId: string
  clientSecret: string // ⚠️ SECRET - Never expose to client
  userInfoPath?: string // JSON path to extract email and name from user info response
}

/**
 * Well-known OAuth provider configurations
 */
export const WELL_KNOWN_PROVIDERS: Record<
  OAuthProvider,
  Omit<OAuthProviderConfig, 'clientId' | 'clientSecret' | 'id'>
> = {
  google: {
    name: 'Google',
    displayName: 'Google',
    authorizationUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    userInfoUrl: 'https://www.googleapis.com/oauth2/v2/userinfo',
    scopes: ['openid', 'email', 'profile'],
    userInfoPath: undefined // Uses email and name directly
  },
  github: {
    name: 'GitHub',
    displayName: 'GitHub',
    authorizationUrl: 'https://github.com/login/oauth/authorize',
    tokenUrl: 'https://github.com/login/oauth/access_token',
    userInfoUrl: 'https://api.github.com/user',
    scopes: ['user:email'],
    userInfoPath: undefined // Uses email and name directly, but email might be in separate endpoint
  },
  microsoft: {
    name: 'Microsoft',
    displayName: 'Microsoft',
    authorizationUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
    tokenUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
    userInfoUrl: 'https://graph.microsoft.com/v1.0/me',
    scopes: ['openid', 'email', 'profile'],
    userInfoPath: undefined // Uses mail and displayName
  },
  custom: {
    name: 'Custom',
    displayName: 'Custom',
    authorizationUrl: '', // Must be provided via env
    tokenUrl: '', // Must be provided via env
    userInfoUrl: '', // Must be provided via env
    scopes: ['openid', 'email', 'profile'],
    userInfoPath: undefined
  }
}

// Provider responses are untrusted: a field that is missing or not a string is treated as absent
const optionalString = z
  .unknown()
  .transform((value) => (typeof value === 'string' ? value : undefined))

const userInfoSchema = z.object({
  email: optionalString,
  name: optionalString,
  mail: optionalString,
  userPrincipalName: optionalString,
  displayName: optionalString
})

const githubEmailsSchema = z.array(
  z.object({ email: z.string(), primary: z.boolean(), verified: z.boolean() })
)

async function fetchGithubPrimaryEmail(accessToken: string): Promise<string | undefined> {
  const emailsResponse = await fetch('https://api.github.com/user/emails', {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json'
    }
  })

  if (!emailsResponse.ok) {
    return undefined
  }

  const emails = githubEmailsSchema.parse(await emailsResponse.json())
  // Only trust addresses GitHub has verified; anyone can add an unverified one
  const primaryEmail = emails.find((e) => e.primary && e.verified) ?? emails.find((e) => e.verified)
  return primaryEmail?.email
}

/**
 * Extract user email and name from OAuth provider response
 */
export async function extractUserInfo(
  provider: OAuthProviderConfig,
  accessToken: string
): Promise<{ email: string; name: string }> {
  const userResponse = await fetch(provider.userInfoUrl, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json'
    }
  })

  if (!userResponse.ok) {
    throw new Error(`Failed to fetch user info: ${userResponse.statusText}`)
  }

  const userData = userInfoSchema.parse(await userResponse.json())

  // Handle GitHub special case - email might be null, need to fetch from emails endpoint
  const email =
    userData.email || (provider.id === 'github' ? await fetchGithubPrimaryEmail(accessToken) : '')

  // Handle Microsoft special case - uses 'mail' instead of 'email'
  if (provider.id === 'microsoft') {
    return {
      email: userData.mail || userData.userPrincipalName || email || '',
      name: userData.displayName || userData.name || ''
    }
  }

  return {
    email: email || '',
    name: userData.name || userData.displayName || ''
  }
}
