import { locale as rootLocale } from 'next/root-params'
import type { Messages } from 'next-intl'
import { hasLocale } from 'next-intl'
import { getRequestConfig } from 'next-intl/server'

import en from './en'
import fi from './fi'
import { routing } from './routing'

export default getRequestConfig(async ({ locale }) => {
  // If locale is not provided, use the locale from the root params
  // Server actions don't have access to root params, so we need to use the passed locale instead
  if (!locale) {
    const paramValue = await rootLocale()
    locale = hasLocale(routing.locales, paramValue) ? paramValue : routing.defaultLocale
  }

  const messages = locale === 'fi' ? fi : en
  return {
    locale,
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- fi has the same keys as en; only the literal texts differ
    messages: messages as Messages
  }
})
