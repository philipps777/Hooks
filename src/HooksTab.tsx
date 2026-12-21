import {
  createContext, memo, startTransition, useActionState, useCallback, useContext, useDeferredValue, useEffect,
  useId, useLayoutEffect, useMemo, useOptimistic, useReducer, useRef, useState, useSyncExternalStore, useTransition,
  type ReactNode,
} from 'react'
import { useI18n } from './i18n'
import { Card, ChangeCount, ProgressBar, useChangeCount, useDebounce, useLocalStorage } from './shared'

const wait = (ms: number) => new Promise(resolve => window.setTimeout(resolve, ms))

/** Keeps the processor busy on purpose, so slow drawing can be felt. */
function workHard(ms: number) {
  const end = performance.now() + ms
  while (performance.now() < end) { /* busy */ }
}

/* ---------- 🧠 Remember ---------- */

// Has its own state, so pressing it does not redraw the basket next door.
function SneakyButton({ onSneak }: { onSneak: () => void }) {
  const { t } = useI18n()
  const [count, setCount] = useState(0)
  return (
    <>
      <button onClick={() => { onSneak(); setCount(value => value + 1) }}>{t('appleSneak')}</button>
      <p className="note">{count ? t('sneakSome', { n: count }) : t('sneakNone')}</p>
    </>
  )
}

function StateLab() {
  const { t } = useI18n()
  const [items, setItems] = useState<string[]>([])
  return (
    <Card id="useState" title="useState" emoji="📦" level="easy">
      <div className="basket">🧺 {items.map((item, index) => <span key={index}>{item}</span>)}</div>
      <div className="row">
        <button className="main" onClick={() => setItems([...items, '🍎'])}>{t('appleFair')}</button>
        {/* This is the mistake the card is about: the array changes, React is not told. */}
        <SneakyButton onSneak={() => { items.push('🍏') }} />
      </div>
    </Card>
  )
}

const FIELD = { width: 5, height: 3, star: '4,0', walls: ['1,1', '1,2', '3,0', '3,1'] }
type Order = 'up' | 'down' | 'left' | 'right' | 'restart'
type RobotState = { x: number; y: number; order: Order | null; bumped: boolean }
const robotStart: RobotState = { x: 0, y: 2, order: null, bumped: false }
const steps = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] } as const

function robotReducer(state: RobotState, order: Order): RobotState {
  if (order === 'restart') return robotStart
  const x = state.x + steps[order][0]
  const y = state.y + steps[order][1]
  const outside = x < 0 || y < 0 || x >= FIELD.width || y >= FIELD.height
  if (outside || FIELD.walls.includes(`${x},${y}`)) return { ...state, order, bumped: true }
  return { x, y, order, bumped: false }
}

function ReducerLab() {
  const { t } = useI18n()
  const [robot, dispatch] = useReducer(robotReducer, robotStart)
  const place = `${robot.x},${robot.y}`
  const won = place === FIELD.star
  return (
    <Card id="useReducer" title="useReducer" emoji="🤖" level="medium">
      <div className="split">
        <div className="field">
          {Array.from({ length: FIELD.width * FIELD.height }, (_, index) => {
            const cell = `${index % FIELD.width},${Math.floor(index / FIELD.width)}`
            return <span key={cell}>{cell === place ? '🤖' : cell === FIELD.star ? '⭐' : FIELD.walls.includes(cell) ? '🧱' : ''}</span>
          })}
        </div>
        <div className="arrows">
          {([['up', '⬆️'], ['left', '⬅️'], ['down', '⬇️'], ['right', '➡️']] as const).map(([order, icon]) =>
            <button key={order} className={order} aria-label={t(order)} disabled={won} onClick={() => dispatch(order)}>{icon}</button>)}
        </div>
      </div>
      <p className="note">{t('lastOrder')}: {robot.order ? <code>dispatch('{robot.order}')</code> : t('noOrder')}</p>
      <p className="result" role="status">{won ? t('robotWin') : robot.bumped ? t('robotWall') : ''}</p>
      <button onClick={() => dispatch('restart')}>{t('restart')}</button>
    </Card>
  )
}

