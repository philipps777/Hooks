import { useEffect, useReducer, useRef, useState } from 'react'
import { useI18n, type GameId } from './i18n'
import { Modal, useLocalStorage, useToast } from './shared'

function shuffled<T>(list: readonly T[]) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)]

/* ---------- Find the pair ---------- */

const zoo = ['🐱', '🐶', '🦊', '🐼', '🐸', '🐷']
const dealPairs = () => shuffled([...zoo, ...zoo])

function PairsGame() {
  const { t } = useI18n()
  const toast = useToast()
  const [cards, setCards] = useState(dealPairs)
  const [open, setOpen] = useState<number[]>([])
  const [found, setFound] = useState<string[]>([])
  const [moves, setMoves] = useState(0)
  const [best, setBest] = useLocalStorage('react-visual-lab-pairs-best', '')
  const won = found.length === zoo.length

  useEffect(() => {
    if (open.length !== 2) return
    const id = window.setTimeout(() => setOpen([]), 900)
    return () => window.clearTimeout(id)
  }, [open])

  const flip = (index: number) => {
    if (open.length === 2 || open.includes(index) || found.includes(cards[index])) return
    if (open.length === 0) return setOpen([index])
    const total = moves + 1
    setMoves(total)
    if (cards[open[0]] !== cards[index]) return setOpen([...open, index])
    setOpen([])
    setFound([...found, cards[index]])
    if (found.length + 1 === zoo.length) {
      toast(`🏆 ${t('win')} ${t('moves')}: ${total}`)
      if (!best || total < +best) setBest(String(total))
    }
  }
  const restart = () => { setCards(dealPairs()); setOpen([]); setFound([]); setMoves(0) }

  return (
    <>
      <p className="score"><span>{t('found')}: <b>{found.length} / {zoo.length}</b></span><span>{t('moves')}: <b>{moves}</b></span>{best && <span>🏆 {t('best')}: <b>{best}</b></span>}</p>
      <div className="pairs">
        {cards.map((face, index) => {
          const visible = open.includes(index) || found.includes(face)
          return <button key={index} className={visible ? 'open' : ''} aria-label={visible ? face : `${t('cardHidden')} ${index + 1}`} onClick={() => flip(index)}>{visible ? face : '❔'}</button>
        })}
      </div>
      {won && <p className="result">🎉 {t('win')}</p>}
      <button className={won ? 'main' : ''} onClick={restart}>{t('newGame')}</button>
    </>
  )
}

/* ---------- Playing cards ---------- */

const suits = ['♠', '♥', '♦', '♣']
const ranks = ['6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A']
const JOKER = '★'
type PlayingCard = { suit: string; rank: string; id: string }
const fullDeck: PlayingCard[] = [
  ...suits.flatMap(suit => ['2', '3', '4', '5', ...ranks].map(rank => ({ suit, rank, id: `${suit}${rank}` }))),
  { suit: JOKER, rank: '🃏', id: 'joker1' }, { suit: JOKER, rank: '🃏', id: 'joker2' },
]
const allRanks = ['2', '3', '4', '5', ...ranks]
const duelDeck = fullDeck.filter(card => card.suit === JOKER || ranks.includes(card.rank))

function CardFace({ card, trump, glow }: { card: PlayingCard; trump: string; glow?: boolean }) {
  const red = card.suit === '♥' || card.suit === '♦'
  return (
    <span className={`playing-card ${red ? 'red' : ''} ${glow ? 'glow' : ''}`}>
      <small>{card.suit === JOKER ? '' : card.rank}{card.suit === trump && ' ⭐'}</small>
      <strong>{card.suit === JOKER ? '🃏' : card.suit}</strong>
    </span>
  )
}

/* ---------- Beat the robot ---------- */

const ROUNDS = 10
type Duel = { deck: PlayingCard[]; trump: string; hand: PlayingCard[]; robot: PlayingCard; round: number; you: number; bot: number; played: PlayingCard | null; beaten: boolean; over: boolean }
type DuelAction = { type: 'new'; deck: PlayingCard[]; trump: string } | { type: 'play'; card: PlayingCard } | { type: 'next' }

