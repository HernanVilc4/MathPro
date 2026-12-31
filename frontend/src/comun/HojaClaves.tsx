import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'

import { Isotipo } from './Logo'

const IMPRESION = `
.hoja-claves { display: none }
@media print {
  :root { color-scheme: light !important } /* en oscuro, los márgenes de la hoja saldrían negros */
  body > *:not(.hoja-claves) { display: none !important }
  body { background: #fff !important; overflow: visible !important; pointer-events: auto !important }
  .hoja-claves { display: block; color: #10262b; font-size: 10.5pt; line-height: 1.35; print-color-adjust: exact; -webkit-print-color-adjust: exact }
  @page { size: A4; margin: 12mm }
}
`

/** Contenido que en pantalla no se ve: es lo único que sale al imprimir. */
export const Hoja = ({ children }: { children: ReactNode }) => createPortal(<div className="hoja-claves"><style>{IMPRESION}</style>{children}</div>, document.body)

/**
 * Hoja A4 con un recorte por estudiante. En pantalla no se ve: solo aparece al imprimir.
 * Cada recorte lleva una sola clave, para que nadie reciba la de otra persona.
 */
export function HojaClaves({ creados }: { creados: { codigo: string; nombre: string; clave_temporal: string }[] }) {
  return (
    <Hoja>
      <p style={{ margin: '0 0 5mm' }}><strong>Claves temporales de MathPro.</strong> Recorta y entrega cada una en persona. Destruye las que sobren.</p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
        {creados.map((c) => (
          <div key={c.codigo} style={{ border: '1px dashed #6a8086', padding: '4.5mm 5mm', breakInside: 'avoid', display: 'grid', gap: '2.5mm', alignContent: 'start' }}>
            <div style={{ display: 'flex', gap: '3mm', alignItems: 'center' }}><Isotipo className="size-7" /><strong style={{ fontSize: '12pt', lineHeight: 1.2 }}>{c.nombre}</strong></div>
            <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', columnGap: '4mm', alignItems: 'baseline' }}>
              <span>Usuario</span><code style={{ fontSize: '13pt', fontWeight: 700 }}>{c.codigo}</code>
              <span>Clave</span><code style={{ fontSize: '13pt', fontWeight: 700 }}>{c.clave_temporal}</code>
            </div>
            <span style={{ fontSize: '9pt' }}>Úsala una sola vez: al entrar crearás tu propia contraseña. No la compartas.</span>
          </div>
        ))}
      </div>
    </Hoja>
  )
}