function RefLab() {
  const { t } = useI18n()
  const pocket = useRef(0)
  const input = useRef<HTMLInputElement>(null)
  const [shown, setShown] = useState(0)
  return (
    <Card id="useRef" title="useRef" emoji="🤫" level="medium">
      <p className="big-line">{t('candyShown', { n: shown })}</p>
      <div className="row">
        <button className="main" onClick={event => {
          pocket.current += 1
          event.currentTarget.animate([{ transform: 'none' }, { transform: 'translateY(5px) scale(.94)' }, { transform: 'none' }], 220)
        }}>{t('candyPut')}</button>
        <button onClick={() => setShown(pocket.current)}>{t('candyShow')}</button>
      </div>
      <div className="row">
        <button onClick={() => input.current?.focus()}>{t('flashlight')}</button>
        <input ref={input} aria-label={t('flashlightField')} placeholder={t('flashlightField')} />
      </div>
    </Card>
  )
}

/* ---------- 🌍 Talk to the world ---------- */

type Station = 'cats' | 'dogs'
type LogLine = { id: number; on: boolean; station: Station }

function EffectLab() {
  const { t } = useI18n()
  const [station, setStation] = useState<Station | null>(null)
  const [log, setLog] = useState<LogLine[]>([])
  useEffect(() => {
    if (!station) return
    const write = (on: boolean) => setLog(lines => [...lines, { id: (lines.at(-1)?.id ?? 0) + 1, on, station }].slice(-5))
    write(true)
    return () => write(false)
  }, [station])
  const name = { cats: t('radioCats'), dogs: t('radioDogs') }
  return (
    <Card id="useEffect" title="useEffect" emoji="📻" level="medium">
      <div className="row">
        <button className={station === 'cats' ? 'main' : ''} onClick={() => setStation('cats')}>{name.cats}</button>
        <button className={station === 'dogs' ? 'main' : ''} onClick={() => setStation('dogs')}>{name.dogs}</button>
        <button onClick={() => setStation(null)}>{t('radioOff')}</button>
      </div>
      <ul className="log">
        {log.length === 0 && <li>{t('radioSilent')}</li>}
        {log.map(line => <li key={line.id}>{line.on ? '🟢' : '🔴'} {name[line.station]}: {t(line.on ? 'radioStart' : 'radioStop')}</li>)}
      </ul>
    </Card>
  )
}

function LateHat() {
  const [onHead, setOnHead] = useState(false)
  useEffect(() => {
    const id = window.setTimeout(() => setOnHead(true), 900)
    return () => window.clearTimeout(id)
  }, [])
  return <HatCat onHead={onHead} />
}
function EarlyHat() {
  const [onHead, setOnHead] = useState(false)
  useLayoutEffect(() => setOnHead(true), [])
  return <HatCat onHead={onHead} />
}
const HatCat = ({ onHead }: { onHead: boolean }) =>
  <span className={`hat-cat ${onHead ? 'on-head' : ''}`}><i>🎩</i>🐱</span>

function LayoutEffectLab() {
  const { t } = useI18n()
  const [run, setRun] = useState(0)
  return (
    <Card id="useLayoutEffect" title="useLayoutEffect" emoji="🎩" level="hard">
      <button className="main" onClick={() => setRun(value => value + 1)}>{t('hatRun')}</button>
      <div className="hat-row">{run ? <LateHat key={run} /> : <span className="hat-cat">🐱</span>}<p><code>useEffect</code><br />{t('hatLate')}</p></div>
      <div className="hat-row">{run ? <EarlyHat key={run} /> : <span className="hat-cat">🐱</span>}<p><code>useLayoutEffect</code><br />{t('hatEarly')}</p></div>
      <p className="note">{t('hatSlow')}</p>
    </Card>
  )
}