function beats(mine: PlayingCard, theirs: PlayingCard, trump: string) {
  if (theirs.suit === JOKER) return false
  if (mine.suit === JOKER) return true
  if (mine.suit === theirs.suit) return ranks.indexOf(mine.rank) > ranks.indexOf(theirs.rank)
  return mine.suit === trump
}
const newDuel = (deck: PlayingCard[], trump: string): Duel =>
  ({ deck: deck.slice(5), trump, hand: deck.slice(0, 4), robot: deck[4], round: 1, you: 0, bot: 0, played: null, beaten: false, over: false })

function duelReducer(state: Duel, action: DuelAction): Duel {
  switch (action.type) {
    case 'new': return newDuel(action.deck, action.trump)
    case 'play': {
      if (state.played) return state
      const beaten = beats(action.card, state.robot, state.trump)
      return { ...state, played: action.card, beaten, hand: state.hand.filter(card => card.id !== action.card.id), you: state.you + (beaten ? 1 : 0), bot: state.bot + (beaten ? 0 : 1) }
    }
    case 'next':
      if (!state.played) return state
      if (state.round === ROUNDS) return { ...state, over: true }
      return { ...state, round: state.round + 1, played: null, hand: [...state.hand, state.deck[0]], robot: state.deck[1], deck: state.deck.slice(2) }
  }
}

function DuelGame() {
  const { t } = useI18n()
  const [game, dispatch] = useReducer(duelReducer, null, () => newDuel(shuffled(duelDeck), pick(suits)))
  const [hint, setHint] = useState(true)
  return (
    <>
      <p className="score"><span>{t('round')}: <b>{game.round} / {ROUNDS}</b></span><span>{t('trump')}: <b>{game.trump} ⭐</b></span><span>🙂 {t('you')}: <b>{game.you}</b></span><span>🤖 {t('robot')}: <b>{game.bot}</b></span></p>
      {game.over ? (
        <p className="result big-line" role="status">{game.you > game.bot ? `🏆 ${t('duelWon')}` : game.you === game.bot ? `🤝 ${t('duelDraw')}` : `🤖 ${t('duelRobot')}`}</p>
      ) : (
        <>
          <div className="duel">
            <div><p>🤖 {t('robotCard')}</p><CardFace card={game.robot} trump={game.trump} /></div>
            {game.played && <div><p>🙂 {t('yourCard')}</p><CardFace card={game.played} trump={game.trump} /></div>}
          </div>
          <div className="duel-answer" role="status">{game.played && <><b>{t(game.beaten ? 'duelBeat' : 'duelLost')}</b><button className="main" onClick={() => dispatch({ type: 'next' })}>{t('nextRound')} →</button></>}</div>
          <p>{t('yourHand')}:</p>
          <div className="hand">
            {game.hand.map(card => (
              <button key={card.id} disabled={!!game.played} aria-label={`${card.suit === JOKER ? '' : card.rank} ${card.suit === JOKER ? '🃏' : card.suit}`} onClick={() => dispatch({ type: 'play', card })}>
                <CardFace card={card} trump={game.trump} glow={hint && !game.played && beats(card, game.robot, game.trump)} />
              </button>
            ))}
          </div>
          <label className="check"><input type="checkbox" checked={hint} onChange={event => setHint(event.target.checked)} /> 💡 {t('hint')}</label>
        </>
      )}
      <button className={game.over ? 'main' : ''} onClick={() => dispatch({ type: 'new', deck: shuffled(duelDeck), trump: pick(suits) })}>{t('newGame')}</button>
    </>
  )
}

/* ---------- Guess the hook ---------- */

const quizAnswers = ['useState', 'useEffect', 'useMemo', 'useRef', 'useContext', 'useReducer', 'useOptimistic', 'useTransition'] as const
type QuizHook = (typeof quizAnswers)[number]
const makeOptions = () => quizAnswers.map(right =>
  shuffled([right, ...shuffled(quizAnswers.filter(hook => hook !== right)).slice(0, 2)]))

