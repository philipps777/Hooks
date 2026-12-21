import type { GuideId } from '../i18n'

export const code: Record<GuideId, string> = {
  useState: `const [items, setItems] = useState([])

setItems([...items, '🍎'])   // ✅
items.push('🍎')             // ❌`,
  useReducer: `function reducer(robot, order) {
  if (order === 'right') return { ...robot, x: robot.x + 1 }
  if (order === 'left')  return { ...robot, x: robot.x - 1 }
  return robot
}

const [robot, dispatch] = useReducer(reducer, { x: 0, y: 0 })
dispatch('right')`,
  useRef: `const pocket = useRef(0)
pocket.current = pocket.current + 1

const input = useRef(null)
<input ref={input} />
input.current.focus()`,
  useEffect: `useEffect(() => {
  turnOn(station)
  return () => turnOff(station)
}, [station])`,
  useLayoutEffect: `useLayoutEffect(() => {
  const height = cat.current.offsetHeight
  setHatPosition(height)
}, [])`,
  useSyncExternalStore: `const coins = useSyncExternalStore(
  piggyBank.subscribe,
  piggyBank.getCoins,
)`,
  useContext: `const Sun = createContext('day')

<Sun.Provider value="night">
  <House />
</Sun.Provider>

const time = useContext(Sun)   // 'night'`,
  useId: `const id = useId()

<label htmlFor={id}>🐱</label>
<input id={id} />`,
  custom: `function useDebounce(word, delay) {
  const [ready, setReady] = useState(word)
  useEffect(() => {
    const timer = setTimeout(() => setReady(word), delay)
    return () => clearTimeout(timer)
  }, [word, delay])
  return ready
}`,
  useMemo: `const total = useMemo(
  () => countCandies(jar),
  [jar],
)`,
  useCallback: `const Cat = memo(function Cat({ onPet }) { /* … */ })

const pet = useCallback(() => {
  setPets(n => n + 1)
}, [])

<Cat onPet={pet} />`,
  useTransition: `const [pending, start] = useTransition()

start(() => {
  setDishes(cookAll())
})

{pending && '…'}`,
  useDeferredValue: `const [position, setPosition] = useState(0)
const slow = useDeferredValue(position)

<Hare at={position} />
<Tortoise at={slow} />`,
  useOptimistic: `const [shown, addHeart] = useOptimistic(
  hearts,
  (now, more) => now + more,
)

startTransition(async () => {
  addHeart(1)
  const ok = await sendToServer()
  if (ok) startTransition(() => setHearts(n => n + 1))
})`,
  useActionState: `const [answer, send, going] = useActionState(deliver, null)

<form action={send}>
  <input name="name" />
  <button disabled={going}>✉️</button>
</form>`,
  children: `// 1
<Mom gift="🎈" />          // Mom → <Kid gift={gift} />

// 2
<Mom>
  <Kid gift="🎈" />
</Mom>`,
  controlled: `// 🦜
<input value={text} onChange={e => setText(e.target.value)} />

// 📓
<input ref={notebook} />
<button onClick={() => setSeen(notebook.current.value)}>👀</button>`,
  lifting: `function Parent() {
  const [mia, setMia] = useState(0)
  const [pete, setPete] = useState(0)
  const bag = 10 - mia - pete

  return <>
    <Child has={mia}  onTake={() => setMia(mia + 1)} />
    <Child has={pete} onTake={() => setPete(pete + 1)} />
  </>
}`,
  keys: `animals.map((animal, index) =>
  <Animal key={index} />)      // ❌

animals.map(animal =>
  <Animal key={animal.id} />)  // ✅`,
  portal: `import { createPortal } from 'react-dom'

{open && createPortal(<Note />, document.body)}`,
}
