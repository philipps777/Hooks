import {
  createContext,
  memo,
  startTransition,
  useActionState,
  useCallback,
  useContext,
  useDeferredValue,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useOptimistic,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { I18nProvider, useI18n } from './i18n'

type Tab = 'hooks' | 'patterns' | 'widgets'

function GuideDisclosure({ title }: { title: string }) {
  const [open, setOpen] = useState(false)
  const { language, t, guide } = useI18n()
  const content = guide(title)
  if (!content) return null
  const localized = (field: 'purpose' | 'effect' | 'usage') => content[field][language]
  return (
    <section className={`guide-disclosure ${open ? 'open' : ''}`}>
      <button
        type="button"
        className="guide-toggle"
        aria-expanded={open}
        onClick={() => setOpen(value => !value)}
      >
        <span className="guide-check" aria-hidden="true">{open ? '✓' : '+'}</span>
        {open ? t('hideExplanation') : t('showExplanation')}
      </button>
      {open && (
        <div className="guide-panel">
          <h4>{t('explanation')}</h4>
          <dl>
            <dt>{t('purpose')}</dt><dd>{localized('purpose')}</dd>
            <dt>{t('effect')}</dt><dd>{localized('effect')}</dd>
            <dt>{t('usage')}</dt><dd>{localized('usage')}</dd>
          </dl>
          <h4>{t('codeExample')}</h4>
          <pre><code>{content.code}</code></pre>
        </div>
      )}
    </section>
  )
}

function RenderFlash({ title, children, eyebrow }: { title: string; children: ReactNode; eyebrow?: string }) {
  const { t } = useI18n()
  const renders = useRef(0)
  renders.current += 1
  return (
    <article className="demo-card render-card">
      <div className="card-head">
        <div>
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h3>{title}</h3>
        </div>
        <span className="render-count">{renders.current} {t('renders')}</span>
      </div>
      {children}
      <GuideDisclosure title={title} />
    </article>
  )
}

function useDebounce<T>(value: T, delay: number) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delay)
    return () => window.clearTimeout(id)
  }, [value, delay])
  return debounced
}

function useLocalStorage(key: string, initial: string) {
  const [value, setValue] = useState(() => localStorage.getItem(key) ?? initial)
  useEffect(() => localStorage.setItem(key, value), [key, value])
  return [value, setValue] as const
}

const ThemeContext = createContext({ theme: 'day', toggle: () => {} })

function StateLab() {
  const { t } = useI18n()
  const [items, setItems] = useState([1, 2])
  const mutCount = useRef(0)
  const mutate = () => {
    mutCount.current += 1
    items.push(items.length + 1)
  }
  return (
    <RenderFlash title="useState" eyebrow="state">
      <div className="row">
        <button onClick={mutate}>{t('mutate')}</button>
        <button onClick={() => setItems([...items, items.length + 1])}>{t('newReference')}</button>
      </div>
      <p className="muted">{t('mutationAttempts')}: {mutCount.current}</p>
      <div className="tokens">{items.map((item, i) => <span key={i}>{item}</span>)}</div>
    </RenderFlash>
  )
}

type Traffic = { current: 'red' | 'yellow' | 'green' }
function trafficReducer(state: Traffic, action: 'next') {
  void action
  const next = { red: 'green', green: 'yellow', yellow: 'red' } as const
  return { current: next[state.current] }
}

function ReducerLab() {
  const { t } = useI18n()
  const [state, dispatch] = useReducer(trafficReducer, { current: 'red' })
  return (
    <RenderFlash title="useReducer" eyebrow="state machine">
      <div className="traffic">
        {(['red', 'yellow', 'green'] as const).map(color =>
          <i key={color} className={state.current === color ? `on ${color}` : color} />,
        )}
      </div>
      <button onClick={() => dispatch('next')}>{t('advanceLight')}</button>
    </RenderFlash>
  )
}

