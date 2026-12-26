import type { CSSProperties, ReactNode } from 'react'

import { competenciaDe } from './competencias'

/** Un dibujo por tema, para reconocerlo sin leer. `--t` es el color de su competencia; el trazo usa el color del texto. */
const c = { fill: 'var(--t)' }
const m = { fill: 'var(--maiz)' }
const n = { fill: 'none' }
const DIBUJOS: Record<string, ReactNode> = {
  'C1.1': <><circle cx="32" cy="32" r="22" {...n} /><path d="M32 32V10a22 22 0 1 1-22 22z" {...c} /></>,
  'C1.2': <><path d="M10 12h22l24 22-20 20L10 32z" {...c} /><circle cx="19" cy="21" r="3" fill="var(--card)" /><path d="M29 41l11-9" /><circle cx="29" cy="32" r="1.5" fill="currentColor" /><circle cx="40" cy="41" r="1.5" fill="currentColor" /></>,
  'C1.3': <><path d="M8 8h22v22H8z" {...c} /><path d="M8 19h22M34 34h22v22H34z" /><path d="M34 45h22v11H34z" {...m} /><path d="M38 14h10v10M16 50H6V40" transform="translate(3 0)" {...n} /></>,
  'C1.4': <><path d="M8 8h22v22H8z" {...c} /><path d="M34 34h22v22H34z" {...m} /><path d="M34 8h22v22H34zM8 34h22v22H8z" {...n} /><path d="M19 13v12M13 19h12M39 19h12M14 40l10 10M24 40L14 50M39 45h12M45 39.5v.1M45 50.5v.1" /></>,
  'C1.5': <><circle cx="20" cy="18" r="7" {...c} /><circle cx="42" cy="18" r="7" {...c} /><path d="M6 32h52" /><path d="M7 41h12v12H7zM26 41h12v12H26zM45 41h12v12H45z" {...m} /></>,
  'C2.1': <><path d="M10 6v48h48" {...n} /><path d="M12 46L52 12" stroke="var(--t)" strokeWidth="4.5" /><path d="M14 14l40 32" /><circle cx="32.5" cy="29" r="5" {...m} /></>,
  'C2.2': <><path d="M18 14h28v36H18z" {...c} /><path d="M4 32h10M50 32h10M56 27l5 5-5 5" {...n} /><path d="M26 24l12 16M38 24L26 40" /></>,
  'C2.3': <><path d="M8 8h30v30H8z" {...c} /><path d="M42 8h12v30H42z" {...m} /><path d="M8 42h12v12H8zM25 42h12v12H25z" {...n} /></>,
  'C2.4': <><path d="M32 14v42M20 56h24M12 22h40M12 22v16M52 22v16" {...n} /><circle cx="32" cy="14" r="4" {...m} /><path d="M3 38h18M43 38h18" strokeWidth="4" /><path d="M6 26h12v12H6z" {...c} /><path d="M46 26h12v12H46z" {...m} /></>,
  'C2.5': <><path d="M8 44h10v12H8z" {...c} /><path d="M22 34h10v22H22zM36 22h10v34H36z" {...c} /><path d="M50 8h10v48H50z" {...m} /></>,
  'C3.1': <><path d="M20 6l16 26H4z" {...c} /><path d="M36 36h22v22H36z" {...m} /><circle cx="18" cy="47" r="11" {...n} /><path d="M42 8h16l-5 18H47z" {...n} /></>,
  'C3.2': <><path d="M12 14v36c0 4 9 8 20 8s20-4 20-8V14" {...n} /><path d="M12 32v18c0 4 9 8 20 8s20-4 20-8V32c0 4-9 7-20 7s-20-3-20-7z" {...c} /><ellipse cx="32" cy="14" rx="20" ry="7" {...n} /></>,
  'C3.3': <><path d="M8 54V8l48 46z" {...c} /><path d="M8 44h10v10" {...n} /><path d="M43 54a14 14 0 0 1 3-10" {...n} stroke="var(--maiz)" strokeWidth="4" /></>,
  'C3.4': <><path d="M8 8h48v48H8z" {...c} /><circle cx="32" cy="32" r="17" fill="var(--card)" /></>,
  'C3.5': <><path d="M32 6l24 13v26L32 58 8 45V19z" {...n} /><path d="M32 32l24-13v26L32 58z" {...c} /><path d="M32 6l24 13-24 13L8 19z" {...m} /></>,
  'C4.1': <><path d="M10 10h44v44H10z" {...c} /><g fill="currentColor"><circle cx="21" cy="21" r="2.5" /><circle cx="43" cy="21" r="2.5" /><circle cx="32" cy="32" r="2.5" /><circle cx="21" cy="43" r="2.5" /><circle cx="43" cy="43" r="2.5" /></g></>,
  'C4.2': <><path d="M8 10h48v13H8z" {...c} /><path d="M8 23h48v31H8zM24 10v44M40 10v44M8 38.5h48" {...n} /></>,
  'C4.3': <><path d="M6 46a26 26 0 0 1 52 0z" {...n} /><path d="M32 46V20a26 26 0 0 1 26 26z" {...c} /><path d="M32 46l12-15" strokeWidth="4" /><circle cx="32" cy="46" r="4" {...m} /></>,
  'C4.4': <><path d="M8 6v48h50" {...n} /><path d="M14 44l12-14 12 7 16-24" {...n} stroke="var(--t)" strokeWidth="4.5" /><g {...m}><circle cx="26" cy="30" r="3.5" /><circle cx="38" cy="37" r="3.5" /><circle cx="54" cy="13" r="3.5" /></g></>,
  'C4.5': <><circle cx="19" cy="22" r="14" {...n} /><path d="M19 22V8a14 14 0 0 1 14 14z" {...c} /><circle cx="44" cy="43" r="15" {...n} /><path d="M44 28a15 15 0 0 1 0 30z" {...m} /></>,
}

export function DibujoTema({ codigo, className }: { codigo: string; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} style={{ '--t': `var(--${competenciaDe(codigo).toLowerCase()})` } as CSSProperties} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
      {DIBUJOS[codigo]}
    </svg>
  )
}
