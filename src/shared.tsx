import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useI18n, type GuideId } from './i18n'
import { code } from './texts/code'

export function useLocalStorage(key: string, initial: string) {
  const [value, setValue] = useState(() => localStorage.getItem(key) ?? initial)
  useEffect(() => localStorage.setItem(key, value), [key, value])
  return [value, setValue] as const
}

export function useDebounce<T>(value: T, delay: number) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delay)
    return () => window.clearTimeout(id)
  }, [value, delay])
  return debounced
}

/**
 * Counts how many times `token` became a new reference on screen.
 * Call it in a child of the component being watched: counting re-renders the caller.
 */
export function useChangeCount(token: unknown) {
  const [count, setCount] = useState(0)
  const last = useRef<unknown>(undefined)
  useEffect(() => {
    if (last.current === token) return
    last.current = token
    setCount(value => value + 1)
  }, [token])
  return count
}

export function ChangeCount({ token }: { token: unknown }) {
  return <b>{useChangeCount(token)}</b>
}

/* ---------- "I get it" stars ---------- */

type Progress = { learned: string[]; toggle: (id: string) => void }
const ProgressContext = createContext<Progress>({ learned: [], toggle: () => {} })

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useLocalStorage('react-visual-lab-learned', '')
  const value = useMemo(() => {
    const learned = saved.split(',').filter(id => id in code)
    const toggle = (id: string) =>
      setSaved((learned.includes(id) ? learned.filter(item => item !== id) : [...learned, id]).join(','))
    return { learned, toggle }
  }, [saved, setSaved])
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

export function ProgressBar() {
  const { t } = useI18n()
  const { learned } = useContext(ProgressContext)
  const total = Object.keys(code).length
  return (
    <div className="progress">
      <span>⭐ {t('progress')}: {learned.length} / {total}</span>
      <div className="progress-line"><i style={{ width: `${learned.length / total * 100}%` }} /></div>
    </div>
  )
}

/* ---------- Pop-up messages ---------- */

const ToastContext = createContext<(text: string) => void>(() => {})
export const useToast = () => useContext(ToastContext)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<{ id: number; text: string }[]>([])
  const nextId = useRef(0)
  const push = useCallback((text: string) => {
    const id = nextId.current++
    setToasts(list => [...list, { id, text }])
    window.setTimeout(() => setToasts(list => list.filter(toast => toast.id !== id)), 4000)
  }, [])
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="toasts" role="status">{toasts.map(toast => <div key={toast.id}>{toast.text}</div>)}</div>
    </ToastContext.Provider>
  )
}

export function Modal({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const close = useRef(onClose)
  useEffect(() => { close.current = onClose })
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') close.current() }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    box.current?.focus()
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      opener?.focus()
    }
  }, [])
  return createPortal(
    <div className="backdrop" onClick={onClose}>
      <div ref={box} className="modal" role="dialog" aria-modal="true" tabIndex={-1} onClick={event => event.stopPropagation()}>{children}</div>
    </div>,
    document.body,
  )
}

/* ---------- Lesson card ---------- */

export type Level = 'easy' | 'medium' | 'hard'

function RenderBadge({ token }: { token: unknown }) {
  const { t } = useI18n()
  const count = useChangeCount(token)
  const badge = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (count < 2) return
    badge.current?.closest('.card')?.animate(
      [{ boxShadow: '0 0 0 3px var(--accent)' }, { boxShadow: '0 0 0 3px transparent' }], 500)
  }, [count])
  return <span ref={badge} className="badge" title={t('redrawsHint')}>🎨 {t('redraws')}: {count}</span>
}

export function Card({ id, title, emoji, level, children }: { id: GuideId; title: string; emoji: string; level: Level; children: ReactNode }) {
  const { t, texts } = useI18n()
  const { learned, toggle } = useContext(ProgressContext)
  const [open, setOpen] = useState(false)
  const guide = texts.guides[id]
  const known = learned.includes(id)
  return (
    <article className={`card ${known ? 'known' : ''}`}>
      <header className="card-head">
        <span className="card-emoji" aria-hidden="true">{emoji}</span>
        <div>
          <h3>{guide.nick}</h3>
          <code>{title}</code>
        </div>
        <div className="card-tags">
          <span className={`level ${level}`}>{t(level)}</span>
          <RenderBadge token={children} />
        </div>
      </header>
      <p className="simple">{guide.simple}</p>
      <p className="try"><b>👉 {t('tryIt')}.</b> {guide.try}</p>
      <div className="stage">{children}</div>
      <div className="card-foot">
        <button className="link" aria-expanded={open} onClick={() => setOpen(value => !value)}>{open ? '▾' : '▸'} {open ? t('less') : t('more')}</button>
        <button className={`got-it ${known ? 'on' : ''}`} aria-pressed={known} onClick={() => toggle(id)}>{known ? `⭐ ${t('gotItDone')}` : `☆ ${t('gotIt')}`}</button>
      </div>
      {open && (
        <div className="guide">
          <h4>💡 {t('why')}</h4><p>{guide.why}</p>
          <h4>🏙️ {t('life')}</h4><p>{guide.life}</p>
          <h4>⚠️ {t('care')}</h4><p>{guide.care}</p>
          <h4>⌨️ {t('codeTitle')}</h4><pre><code>{code[id]}</code></pre>
          <p><b>🔊 {t('read')}:</b> {guide.read}</p>
        </div>
      )}
    </article>
  )
}