// Lives outside React on purpose.
const piggyBank = {
  coins: 0,
  watchers: new Set<() => void>(),
  drop() { this.coins += 1; this.watchers.forEach(call => call()) },
  subscribe(call: () => void) { piggyBank.watchers.add(call); return () => { piggyBank.watchers.delete(call) } },
  getCoins: () => piggyBank.coins,
}
const subscribeWidth = (call: () => void) => {
  window.addEventListener('resize', call)
  return () => window.removeEventListener('resize', call)
}
function PiggyWatcher({ children }: { children: ReactNode }) {
  const coins = useSyncExternalStore(piggyBank.subscribe, piggyBank.getCoins)
  return <div className="tile">{children}<b>💰 {coins}</b></div>
}
function WindowWidth() {
  const { t } = useI18n()
  const width = useSyncExternalStore(subscribeWidth, () => window.innerWidth)
  return <p className="note">🖥️ {t('piggyWindow')}: <b>{width}px</b></p>
}
function ExternalLab() {
  const { t } = useI18n()
  return (
    <Card id="useSyncExternalStore" title="useSyncExternalStore" emoji="🔭" level="hard">
      <div className="center"><span className="huge">🐷</span><button className="main" onClick={() => piggyBank.drop()}>{t('piggyDrop')}</button></div>
      <div className="tiles"><PiggyWatcher>👧 {t('piggyMasha')}</PiggyWatcher><PiggyWatcher>👦 {t('piggyPetya')}</PiggyWatcher></div>
      <WindowWidth />
    </Card>
  )
}

/* ---------- 🤝 Share ---------- */

const SunContext = createContext(true)

function KidRoom() {
  const { t } = useI18n()
  const sunny = useContext(SunContext)
  return <div className={`room kid ${sunny ? 'day' : 'night'}`}><b>{sunny ? '👶' : '😴'} {t('houseKid')}</b> {t(sunny ? 'houseDay' : 'houseNight')}</div>
}
function MomRoom() {
  const { t } = useI18n()
  return <div className="room"><b>👩 {t('houseMom')}</b> {t('houseQuiet')}<KidRoom /></div>
}
function GrannyRoom() {
  const { t } = useI18n()
  return <div className="room"><b>👵 {t('houseGranny')}</b> {t('houseQuiet')}<MomRoom /></div>
}
function ContextLab() {
  const { t } = useI18n()
  const [sunny, setSunny] = useState(true)
  return (
    <Card id="useContext" title="useContext" emoji="☀️" level="easy">
      <div className="center"><span className="huge">{sunny ? '☀️' : '🌙'}</span><button className="main" onClick={() => setSunny(!sunny)}>{t('sunToggle')}</button></div>
      <SunContext.Provider value={sunny}><GrannyRoom /></SunContext.Provider>
    </Card>
  )
}

function TaggedField({ label }: { label: string }) {
  const { t } = useI18n()
  const id = useId()
  return <div className="tagged"><label htmlFor={id}>{label}</label><input id={id} /><small>🏷️ {t('tagNumber')} <code>{id}</code></small></div>
}
function IdLab() {
  const { t } = useI18n()
  return <Card id="useId" title="useId" emoji="🏷️" level="medium"><TaggedField label={`🐱 ${t('tagCat')}`} /><TaggedField label={`🐶 ${t('tagDog')}`} /></Card>
}

function CustomLab() {
  const { t } = useI18n()
  const [words, setWords] = useState('')
  const heard = useDebounce(words, 500)
  const [diary, setDiary] = useLocalStorage('react-visual-lab-diary', '')
  return (
    <Card id="custom" title="useDebounce · useLocalStorage" emoji="🧩" level="medium">
      <input value={words} onChange={event => setWords(event.target.value)} aria-label={t('parrotField')} placeholder={t('parrotField')} />
      <p className="speech">🦜 {t('parrotSays')}: <b>{words !== heard ? t('parrotWaits') : heard ? `«${heard}!»` : '…'}</b></p>
      <label>📔 {t('diaryField')}<input value={diary} onChange={event => setDiary(event.target.value)} /></label>
    </Card>
  )
}

/* ---------- ⚡ Stay fast ---------- */

const jars = [12, 48, 96]
const lids = ['#ff5c67', '#ffd166', '#65d394', '#7c83ff']
const countCandies = (jar: number) => ({ total: Array.from({ length: jar }).length })

