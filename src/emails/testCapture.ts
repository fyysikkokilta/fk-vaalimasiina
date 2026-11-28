export interface CapturedEmail {
  to: string
  subject: string
  electionTitle: string
  votingLinkFi: string
  votingLinkEn: string
}

// globalThis is shared across all module instances within the same Node.js
// process, regardless of how Next.js bundles server actions vs route handlers.
const g = globalThis as typeof globalThis & {
  vaalimasiinaTestMail?: { emails: Array<CapturedEmail>; fail: boolean }
}
const state = (g.vaalimasiinaTestMail ??= { emails: [], fail: false })

export const captureTestEmail = (email: CapturedEmail) => state.emails.push(email)
export const getTestEmails = () => [...state.emails]
export const clearTestEmails = () => {
  state.emails = []
}
export const setTestEmailFailure = (fail: boolean) => {
  state.fail = fail
}
export const getTestEmailFailure = () => state.fail
