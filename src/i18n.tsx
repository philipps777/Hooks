import { createContext, useContext, useState, type ReactNode } from 'react'

export type Language = 'en' | 'uk' | 'ru'

const translations = {
  en: {
    brandSubtitle: 'Hooks · patterns · UI',
    tabHooks: '01 Hooks', tabPatterns: '02 Patterns', tabWidgets: '03 UI Lab',
    playground: 'Interactive playground',
    hooksTitle: 'React hooks, under the hood.',
    hooksIntro: 'Every card is live. Trigger state, watch renders and inspect the behavior.',
    patternsTitle: 'Component communication.',
    patternsIntro: 'Compare architecture choices and React composition techniques.',
    widgetsTitle: 'Interactive UI workshop.',
    widgetsIntro: 'Cards, overlays, notifications and hands-on mechanics.',
    renders: 'renders', mutate: 'Mutate same array', newReference: 'New array reference',
    mutationAttempts: 'Mutation attempts', advanceLight: 'Advance light',
    effectNote: 'Layout effect runs before paint; passive effect can be seen after paint.',
    stop: 'Stop', start: 'Start', focusInput: 'Focus input', measured: 'Measured',
    focusPlaceholder: 'Focusable input', limit: 'Limit', rerenderParent: 'Rerender parent',
    plainResult: 'Plain result', primes: 'primes',
    toggle: 'Toggle', resize: 'Resize the browser window.', updating: 'Updating…',
    searchPlaceholder: 'Search 2500 items', immediate: 'Immediate', deferred: 'Deferred',
    emailAddress: 'Email address', saving: 'Saving…', submit: 'Submit',
    debouncedPlaceholder: 'Debounced input', outputPause: 'Output after pause',
    savedLocal: 'Saved locally automatically.', controlled: 'Controlled', uncontrolled: 'Uncontrolled',
    empty: 'empty', notRead: 'not read', readRef: 'Read ref', openOverflow: 'Open from overflow:hidden',
    portalModal: 'Portal modal', portalText: 'This subtree is rendered in document.body.', close: 'Close',
    shuffle: 'Shuffle Fisher–Yates', sort: 'Sort', trump: 'Trump', cards: 'cards',
    openModal: 'Open scroll-lock modal', pushToast: 'Push toast', widgetModal: 'Widget modal',
    modalText: 'Scroll is locked. Press Esc or close.', notification: 'Notification',
    explanation: 'Explanation', showExplanation: 'Show explanation', hideExplanation: 'Hide explanation',
    purpose: 'What it is for', effect: 'Expected effect', usage: 'How to use', codeExample: 'Code example',
  },
  uk: {
    brandSubtitle: 'Хуки · патерни · UI',
    tabHooks: '01 Хуки', tabPatterns: '02 Патерни', tabWidgets: '03 UI Лаб',
    playground: 'Інтерактивна пісочниця',
    hooksTitle: 'Хуки React ізсередини.',
    hooksIntro: 'Кожна картка активна. Змінюйте стан, спостерігайте рендери та вивчайте поведінку.',
    patternsTitle: 'Взаємодія компонентів.',
    patternsIntro: 'Порівняйте архітектурні підходи та техніки композиції React.',
    widgetsTitle: 'Інтерактивна UI майстерня.',
    widgetsIntro: 'Карти, сповіщення, модальні вікна та практичні механіки.',
    renders: 'рендерів', mutate: 'Змінити той самий масив', newReference: 'Створити нове посилання',
    mutationAttempts: 'Спроб мутації', advanceLight: 'Змінити сигнал',
    effectNote: 'Layout effect виконується до фарбування; passive effect може бути видимим після кадру.',
    stop: 'Стоп', start: 'Старт', focusInput: 'Фокус на поле', measured: 'Розміри',
    focusPlaceholder: 'Поле для фокусу', limit: 'Ліміт', rerenderParent: 'Перерендерити батька',
    plainResult: 'Звичайний результат', primes: 'простих',
    toggle: 'Перемкнути', resize: 'Змінюйте розмір вікна браузера.', updating: 'Оновлення…',
    searchPlaceholder: 'Пошук серед 2500 елементів', immediate: 'Миттєве', deferred: 'Відкладене',
    emailAddress: 'Адреса електронної пошти', saving: 'Збереження…', submit: 'Надіслати',
    debouncedPlaceholder: 'Поле з debounce', outputPause: 'Результат після паузи',
    savedLocal: 'Автоматично збережено локально.', controlled: 'Керований', uncontrolled: 'Некерований',
    empty: 'порожньо', notRead: 'не прочитано', readRef: 'Прочитати ref', openOverflow: 'Відкрити з overflow:hidden',
    portalModal: 'Модальне вікно portal', portalText: 'Це піддерево рендериться в document.body.', close: 'Закрити',
    shuffle: 'Перемішати Фішером–Йетсом', sort: 'Сортувати', trump: 'Козир', cards: 'карт',
    openModal: 'Відкрити модальне вікно', pushToast: 'Показати toast', widgetModal: 'Модальне вікно',
    modalText: 'Прокрутка заблокована. Натисніть Esc або закрийте.', notification: 'Сповіщення',
    explanation: 'Пояснення', showExplanation: 'Показати пояснення', hideExplanation: 'Сховати пояснення',
    purpose: 'Для чого', effect: 'Очікуваний ефект', usage: 'Як використовувати', codeExample: 'Приклад коду',
  },
  ru: {
    brandSubtitle: 'Хуки · паттерны · UI',
    tabHooks: '01 Хуки', tabPatterns: '02 Паттерны', tabWidgets: '03 UI Лаб',
    playground: 'Интерактивная песочница',
    hooksTitle: 'Хуки React изнутри.',
    hooksIntro: 'Каждая карточка активна. Меняйте состояние, наблюдайте ререндеры и изучайте поведение.',
    patternsTitle: 'Взаимодействие компонентов.',
    patternsIntro: 'Сравните архитектурные подходы и техники композиции React.',
    widgetsTitle: 'Интерактивная UI мастерская.',
    widgetsIntro: 'Карты, уведомления, модальные окна и практические механики.',
    renders: 'рендеров', mutate: 'Изменить тот же массив', newReference: 'Создать новую ссылку',
    mutationAttempts: 'Попыток мутации', advanceLight: 'Переключить сигнал',
    effectNote: 'Layout effect выполняется до покраски; passive effect может быть заметен после кадра.',
    stop: 'Стоп', start: 'Старт', focusInput: 'Фокус на поле', measured: 'Размер',
    focusPlaceholder: 'Поле для фокуса', limit: 'Лимит', rerenderParent: 'Перерендерить родителя',
    plainResult: 'Обычный результат', primes: 'простых',
    toggle: 'Переключить', resize: 'Изменяйте размер окна браузера.', updating: 'Обновление…',
    searchPlaceholder: 'Поиск среди 2500 элементов', immediate: 'Мгновенное', deferred: 'Отложенное',
    emailAddress: 'Адрес электронной почты', saving: 'Сохранение…', submit: 'Отправить',
    debouncedPlaceholder: 'Поле с debounce', outputPause: 'Результат после паузы',
    savedLocal: 'Автоматически сохранено локально.', controlled: 'Управляемый', uncontrolled: 'Неуправляемый',
    empty: 'пусто', notRead: 'не прочитано', readRef: 'Прочитать ref', openOverflow: 'Открыть из overflow:hidden',
    portalModal: 'Модальное окно portal', portalText: 'Это поддерево рендерится в document.body.', close: 'Закрыть',
    shuffle: 'Перемешать Фишером–Йетсом', sort: 'Сортировать', trump: 'Козырь', cards: 'карт',
    openModal: 'Открыть модальное окно', pushToast: 'Показать toast', widgetModal: 'Модальное окно',
    modalText: 'Прокрутка заблокирована. Нажмите Esc или закройте.', notification: 'Уведомление',
    explanation: 'Пояснение', showExplanation: 'Показать объяснение', hideExplanation: 'Скрыть объяснение',
    purpose: 'Для чего', effect: 'Ожидаемый эффект', usage: 'Как использовать', codeExample: 'Пример кода',
  },
} as const