function QuizGame() {
  const { t, texts } = useI18n()
  const [options, setOptions] = useState(makeOptions)
  const [step, setStep] = useState(0)
  const [answer, setAnswer] = useState<QuizHook | null>(null)
  const [score, setScore] = useState(0)
  const restart = () => { setOptions(makeOptions()); setStep(0); setAnswer(null); setScore(0) }
  if (step === quizAnswers.length) {
    return (
      <>
        <p className="huge">{'⭐'.repeat(score)}{'☆'.repeat(quizAnswers.length - score)}</p>
        <p className="big-line" role="status">{t('result')}: {score} / {quizAnswers.length}</p>
        <button className="main" onClick={restart}>{t('newGame')}</button>
      </>
    )
  }
  const right = quizAnswers[step]
  const choose = (hook: QuizHook) => { setAnswer(hook); if (hook === right) setScore(score + 1) }
  return (
    <>
      <p className="score"><span>{t('question')}: <b>{step + 1} / {quizAnswers.length}</b></span><span>⭐ {t('score')}: <b>{score}</b></span></p>
      <p className="big-line">{texts.quiz[step].q}</p>
      <div className="answers">
        {options[step].map(hook => (
          <button key={hook} disabled={answer !== null} className={answer && hook === right ? 'right-answer' : answer === hook ? 'wrong-answer' : ''} onClick={() => choose(hook)}>
            <b>{texts.guides[hook].nick}</b><code>{hook}</code>
          </button>
        ))}
      </div>
      <div role="status">{answer && <p className="result">{answer === right ? `🎉 ${t('right_')}` : `🤔 ${t('wrong')}: ${right}.`} {texts.quiz[step].why}</p>}</div>
      {answer && <button className="main" onClick={() => { setStep(step + 1); setAnswer(null) }}>{t('next')} →</button>}
    </>
  )
}

/* ---------- Surprise chest ---------- */

const treasures = ['👑', '💎', '🗝️', '🧸', '🦄', '🍭']
const SPIDER = '🕷️'

function ChestGame() {
  const { t } = useI18n()
  const toast = useToast()
  const [mine, setMine] = useState<string[]>([])
  const [inside, setInside] = useState<string | null>(null)
  const done = mine.length === treasures.length
  const openChest = () => setInside(Math.random() < 0.25 ? SPIDER : pick(treasures.filter(item => !mine.includes(item))))
  const closeChest = () => {
    if (inside && inside !== SPIDER) {
      setMine([...mine, inside])
      if (mine.length + 1 === treasures.length) toast(`🏆 ${t('chestAll')}`)
    }
    setInside(null)
  }
  return (
    <>
      <div className="shelf">{treasures.map((item, index) => <span key={item}>{mine[index] ?? '·'}</span>)}</div>
      {done ? <p className="result big-line">🎉 {t('chestAll')}</p> : (
        <><p>{t('chestPick')}:</p><div className="chests">{[1, 2, 3].map(number => <button key={number} aria-label={`${t('chestOpen')} ${number}`} onClick={openChest}>🎁</button>)}</div></>
      )}
      <button className={done ? 'main' : ''} onClick={() => setMine([])}>{t('newGame')}</button>
      {inside && (
        <Modal onClose={closeChest}>
          <span className="huge">{inside}</span>
          <h3>{t(inside === SPIDER ? 'chestSpider' : 'chestFound')}</h3>
          <p>{t('chestEsc')}</p>
          <button className="main" onClick={closeChest}>{t(inside === SPIDER ? 'close' : 'chestTake')}</button>
        </Modal>
      )}
    </>
  )
}

/* ---------- Pop the bubble ---------- */

type Bubble = { id: number; left: number; face: string }
const bubbleFaces = ['🐟', '🐙', '🦀', '🐠', '🐳']

