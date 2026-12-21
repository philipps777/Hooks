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
  },
} as const

type TranslationKey = keyof typeof translations.en
type I18nContextValue = { language: Language; setLanguage: (language: Language) => void; t: (key: TranslationKey) => string }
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
  return <I18nContext.Provider value={{ language, setLanguage, t }}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const context = useContext(I18nContext)
  if (!context) throw new Error('useI18n must be used within I18nProvider')
  return context
}
