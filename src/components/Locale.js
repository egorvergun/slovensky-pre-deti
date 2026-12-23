'use client';

import { createContext, useContext, useMemo } from 'react';
import { translator } from '@/lib/i18n';

const LocaleContext = createContext('sk');
export const LocaleProvider = ({ locale, children }) => (
  <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>
);
export const useLocale = () => useContext(LocaleContext);
export function useT() {
  const locale = useLocale();
  return useMemo(() => translator(locale), [locale]);
}