type LocalizedGuide = { en: string; uk: string; ru: string }
type Guide = { purpose: LocalizedGuide; effect: LocalizedGuide; usage: LocalizedGuide; code: string }

const guides: Record<string, Guide> = {
  'useState': {
    purpose: { en:'Stores a value and asks React to render again when that value changes.', uk:'Зберігає значення та змушує React перерендерити UI після його зміни.', ru:'Хранит значение и заставляет React перерендерить UI после его изменения.' },
    effect: { en:'A new primitive or new object/array reference updates the screen.', uk:'Новий примитив або нове посилання на об’єкт/масив оновлює екран.', ru:'Новый примитив или новая ссылка на объект/массив обновляет экран.' },
    usage: { en:'Use for local component state. Replace arrays and objects instead of mutating them.', uk:'Використовуйте для локального стану компонента. Замінюйте масиви й об’єкти, а не мутуйте їх.', ru:'Используйте для локального состояния компонента. Заменяйте массивы и объекты, а не мутируйте их.' },
    code:'const [count, setCount] = useState(0)\nsetCount(value => value + 1)',
  },
  'useReducer': {
    purpose: { en:'Moves state transitions into one reducer function.', uk:'Виносить переходи стану в одну reducer-функцію.', ru:'Выносит переходы состояния в одну reducer-функцию.' },
    effect: { en:'Actions produce predictable next states, useful for traffic lights and undo flows.', uk:'Дії створюють передбачувані наступні стани — зручно для світлофора та undo.', ru:'Действия создают предсказуемые следующие состояния — удобно для светофора и undo.' },
    usage: { en:'Dispatch named actions instead of setting many related values separately.', uk:'Надсилайте іменовані action замість окремо змінювати пов’язані значення.', ru:'Отправляйте именованные action вместо отдельного изменения связанных значений.' },
    code:'const [state, dispatch] = useReducer(reducer, initial)\ndispatch({ type: "next" })',
  },
  'useEffect vs useLayoutEffect': {
    purpose: { en:'Runs side effects after (Effect) or before browser paint (Layout Effect).', uk:'Запускає побічні ефекти після кадру (Effect) або до фарбування браузера (Layout Effect).', ru:'Запускает побочные эффекты после кадра (Effect) или до покраски браузером (Layout Effect).' },
    effect: { en:'Layout Effect can prevent visible jumps; Effect is appropriate for non-blocking work.', uk:'Layout Effect може прибрати видимий стрибок; Effect підходить для неблокувальної роботи.', ru:'Layout Effect может убрать видимый скачок; Effect подходит для неблокирующей работы.' },
    usage: { en:'Use Effect for subscriptions/timers and Layout Effect for DOM measurement or layout correction.', uk:'Effect — для підписок і таймерів; Layout Effect — для вимірювання або корекції layout.', ru:'Effect — для подписок и таймеров; Layout Effect — для измерения или коррекции layout.' },
    code:'useEffect(() => subscribe(), [])\nuseLayoutEffect(() => measure(), [])',
  },
  'useRef': {
    purpose: { en:'Keeps a mutable value or DOM node reference without requiring a render.', uk:'Зберігає змінюване значення або посилання на DOM без обов’язкового рендера.', ru:'Хранит изменяемое значение или ссылку на DOM без обязательного рендера.' },
    effect: { en:'Changing ref.current does not itself schedule a re-render.', uk:'Зміна ref.current сама по собі не планує ререндер.', ru:'Изменение ref.current само по себе не планирует ререндер.' },
    usage: { en:'Use for timer IDs, imperative focus and measurements.', uk:'Використовуйте для ID таймерів, програмного фокусу та вимірювань.', ru:'Используйте для ID таймеров, программного фокуса и измерений.' },
    code:'const input = useRef<HTMLInputElement>(null)\ninput.current?.focus()',
  },
  'useMemo': {
    purpose: { en:'Caches a calculated value until dependencies change.', uk:'Кешує обчислене значення до зміни залежностей.', ru:'Кеширует вычисленное значение до изменения зависимостей.' },
    effect: { en:'Repeated renders can reuse an expensive result instead of recalculating it.', uk:'Повторні рендери можуть повторно використати важкий результат.', ru:'Повторные рендеры могут переиспользовать дорогой результат.' },
    usage: { en:'Use for genuinely expensive calculations or stable derived references.', uk:'Використовуйте для справді дорогих обчислень або стабільних похідних посилань.', ru:'Используйте для действительно дорогих вычислений или стабильных производных ссылок.' },
    code:'const result = useMemo(() => expensive(limit), [limit])',
  },
  'useCallback': {
    purpose: { en:'Caches a function reference between renders.', uk:'Кешує посилання на функцію між рендерами.', ru:'Кеширует ссылку на функцию между рендерами.' },
    effect: { en:'Memoized children can avoid work when their function prop is unchanged.', uk:'Мемоізовані діти можуть уникнути роботи, якщо function prop не змінився.', ru:'Мемоизированные дети могут избежать работы, если function prop не изменился.' },
    usage: { en:'Use with memoized children or callbacks consumed by effects.', uk:'Використовуйте з memoized-компонентами або callback у effects.', ru:'Используйте с memoized-компонентами или callback в effects.' },
    code:'const onSave = useCallback(() => save(id), [id])',
  },
  'useContext': {
    purpose: { en:'Reads shared data without passing props through every level.', uk:'Читає спільні дані без передачі props через кожен рівень.', ru:'Читает общие данные без передачи props через каждый уровень.' },
    effect: { en:'All consumers update when the provider value changes.', uk:'Усі споживачі оновлюються при зміні значення provider.', ru:'Все потребители обновляются при изменении значения provider.' },
    usage: { en:'Use for themes, locale and broadly shared application settings.', uk:'Використовуйте для теми, локалі та загальних налаштувань застосунку.', ru:'Используйте для темы, локали и общих настроек приложения.' },
    code:'const theme = useContext(ThemeContext)',
  },
  'useSyncExternalStore': {
    purpose: { en:'Subscribes React to a store outside its component state.', uk:'Підписує React на сховище поза станом компонента.', ru:'Подписывает React на хранилище вне состояния компонента.' },
    effect: { en:'The component stays synchronized with browser or third-party store updates.', uk:'Компонент синхронізується з оновленнями браузера або стороннього сховища.', ru:'Компонент синхронизируется с обновлениями браузера или стороннего хранилища.' },
    usage: { en:'Provide subscribe and snapshot functions for resize, network or external data.', uk:'Надайте subscribe і snapshot для resize, мережі або зовнішніх даних.', ru:'Предоставьте subscribe и snapshot для resize, сети или внешних данных.' },
    code:'useSyncExternalStore(subscribe, getSnapshot)',
  },
  'useTransition': {
    purpose: { en:'Marks non-urgent state updates as transitions.', uk:'Позначає не термінові оновлення стану як transitions.', ru:'Помечает не срочные обновления состояния как transitions.' },
    effect: { en:'Urgent input remains responsive and isPending shows transition work.', uk:'Термінове введення лишається швидким; isPending показує роботу transition.', ru:'Срочный ввод остается отзывчивым; isPending показывает работу transition.' },
    usage: { en:'Wrap expensive non-urgent updates while keeping input updates urgent.', uk:'Оберніть важкі не термінові оновлення, залишивши введення терміновим.', ru:'Оберните дорогие не срочные обновления, оставив ввод срочным.' },
    code:'const [pending, start] = useTransition()\nstart(() => setResults(filter(items)))',
  },
  'useDeferredValue': {
    purpose: { en:'Defers a derived value until React has spare rendering capacity.', uk:'Відкладає похідне значення, доки React не матиме вільних ресурсів рендеру.', ru:'Откладывает производное значение, пока React не освободит ресурсы рендера.' },
    effect: { en:'Fast input can stay immediate while expensive UI trails behind.', uk:'Швидке введення миттєве, а важкий UI трохи відстає.', ru:'Быстрый ввод остается мгновенным, а тяжелый UI немного отстает.' },
    usage: { en:'Defer expensive derived lists, charts or previews.', uk:'Відкладайте дорогі списки, графіки або прев’ю.', ru:'Откладывайте дорогие списки, графики или превью.' },
    code:'const deferred = useDeferredValue(query)',
  },
  'useId': {
    purpose: { en:'Creates a stable unique ID for accessible element relationships.', uk:'Створює стабільний унікальний ID для зв’язків доступності елементів.', ru:'Создает стабильный уникальный ID для связей доступности элементов.' },
    effect: { en:'Label and input remain connected without manually choosing global IDs.', uk:'Label і input залишаються пов’язаними без ручних глобальних ID.', ru:'Label и input остаются связанными без ручных глобальных ID.' },
    usage: { en:'Use for label htmlFor/input id pairs and accessibility attribute IDs.', uk:'Використовуйте для пар label htmlFor/input id та ID атрибутів доступності.', ru:'Используйте для пар label htmlFor/input id и ID атрибутов доступности.' },
    code:'const id = useId()\n<label htmlFor={id}>…</label><input id={id} />',
  },
  'useOptimistic': {
    purpose: { en:'Shows a likely next state before an async operation confirms.', uk:'Показує ймовірний наступний стан до підтвердження асинхронної операції.', ru:'Показывает вероятное следующее состояние до подтверждения асинхронной операции.' },
    effect: { en:'The interface feels instant and can later reconcile or revert.', uk:'Інтерфейс виглядає миттєвим, потім може узгодитися або відкотитися.', ru:'Интерфейс кажется мгновенным, затем может согласоваться или откатиться.' },
    usage: { en:'Use for optimistic likes, comments and reversible network actions.', uk:'Використовуйте для optimistic лайків, коментарів та мережевих діянь.', ru:'Используйте для optimistic лайков, комментариев и сетевых действий.' },
    code:'const [optimistic, add] = useOptimistic(state, updater)',
  },
  'useActionState': {
    purpose: { en:'Tracks pending, result and validation state for a form action.', uk:'Відстежує pending, результат і валідацію action форми.', ru:'Отслеживает pending, результат и валидацию action формы.' },
    effect: { en:'The form can disable submission and display action results automatically.', uk:'Форма може блокувати повторне надсилання та показувати результат action.', ru:'Форма может блокировать повторную отправку и показывать результат action.' },
    usage: { en:'Pass an async action and initial state to useActionState.', uk:'Передайте асинхронну action та початковий стан в useActionState.', ru:'Передайте асинхронную action и начальное состояние в useActionState.' },
    code:'const [state, action, pending] = useActionState(handler, initial)',
  },
  'Custom hooks': {
    purpose: { en:'Packages reusable stateful logic behind a hook name.', uk:'Пакує повторно використовану stateful-логіку за назвою хука.', ru:'Упаковывает повторно используемую stateful-логику за именем хука.' },
    effect: { en:'Components become smaller and the same behavior can be reused safely.', uk:'Компоненти стають меншими, а однакова поведінка — багаторазово придатною.', ru:'Компоненты становятся меньше, а одинаковое поведение — пригодным для повторного использования.' },
    usage: { en:'Name it with use and compose React hooks inside it.', uk:'Назвіть із use та компонуйте React-хуки всередині.', ru:'Назовите с use и компонуйте React-хуки внутри.' },
    code:'function useDebounce(value, delay) { /* … */ }',
  },
  'Props drilling vs children': {
    purpose: { en:'Demonstrates passing props through intermediaries versus composition.', uk:'Показує передачу props через проміжні компоненти проти композиції.', ru:'Показывает передачу props через промежуточные компоненты против композиции.' },
    effect: { en:'Children composition can reduce unrelated prop forwarding.', uk:'Композиція через children може зменшити непотрібну передачу props.', ru:'Композиция через children может уменьшить ненужную передачу props.' },
    usage: { en:'Use children for layout slots; Context for genuinely global shared data.', uk:'Children — для слотів layout; Context — для справді глобальних даних.', ru:'Children — для слотов layout; Context — для действительно глобальных данных.' },
    code:'<Panel><Leaf /></Panel>',
  },
  'Controlled vs uncontrolled': {
    purpose: { en:'Compares React-owned input state with DOM/ref-owned input state.', uk:'Порівнює стан input, який належить React, із станом DOM/ref.', ru:'Сравнивает состояние input, принадлежащее React, с состоянием DOM/ref.' },
    effect: { en:'Controlled input updates every keystroke; uncontrolled input is read on demand.', uk:'Керований input оновлюється на кожному натисканні; некерований читається за потреби.', ru:'Управляемый input обновляется на каждом нажатии; неуправляемый читается по запросу.' },
    usage: { en:'Use controlled for validation/transforms; ref-based for simple imperative reads.', uk:'Controlled — для валідації й трансформацій; ref — для простого імперативного читання.', ru:'Controlled — для валидации и преобразований; ref — для простого императивного чтения.' },
    code:'<input value={value} onChange={e => setValue(e.target.value)} />',
  },
  'Portals': {
    purpose: { en:'Renders a React subtree outside its visual DOM parent.', uk:'Рендерить піддерево React поза його візуальним DOM-батьком.', ru:'Рендерит поддерево React вне его визуального DOM-родителя.' },
    effect: { en:'Modals can escape overflow/clipping while still using React state and events.', uk:'Модалки можуть вирватися з overflow/clipping, лишаючись у React-стані й подіях.', ru:'Модалки могут выйти из overflow/clipping, оставаясь в React-состоянии и событиях.' },
    usage: { en:'Portal the UI to document.body and keep interactions in React.', uk:'Рендеріть UI у document.body, залишаючи взаємодії в React.', ru:'Рендерите UI в document.body, оставляя взаимодействия в React.' },
    code:'createPortal(<Modal />, document.body)',
  },
  'Card deck (54 cards)': {
    purpose: { en:'Demonstrates array/object generation, shuffle and sorting.', uk:'Демонструє створення масивів/об’єктів, тасування та сортування.', ru:'Демонстрирует создание массивов/объектов, тасование и сортировку.' },
    effect: { en:'Cards are shuffled or sorted while React keys preserve each card identity.', uk:'Карти тасуються чи сортуються, а React keys зберігають ідентичність карт.', ru:'Карты тасуются или сортируются, а React keys сохраняют идентичность карт.' },
    usage: { en:'Interact with Shuffle, Sort and the trump selector.', uk:'Натискайте Shuffle, Sort і змінюйте вибір козиря.', ru:'Нажимайте Shuffle, Sort и меняйте выбор козыря.' },
    code:'const shuffled = [...cards]\n// Fisher–Yates then React rerenders',
  },
  'Modals and toasts': {
    purpose: { en:'Demonstrates overlay, scroll locking and notification stack behavior.', uk:'Демонструє overlay, блокування прокрутки та стек повідомлень.', ru:'Демонстрирует overlay, блокировку прокрутки и стек уведомлений.' },
    effect: { en:'Modal blocks page interaction; toast buttons can add and dismiss notifications.', uk:'Модалка блокує взаємодію зі сторінкою; toast-кнопки додають і прибирають сповіщення.', ru:'Модалка блокирует взаимодействие со страницей; toast-кнопки добавляют и убирают уведомления.' },
    usage: { en:'Open the modal or push toasts, then close/dismiss them.', uk:'Відкрийте модалку або додайте toast, потім закрийте/приберіть їх.', ru:'Откройте модалку или добавьте toast, затем закройте/уберите их.' },
    code:'setModalOpen(true)\nsetToasts(items => [...items, message])',
  },
}

type TranslationKey = keyof typeof translations.en
type I18nContextValue = { language: Language; setLanguage: (language: Language) => void; t: (key: TranslationKey) => string; guide: (title: string) => Guide | undefined }
const I18nContext = createContext<I18nContextValue | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() =>
    (localStorage.getItem('react-visual-lab-language') as Language) || 'en',
  )
  const setLanguage = (next: Language) => {
    setLanguageState(next)
    localStorage.setItem('react-visual-lab-language', next)
  }
  const t = (key: TranslationKey) => translations[language][key] ?? translations.en[key]
  const guide = (title: string) => guides[title]
  return <I18nContext.Provider value={{ language, setLanguage, t, guide }}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const context = useContext(I18nContext)
  if (!context) throw new Error('useI18n must be used within I18nProvider')
  return context
}