function MemoLab() {
  const { t } = useI18n()
  const [jar, setJar] = useState(0)
  const [lid, setLid] = useState(0)
  const forgetful = countCandies(jars[jar])
  const smart = useMemo(() => countCandies(jars[jar]), [jar])
  return (
    <Card id="useMemo" title="useMemo" emoji="📒" level="medium">
      <div className="jar"><i style={{ background: lids[lid] }} /><div style={{ fontSize: [22, 14, 10][jar] }}>{'🍬'.repeat(jars[jar])}</div></div>
      <div className="row">
        <button onClick={() => setJar((jar + 1) % jars.length)}>{t('jarSize')}</button>
        <button className="main" onClick={() => setLid((lid + 1) % lids.length)}>{t('jarLid')}</button>
      </div>
      <p className="note">{t('jarInside')}: {smart.total}</p>
      <div className="tiles">
        <div className="tile">😵 {t('robotForgetful')}<span>{t('robotCounted')}: <ChangeCount token={forgetful} /></span></div>
        <div className="tile">🤓 {t('robotSmart')}<span>{t('robotCounted')}: <ChangeCount token={smart} /></span></div>
      </div>
    </Card>
  )
}

const SleepyCat = memo(function SleepyCat({ onPet, children }: { onPet: () => void; children: string }) {
  const { t } = useI18n()
  // The first drawing is not a wake-up.
  const woken = Math.max(useChangeCount(onPet) - 1, 0)
  const face = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (woken) face.current?.animate([{ transform: 'scale(1.5) rotate(-12deg)' }, { transform: 'none' }], 450)
  }, [woken])
  return (
    <div className="tile">
      <span ref={face} className="huge">{woken ? '🙀' : '😺💤'}</span>{children}
      <span>{t('wokeUp')}: <b>{woken}</b></span>
      <button onClick={onPet}>{t('petCat')}</button>
    </div>
  )
})
function CallbackLab() {
  const { t } = useI18n()
  const [, setSneezes] = useState(0)
  const [pets, setPets] = useState(0)
  const petAgain = () => setPets(value => value + 1)
  const petSame = useCallback(() => setPets(value => value + 1), [])
  return (
    <Card id="useCallback" title="useCallback" emoji="📝" level="hard">
      <button className="main" onClick={() => setSneezes(value => value + 1)}>{t('sneeze')}</button>
      <div className="tiles">
        <SleepyCat onPet={petAgain}>{t('catPlain')}</SleepyCat>
        <SleepyCat onPet={petSame}>{t('catCallback')}</SleepyCat>
      </div>
      <p className="note">{t('pets')}: {pets}</p>
    </Card>
  )
}

const menu = ['🍕', '🍔', '🌮', '🍜', '🥞', '🍩', '🥗']
function SlowDish({ dish }: { dish: number }) {
  workHard(5)
  return <span>{menu[dish % menu.length]}</span>
}
const Table = memo(function Table({ order }: { order: number }) {
  if (!order) return null
  return <div className="dishes">{Array.from({ length: 200 }, (_, index) => <SlowDish key={index} dish={index + order} />)}</div>
})
function TransitionLab() {
  const { t } = useI18n()
  const [drum, setDrum] = useState(0)
  const [order, setOrder] = useState(0)
  const [pending, start] = useTransition()
  return (
    <Card id="useTransition" title="useTransition" emoji="🍲" level="hard">
      <div className="center"><button className="drum" onClick={() => setDrum(drum + 1)}>{t('drum')} <b>{drum}</b></button></div>
      <div className="row">
        <button onClick={() => setOrder(value => value + 1)}>{t('cookFreeze')}</button>
        <button className="main" onClick={() => start(() => setOrder(value => value + 1))}>{t('cookSoft')}</button>
      </div>
      <p className="note" role="status">{pending ? `👩‍🍳 ${t('cooking')}` : order ? `✅ ${t('cookedDone')}` : t('cookedNone')}</p>
      <Table order={order} />
    </Card>
  )
}

function SlowPart() {
  workHard(5)
  return null
}
const Tortoise = memo(function Tortoise({ at }: { at: number }) {
  return <div className="track"><span style={{ left: `${at}%` }}>🐢</span>{Array.from({ length: 30 }, (_, index) => <SlowPart key={index} />)}</div>
})
function DeferredLab() {
  const { t } = useI18n()
  const [position, setPosition] = useState(0)
  const slow = useDeferredValue(position)
  return (
    <Card id="useDeferredValue" title="useDeferredValue" emoji="🐢" level="hard">
      <label>{t('rabbitSlider')}<input type="range" min="0" max="100" value={position} onChange={event => setPosition(+event.target.value)} /></label>
      <div className="track"><span style={{ left: `${position}%` }}>🐇</span></div>
      <Tortoise at={slow} />
      <p className="note">🐇 {position} · 🐢 {slow}</p>
    </Card>
  )
}

