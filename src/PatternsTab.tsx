import { useRef, useState, type ReactNode } from 'react'
import { useI18n } from './i18n'
import { Card, Modal, ProgressBar } from './shared'

/* ---------- children ---------- */

function Person({ who, note, children }: { who: string; note: string; children?: ReactNode }) {
  return <div className="room"><b>{who}</b> {note}{children}</div>
}
function Kid({ gift }: { gift: string }) {
  const { t } = useI18n()
  return <Person who={`👶 ${t('houseKid')}`} note={t('giftGot', { gift })} />
}
function MomWithGift({ gift }: { gift: string }) {
  const { t } = useI18n()
  return <Person who={`👩 ${t('houseMom')}`} note={t('giftHold', { gift })}><Kid gift={gift} /></Person>
}
function MomFrame({ children }: { children: ReactNode }) {
  const { t } = useI18n()
  return <Person who={`👩 ${t('houseMom')}`} note={t('giftFree')}>{children}</Person>
}
function ChildrenLab() {
  const { t } = useI18n()
  const [gift, setGift] = useState('🎈')
  const [direct, setDirect] = useState(false)
  return (
    <Card id="children" title="props drilling / children" emoji="🎁" level="easy">
      <p className="note">{t('giftPick')}</p>
      <div className="row">{['🎈', '🧸', '🍦'].map(item => <button key={item} aria-pressed={gift === item} className={gift === item ? 'main' : ''} onClick={() => setGift(item)}>{item}</button>)}</div>
      <div className="row">
        <button aria-pressed={!direct} className={direct ? '' : 'main'} onClick={() => setDirect(false)}>{t('giftHands')}</button>
        <button aria-pressed={direct} className={direct ? 'main' : ''} onClick={() => setDirect(true)}>{t('giftDirect')}</button>
      </div>
      <Person who={`👵 ${t('houseGranny')}`} note={`${t('giftStart')} ${gift}`}>
        {direct ? <MomFrame><Kid gift={gift} /></MomFrame> : <MomWithGift gift={gift} />}
      </Person>
    </Card>
  )
}

/* ---------- controlled ---------- */

function ControlledLab() {
  const { t } = useI18n()
  const [text, setText] = useState('')
  const [seen, setSeen] = useState('')
  const notebook = useRef<HTMLInputElement>(null)
  return (
    <Card id="controlled" title="controlled / uncontrolled" emoji="🦜" level="medium">
      <label>🦜 {t('ctrlLabel')}<input value={text} onChange={event => setText(event.target.value)} /></label>
      <p className="speech">{t('ctrlSays')}: <b>{text || t('nothing')}</b></p>
      <label>📓 {t('unctrlLabel')}<input ref={notebook} /></label>
      <button className="main" onClick={() => setSeen(notebook.current?.value ?? '')}>{t('unctrlPeek')}</button>
      <p className="speech">{t('unctrlSays')}: <b>{seen || t('nothing')}</b></p>
    </Card>
  )
}

/* ---------- lifting state up ---------- */

function CandyKid({ name, has, bagEmpty, onChange }: { name: string; has: number; bagEmpty: boolean; onChange: (next: number) => void }) {
  const { t } = useI18n()
  return (
    <div className="tile">
      <b>{name}</b><span>{has ? '🍬'.repeat(has) : '…'}</span>
      <div className="row">
        <button className="main" disabled={bagEmpty} onClick={() => onChange(has + 1)}>{t('take')}</button>
        <button disabled={!has} onClick={() => onChange(has - 1)}>{t('giveBack')}</button>
      </div>
    </div>
  )
}
function LiftingLab() {
  const { t } = useI18n()
  const [masha, setMasha] = useState(0)
  const [petya, setPetya] = useState(0)
  const bag = 10 - masha - petya
  return (
    <Card id="lifting" title="lifting state up" emoji="🛍️" level="easy">
      <p className="big-line">🛍️ {t('bag')}: {bag}</p>
      <div className="tiles">
        <CandyKid name={`👧 ${t('masha')}`} has={masha} bagEmpty={!bag} onChange={setMasha} />
        <CandyKid name={`👦 ${t('petya')}`} has={petya} bagEmpty={!bag} onChange={setPetya} />
      </div>
    </Card>
  )
}

/* ---------- keys ---------- */

const newcomers = ['🐰', '🦊', '🐼', '🐸']
function Animal({ face }: { face: string }) {
  const [hat, setHat] = useState(false)
  return <button className="animal" aria-pressed={hat} onClick={() => setHat(!hat)}><i>{hat ? '🎩' : ''}</i>{face}</button>
}
function KeysLab() {
  const { t } = useI18n()
  const [animals, setAnimals] = useState(['🐱', '🐶'])
  const [round, setRound] = useState(0)
  const next = newcomers[animals.length - 2]
  return (
    <Card id="keys" title="key" emoji="🔖" level="medium">
      <p className="note">{t('keysHint')}</p>
      <div className="tiles" key={round}>
        {/* Index as key is wrong on purpose: this is what the card shows. */}
        <div className="tile">{t('keysBad')}<div className="animals">{animals.map((face, index) => <Animal key={index} face={face} />)}</div></div>
        <div className="tile">{t('keysGood')}<div className="animals">{animals.map(face => <Animal key={face} face={face} />)}</div></div>
      </div>
      <div className="row">
        <button className="main" disabled={!next} onClick={() => setAnimals([next, ...animals])}>{t('keysAdd')} {next}</button>
        <button onClick={() => { setAnimals(['🐱', '🐶']); setRound(round + 1) }}>{t('restart')}</button>
      </div>
    </Card>
  )
}

/* ---------- portal ---------- */

function PortalLab() {
  const { t } = useI18n()
  const [open, setOpen] = useState<'inside' | 'portal' | null>(null)
  return (
    <Card id="portal" title="createPortal" emoji="🚪" level="medium">
      <div className="box">📦{open === 'inside' && <div className="modal stuck"><h3>{t('portalTitle')}</h3><p>{t('portalInsideText')}</p></div>}</div>
      <div className="row">
        <button onClick={() => setOpen(open === 'inside' ? null : 'inside')}>{open === 'inside' ? t('close') : t('portalInside')}</button>
        <button className="main" onClick={() => setOpen('portal')}>{t('portalOutside')}</button>
      </div>
      {open === 'portal' && (
        <Modal onClose={() => setOpen(null)}>
          <span className="huge">📝</span><h3>{t('portalTitle')}</h3><p>{t('portalOutsideText')}</p>
          <button className="main" onClick={() => setOpen(null)}>{t('close')}</button>
        </Modal>
      )}
    </Card>
  )
}

export function PatternsTab() {
  return <><ProgressBar /><div className="grid"><LiftingLab /><ChildrenLab /><KeysLab /><ControlledLab /><PortalLab /></div></>
}