function EffectLab() {
  const { t } = useI18n()
  const [effectMoved, setEffectMoved] = useState(false)
  const [layoutMoved, setLayoutMoved] = useState(false)
  useEffect(() => { setEffectMoved(true) }, [])
  useLayoutEffect(() => { setLayoutMoved(true) }, [])
  return (
    <RenderFlash title="useEffect vs useLayoutEffect" eyebrow="effects">
      <div className="race">
        <div className={`race-track ${effectMoved ? 'moved' : ''}`}><span>useEffect</span></div>
        <div className={`race-track ${layoutMoved ? 'moved' : ''}`}><span>useLayoutEffect</span></div>
      </div>
      <p className="muted">{t('effectNote')}</p>
    </RenderFlash>
  )
}

function RefLab() {
  const { t } = useI18n()
  const [seconds, setSeconds] = useState(0)
  const interval = useRef<number | undefined>(undefined)
  const input = useRef<HTMLInputElement>(null)
  const measureRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  useEffect(() => {
    const measure = () => {
      if (measureRef.current) setSize({ width: measureRef.current.offsetWidth, height: measureRef.current.offsetHeight })
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])
  const toggleTimer = () => {
    if (interval.current) { window.clearInterval(interval.current); interval.current = undefined }
    else interval.current = window.setInterval(() => setSeconds(value => value + 1), 1000)
  }
  useEffect(() => () => { if (interval.current) window.clearInterval(interval.current) }, [])
  return (
    <RenderFlash title="useRef" eyebrow="DOM & timers">
      <div className="row"><strong>{seconds}s</strong><button onClick={toggleTimer}>{interval.current ? t('stop') : t('start')}</button></div>
      <input ref={input} placeholder={t('focusPlaceholder')} />
      <button onClick={() => input.current?.focus()}>{t('focusInput')}</button>
      <div ref={measureRef} className="measure">{t('measured')}: {size.width} × {size.height}px</div>
    </RenderFlash>
  )
}

function expensiveCount(limit: number) {
  let count = 0
  for (let n = 2; n < limit; n++) {
    let prime = true
    for (let d = 2; d * d <= n; d++) if (n % d === 0) prime = false
    if (prime) count++
  }
  return count
}

function MemoLab() {
  const { t } = useI18n()
  const [limit, setLimit] = useState(3000)
  const [tick, setTick] = useState(0)
  const start = performance.now()
  const plain = expensiveCount(limit)
  const plainMs = performance.now() - start
  const memoStart = performance.now()
  const memoized = useMemo(() => expensiveCount(limit), [limit])
  const memoMs = performance.now() - memoStart
  return (
    <RenderFlash title="useMemo" eyebrow="performance">
      <label>{t('limit')} <input type="range" min="1000" max="6000" value={limit} onChange={e => setLimit(+e.target.value)} /></label>
      <div className="metrics"><b>{memoized} {t('primes')}</b><span>plain {plainMs.toFixed(2)} ms · memo {memoMs.toFixed(2)} ms · tick {tick}</span></div>
      <button onClick={() => setTick(value => value + 1)}>{t('rerenderParent')}</button>
      <p className="muted">{t('plainResult')}: {plain}</p>
    </RenderFlash>
  )
}

const MemoChild = memo(({ tick }: { tick: number }) => <span className="child-status">Memo child rendered · prop {tick}</span>)

function CallbackLab() {
  const [count, setCount] = useState(0)
  const [unrelated, setUnrelated] = useState(0)
  const stable = useCallback(() => count, [count])
  void stable
  return (
    <RenderFlash title="useCallback" eyebrow="performance">
      <div className="row"><button onClick={() => setCount(v => v + 1)}>Change dependency: {count}</button><button onClick={() => setUnrelated(v => v + 1)}>Unrelated: {unrelated}</button></div>
      <MemoChild tick={count} />
    </RenderFlash>
  )
}

function DeepContextCard() {
  const { theme } = useContext(ThemeContext)
  return <div className="deep-card">{theme === 'day' ? '☀️ Day' : '🌙 Night'} — context reached deeply</div>
}

function ContextLab() {
  const [theme, setTheme] = useState<'day' | 'night'>('day')
  const value = useMemo(() => ({ theme, toggle: () => setTheme(v => v === 'day' ? 'night' : 'day') }), [theme])
  return (
    <ThemeContext.Provider value={value}>
      <RenderFlash title="useContext" eyebrow="context">
        <div className={`context-stage ${theme}`}><DeepContextCard /><button onClick={value.toggle}>Toggle {theme}</button></div>
      </RenderFlash>
    </ThemeContext.Provider>
  )
}

const subscribeWidth = (notify: () => void) => {
  window.addEventListener('resize', notify)
  return () => window.removeEventListener('resize', notify)
}
function ExternalLab() {
  const { t } = useI18n()
  const width = useSyncExternalStore(subscribeWidth, () => window.innerWidth)
  return <RenderFlash title="useSyncExternalStore" eyebrow="external store"><div className="window-width" style={{ width: `${Math.min(width / 20, 100)}%` }} /> <strong>{width}px</strong><p className="muted">{t('resize')}</p></RenderFlash>
}

function TransitionLab() {
  const { t } = useI18n()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<string[]>([])
  const [isPending, start] = useTransition()
  const update = (value: string) => {
    setQuery(value)
    start(() => setResults(Array.from({ length: 2500 }, (_, i) => `Result ${i}: ${value}`).slice(0, 30)))
  }
  return <RenderFlash title="useTransition" eyebrow="React 18"><input value={query} onChange={e => update(e.target.value)} placeholder={t('searchPlaceholder')} />{isPending && <span className="pending">{t('updating')}</span>}<div className="result-list">{results.slice(0, 8).map(x => <div key={x}>{x}</div>)}</div></RenderFlash>
}

function DeferredLab() {
  const { t } = useI18n()
  const [value, setValue] = useState(50)
  const deferred = useDeferredValue(value)
  return <RenderFlash title="useDeferredValue" eyebrow="React 18"><input type="range" min="0" max="100" value={value} onChange={e => setValue(+e.target.value)} /><div className="bars"><div style={{ height: `${value}%` }} /><div style={{ height: `${deferred}%`, opacity: .55 }} /></div><p className="muted">{t('immediate')} {value} · {t('deferred')} {deferred}</p></RenderFlash>
}

function IdLab() {
  const { t } = useI18n()
  const id = useId()
  return <RenderFlash title="useId" eyebrow="accessibility"><label htmlFor={id}>{t('emailAddress')}</label><input id={id} type="email" /><code>{id}</code></RenderFlash>
}

function OptimisticLab() {
  const [likes, setLikes] = useState(12)
  const [optimisticLikes, addOptimistic] = useOptimistic(likes, (state, delta: number) => state + delta)
  const [status, setStatus] = useState('Ready')
  const like = () => {
    startTransition(() => addOptimistic(1))
    setStatus('Saving…')
    window.setTimeout(() => { setLikes(v => v + 1); setStatus('Server confirmed') }, 900)
  }
  return <RenderFlash title="useOptimistic" eyebrow="React 19"><button onClick={like}>♥ {optimisticLikes}</button><p className="muted">{status}</p></RenderFlash>
}

async function submitAction(_previous: string, form: FormData) {
  await new Promise(resolve => window.setTimeout(resolve, 700))
  const email = String(form.get('email') ?? '')
  return email.includes('@') ? `Saved ${email}` : 'Add a valid email'
}

function ActionLab() {
  const { t } = useI18n()
  const [message, action, pending] = useActionState(submitAction, '')
  return <RenderFlash title="useActionState" eyebrow="React 19"><form action={action}><input name="email" defaultValue="hello@example.com" /><button disabled={pending}>{pending ? t('saving') : t('submit')}</button></form><p>{message}</p></RenderFlash>
}

function CustomLab() {
  const { t } = useI18n()
  const [query, setQuery] = useState('')
  const debounce = useDebounce(query, 500)
  const [stored, setStored] = useLocalStorage('react-visual-lab-name', 'Ada')
  return <RenderFlash title="Custom hooks" eyebrow="useDebounce · useLocalStorage"><input value={query} onChange={e => setQuery(e.target.value)} placeholder={t('debouncedPlaceholder')} /><p>{t('outputPause')}: <b>{debounce}</b></p><input value={stored} onChange={e => setStored(e.target.value)} /><p className="muted">{t('savedLocal')}</p></RenderFlash>
}

function HooksView() {
  return <div className="grid">{[
    <StateLab key="state" />, <ReducerLab key="reducer" />, <EffectLab key="effect" />,
    <RefLab key="ref" />, <MemoLab key="memo" />, <CallbackLab key="callback" />,
    <ContextLab key="context" />, <ExternalLab key="external" />, <TransitionLab key="transition" />,
    <DeferredLab key="deferred" />, <IdLab key="id" />, <OptimisticLab key="optimistic" />,
    <ActionLab key="action" />, <CustomLab key="custom" />,
  ]}</div>
}

function PatternsView() {
  const { t } = useI18n()
  const [portalOpen, setPortalOpen] = useState(false)
  const [controlled, setControlled] = useState('')
  const [uncontrolled, setUncontrolled] = useState('')
  const uncontrolledRef = useRef<HTMLInputElement>(null)
  return (
    <div className="grid">
      <RenderFlash title="Props drilling vs children" eyebrow="architecture">
        <div className="nested"><b>App</b><div className="nested"><b>Middle</b><div className="nested"><b>Leaf</b><div className="nested"><span>prop: “theme”</span></div></div></div></div>
        <p className="muted">Composition lets this prop become <code>{'<Section><Leaf /></Section>'}</code>.</p>
      </RenderFlash>
      <RenderFlash title="Controlled vs uncontrolled" eyebrow="inputs">
        <label>{t('controlled')} <input value={controlled} onChange={e => setControlled(e.target.value)} /></label><output>{controlled || t('empty')}</output>
        <label>{t('uncontrolled')} <input ref={uncontrolledRef} /></label><button onClick={() => setUncontrolled(uncontrolledRef.current?.value ?? '')}>{t('readRef')}</button><output>{uncontrolled || t('notRead')}</output>
      </RenderFlash>
      <RenderFlash title="Portals" eyebrow="DOM"><div className="portal-host"><button onClick={() => setPortalOpen(true)}>{t('openOverflow')}</button></div>
        {portalOpen && createPortal(<div className="portal-backdrop" onClick={() => setPortalOpen(false)}><div className="modal" onClick={e => e.stopPropagation()}><h3>{t('portalModal')}</h3><p>{t('portalText')}</p><button onClick={() => setPortalOpen(false)}>{t('close')}</button></div></div>, document.body)}
      </RenderFlash>
    </div>
  )
}

const suits = ['♠', '♥', '♦', '♣']
const ranks = ['6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A']
type Card = { suit: string; rank: string; id: string }

function DeckView() {
  const { t } = useI18n()
  const cards = useMemo<Card[]>(() => [
    ...suits.flatMap(suit => ranks.map(rank => ({ suit, rank, id: `${suit}${rank}` }))),
    { suit: '★', rank: 'Joker', id: 'joker1' }, { suit: '★', rank: 'Joker', id: 'joker2' },
  ], [])
  const [deck, setDeck] = useState(cards)
  const [trump, setTrump] = useState('♠')
  const shuffle = () => setDeck(current => {
    const copy = [...current]
    for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]] }
    return copy
  })
  const sortDeck = () => setDeck(current => [...current].sort((a, b) => {
    const ai = suits.indexOf(a.suit)
    const bi = suits.indexOf(b.suit)
    if (a.suit === '★' || b.suit === '★') return a.suit === '★' ? 1 : -1
    return ai - bi || ranks.indexOf(a.rank) - ranks.indexOf(b.rank)
  }))
  return (
    <section className="deck-section">
      <GuideDisclosure title="Card deck (54 cards)" />
      <div className="deck-controls"><button onClick={shuffle}>{t('shuffle')}</button><button onClick={sortDeck}>{t('sort')}</button><label>{t('trump')} <select value={trump} onChange={e => setTrump(e.target.value)}>{suits.map(s => <option key={s}>{s}</option>)}</select></label></div>
      <p>{t('trump')}: {trump} · 54 {t('cards')}</p>
      <div className="cards">{deck.map((card, i) => <button key={card.id} className={`playing-card ${card.suit === '♥' || card.suit === '♦' ? 'red' : ''} ${card.suit === trump ? 'trump' : ''}`} style={{ animationDelay: `${i * 8}ms` }}><small>{card.rank}</small><strong>{card.suit}</strong></button>)}</div>
    </section>
  )
}

