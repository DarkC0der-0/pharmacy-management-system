"use client"

import { useLanguage } from '@/context/language-context'

export function useTranslation() {
  const { language, t } = useLanguage()
  
  return { t, locale: language }
}
