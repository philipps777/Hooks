import { useLayoutEffect, useState } from 'react'
import { I18nProvider, useI18n, type Language } from './i18n'
import { ProgressProvider, ToastProvider, useLocalStorage } from './shared'
import { HooksTab } from './HooksTab'
import { PatternsTab } from './PatternsTab'
import { GamesTab } from './GamesTab'

const tabs = [
  { id: 'hooks', name: 'tabHooks', title: 'hooksTitle', intro: 'hooksIntro', View: HooksTab },
  { id: 'patterns', name: 'tabPatterns', title: 'patternsTitle', intro: 'patternsIntro', View: PatternsTab },
  { id: 'games', name: 'tabGames', title: 'gamesTitle', intro: 'gamesIntro', View: GamesTab },
] as const

function AppContent() {
  const { language, setLanguage, t } = useI18n()
  const [tabId, setTabId] = useState<(typeof tabs)[number]['id']>('hooks')
  const [theme, setTheme] = useLocalStorage('react-visual-lab-theme', 'dark')
  // On <html>, so windows drawn through a portal get the colours too.
  useLayoutEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  const tab = tabs.find(item => item.id === tabId)!
  return (
    <div className="app">
      <header className="topbar">
        <div className="brand"><span>R</span><div><b>React Visual Lab</b><small>{t('brandSubtitle')}</small></div></div>
        <div className="header-actions">
          <select aria-label="Language" value={language} onChange={event => setLanguage(event.target.value as Language)}>
            <option value="en">English</option>
            <option value="uk">Українська</option>
            <option value="ru">Русский</option>
          </select>
          <button className="theme-toggle" aria-label="Theme" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? '☀' : '◐'}</button>
        </div>
      </header>
      <nav className="tabs">{tabs.map(item =>
        <button key={item.id} aria-current={item.id === tabId ? 'page' : undefined} onClick={() => setTabId(item.id)}>{t(item.name)}</button>)}</nav>
      <main>
        <div className="page-heading"><h1>{t(tab.title)}</h1><p>{t(tab.intro)}</p></div>
        <tab.View />
      </main>
    </div>
  )
}

export default function App() {
  return <I18nProvider><ProgressProvider><ToastProvider><AppContent /></ToastProvider></ProgressProvider></I18nProvider>
}