/* ---------- 📮 Send and wait ---------- */

function OptimisticLab() {
  const { t } = useI18n()
  const [hearts, setHearts] = useState(3)
  const [shown, addHeart] = useOptimistic(hearts, (now, more: number) => now + more)
  const [status, setStatus] = useState<'heartIdle' | 'heartWait' | 'heartOk' | 'heartFail'>('heartIdle')
  const busy = shown !== hearts
  const send = (connected: boolean) => {
    setStatus('heartWait')
    startTransition(async () => {
      addHeart(1)
      await wait(1500)
      startTransition(() => {
        if (connected) setHearts(value => value + 1)
        setStatus(connected ? 'heartOk' : 'heartFail')
      })
    })
  }
  return (
    <Card id="useOptimistic" title="useOptimistic" emoji="❤️" level="hard">
      <div className="hearts">{Array.from({ length: shown }, (_, index) => <span key={index} className={index >= hearts ? 'maybe' : ''}>❤️</span>)}</div>
      <div className="row">
        <button className="main" disabled={busy} onClick={() => send(true)}>{t('heartGood')}</button>
        <button disabled={busy} onClick={() => send(false)}>{t('heartBad')}</button>
      </div>
      <p className="result" role="status">{t(status)}</p>
    </Card>
  )
}

async function deliverLetter(_previous: string | null, form: FormData) {
  await wait(1200)
  return String(form.get('name') ?? '').trim()
}
function ActionLab() {
  const { t } = useI18n()
  const [answer, send, going] = useActionState(deliverLetter, null)
  return (
    <Card id="useActionState" title="useActionState" emoji="📮" level="hard">
      <form action={send} className="row">
        <input name="name" aria-label={t('letterField')} placeholder={t('letterField')} />
        <button className="main" disabled={going}>{going ? t('letterGoing') : t('letterSend')}</button>
      </form>
      <p className="result" role="status">{going || answer === null ? '' : answer ? t('letterOk', { name: answer }) : t('letterEmpty')}</p>
    </Card>
  )
}

/* ---------- Page ---------- */

const groups = [
  { id: 'memory', text: 'memoryText', labs: [StateLab, ReducerLab, RefLab] },
  { id: 'outside', text: 'outsideText', labs: [EffectLab, LayoutEffectLab, ExternalLab] },
  { id: 'share', text: 'shareText', labs: [ContextLab, IdLab, CustomLab] },
  { id: 'speed', text: 'speedText', labs: [MemoLab, CallbackLab, TransitionLab, DeferredLab] },
  { id: 'server', text: 'serverText', labs: [OptimisticLab, ActionLab] },
] as const

export function HooksTab() {
  const { t } = useI18n()
  const [need, setNeed] = useState<'all' | (typeof groups)[number]['id']>('all')
  return (
    <>
      <section className="start">
        <div><span>✏️</span><h2>{t('start1Title')}</h2><p>{t('start1')}</p></div>
        <div><span>🎨</span><h2>{t('start2Title')}</h2><p>{t('start2')}</p></div>
        <div><span>🦸</span><h2>{t('start3Title')}</h2><p>{t('start3')}</p></div>
      </section>
      <ProgressBar />
      <h2 className="ask">{t('needTitle')}</h2>
      <div className="chips">
        {(['all', ...groups.map(group => group.id)] as const).map(id =>
          <button key={id} aria-pressed={need === id} className={need === id ? 'main' : ''} onClick={() => setNeed(id)}>{t(id)}</button>)}
      </div>
      {groups.filter(group => need === 'all' || need === group.id).map(group => (
        <section key={group.id} className="group">
          <h2>{t(group.id)}</h2><p>{t(group.text)}</p>
          <div className="grid">{group.labs.map((Lab, index) => <Lab key={index} />)}</div>
        </section>
      ))}
    </>
  )
}
