import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import * as ru from './texts/ru'
import * as uk from './texts/uk'
import * as en from './texts/en'

// Russian is the source: the other languages must have exactly the same keys.
export type Texts = Pick<typeof ru, 'ui' | 'guides' | 'games' | 'quiz'>
export type Language = 'en' | 'uk' | 'ru'
export type GuideId = keyof Texts['guides']
export type GameId = keyof Texts['games']

const texts: Record<Language, Texts> = { en, uk, ru }
const STORAGE_KEY = 'react-visual-lab-language'

function firstLanguage(): Language {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved && saved in texts) return saved as Language
  const browser = navigator.language.slice(0, 2)
  return browser in texts ? (browser as Language) : 'en'
}

type Translate = (key: keyof Texts['ui'], values?: Record<string, string | number>) => string
type I18nContextValue = { language: Language; setLanguage: (language: Language) => void; t: Translate; texts: Texts }
const I18nContext = createContext<I18nContextValue | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState(firstLanguage)
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, language)
    document.documentElement.lang = language
  }, [language])
  const t = useCallback<Translate>((key, values = {}) =>
    texts[language].ui[key].replace(/\{(\w+)\}/g, (_, name: string) => String(values[name] ?? '')), [language])
  const value = useMemo(() => ({ language, setLanguage, t, texts: texts[language] }), [language, t])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const context = useContext(I18nContext)
  if (!context) throw new Error('useI18n must be used within I18nProvider')
  return context
}