function WidgetsView() {
  const { t } = useI18n()
  const [modal, setModal] = useState(false)
  const [toasts, setToasts] = useState<string[]>([])
  useEffect(() => {
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') setModal(false) }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [])
  useEffect(() => {
    document.body.style.overflow = modal ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [modal])
  const toast = () => setToasts(v => [...v, `${t('notification')} ${v.length + 1}`])
  return (
    <div>
      <GuideDisclosure title="Modals and toasts" />
      <div className="widget-actions"><button onClick={() => setModal(true)}>{t('openModal')}</button><button onClick={toast}>{t('pushToast')}</button></div>
      {modal && <div className="portal-backdrop"><div className="modal"><h3>{t('widgetModal')}</h3><p>{t('modalText')}</p><button onClick={() => setModal(false)}>{t('close')}</button></div></div>}
      <div className="toasts">{toasts.map((text, i) => <button key={text} onClick={() => setToasts(v => v.filter((_, index) => index !== i))}>{text} ×</button>)}</div>
      <DeckView />
    </div>
  )
}

function AppContent() {
  const [tab, setTab] = useState<Tab>('hooks')
  const [siteTheme, setSiteTheme] = useState<'dark' | 'light'>('dark')
  const { language, setLanguage, t } = useI18n()
  return (
    <div className={`app ${siteTheme}`}>
      <header className="topbar">
        <div className="brand"><span>R</span><div><b>React Visual Lab</b><small>{t('brandSubtitle')}</small></div></div>
        <div className="header-actions">
          <select className="language-select" aria-label="Language" value={language} onChange={e => setLanguage(e.target.value as 'en' | 'uk' | 'ru')}>
            <option value="en">English</option>
            <option value="uk">Українська</option>
            <option value="ru">Русский</option>
          </select>
          <button className="theme-toggle" onClick={() => setSiteTheme(v => v === 'dark' ? 'light' : 'dark')}>{siteTheme === 'dark' ? '☀' : '◐'}</button>
        </div>
      </header>
      <nav className="tabs">{(['hooks', 'patterns', 'widgets'] as Tab[]).map(item => <button key={item} className={tab === item ? 'active' : ''} onClick={() => setTab(item)}>{item === 'hooks' ? t('tabHooks') : item === 'patterns' ? t('tabPatterns') : t('tabWidgets')}</button>)}</nav>
      <main>
        <div className="page-heading"><span>{t('playground')}</span><h1>{tab === 'hooks' ? t('hooksTitle') : tab === 'patterns' ? t('patternsTitle') : t('widgetsTitle')}</h1><p>{tab === 'hooks' ? t('hooksIntro') : tab === 'patterns' ? t('patternsIntro') : t('widgetsIntro')}</p></div>
        {tab === 'hooks' && <HooksView />}
        {tab === 'patterns' && <PatternsView />}
        {tab === 'widgets' && <WidgetsView />}
      </main>
    </div>
  )
}

export default function App() {
  return <I18nProvider><AppContent /></I18nProvider>
}