function BubblesGame() {
  const { t } = useI18n()
  const [time, setTime] = useState(0)
  const [score, setScore] = useState(0)
  const [played, setPlayed] = useState(false)
  const [bubbles, setBubbles] = useState<Bubble[]>([])
  const nextId = useRef(0)
  const running = time > 0

  useEffect(() => {
    if (!running) return
    const clock = window.setInterval(() => setTime(value => value - 1), 1000)
    const pump = window.setInterval(() => {
      const bubble = { id: nextId.current++, left: 4 + Math.random() * 76, face: pick(bubbleFaces) }
      setBubbles(list => [...list, bubble])
    }, 600)
    return () => { window.clearInterval(clock); window.clearInterval(pump); setBubbles([]) }
  }, [running])

  const remove = (id: number) => setBubbles(list => list.filter(bubble => bubble.id !== id))
  return (
    <>
      <p className="score"><span>⏰ {t('bubblesTime')}: <b>{time}</b></span><span>🐟 {t('score')}: <b>{score}</b></span></p>
      <div className="pond">
        {!running && <p role="status">{played ? t('bubblesDone', { n: score }) : t('bubblesReady')}</p>}
        {bubbles.map(bubble => (
          <button key={bubble.id} aria-label={t('bubblesPop')} style={{ left: `${bubble.left}%` }}
            onAnimationEnd={() => remove(bubble.id)}
            onClick={() => { remove(bubble.id); setScore(value => value + 1) }}>{bubble.face}</button>
        ))}
      </div>
      <button className="main" disabled={running} onClick={() => { setScore(0); setPlayed(true); setTime(20) }}>{t('bubblesStart')}</button>
    </>
  )
}

/* ---------- Restless deck ---------- */

const place = (card: PlayingCard) => card.suit === JOKER ? 999 : suits.indexOf(card.suit) * allRanks.length + allRanks.indexOf(card.rank)

function DeckGame() {
  const { t } = useI18n()
  const [deck, setDeck] = useState(fullDeck)
  const [trump, setTrump] = useState('♠')
  return (
    <>
      <div className="row">
        <button className="main" onClick={() => setDeck(shuffled(deck))}>{t('shuffle')}</button>
        <button onClick={() => setDeck([...deck].sort((a, b) => place(a) - place(b)))}>{t('sort')}</button>
        <span>{t('trump')}:</span>
        {suits.map(suit => <button key={suit} aria-pressed={trump === suit} className={trump === suit ? 'main' : ''} onClick={() => setTrump(suit)}>{suit}</button>)}
      </div>
      <div className="cards">{deck.map(card => <CardFace key={card.id} card={card} trump={trump} glow={card.suit === trump} />)}</div>
    </>
  )
}

/* ---------- Page ---------- */

const list: { id: GameId; emoji: string; Game: () => React.ReactNode }[] = [
  { id: 'pairs', emoji: '🐼', Game: PairsGame },
  { id: 'duel', emoji: '🤖', Game: DuelGame },
  { id: 'bubbles', emoji: '🐟', Game: BubblesGame },
  { id: 'chest', emoji: '🎁', Game: ChestGame },
  { id: 'quiz', emoji: '🕵️', Game: QuizGame },
  { id: 'deck', emoji: '🃏', Game: DeckGame },
]

export function GamesTab() {
  const { t, texts } = useI18n()
  const [current, setCurrent] = useState<GameId>('pairs')
  const { emoji, Game } = list.find(item => item.id === current)!
  const about = texts.games[current]
  return (
    <>
      <div className="game-menu">
        {list.map(item => <button key={item.id} aria-pressed={item.id === current} className={item.id === current ? 'on' : ''} onClick={() => setCurrent(item.id)}><span>{item.emoji}</span>{texts.games[item.id].name}</button>)}
      </div>
      <section className="game">
        <div className="rules">
          <h2>{emoji} {about.name}</h2>
          <p><b>🎯 {t('goal')}.</b> {about.goal}</p>
          <b>📖 {t('howToPlay')}</b>
          <ol>{about.how.map(line => <li key={line}>{line}</li>)}</ol>
        </div>
        <div className="play"><Game key={current} /></div>
        <p className="inside"><b>⚛️ {t('insideGame')}.</b> {about.inside}</p>
      </section>
    </>
  )
}
