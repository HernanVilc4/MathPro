import { Eye, EyeOff } from 'lucide-react'
import { useId, type ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

/** Lee «3.5», «3,5», «7/2», «S/ 12.50» o «36 %». Devuelve NaN si no es un número. */
export function leer(texto: string) {
  const limpio = texto.replace(/s\/\.?|[%\s]/gi, '').replace('−', '-').replace(',', '.')
  const fraccion = /^(-?[\d.]+)\/([\d.]+)$/.exec(limpio)
  if (fraccion) return Number(fraccion[1]) / Number(fraccion[2])
  return limpio ? Number(limpio) : NaN
}
export const vale = (texto: string, esperado: number) => Math.abs(leer(texto) - esperado) < 0.006

export function Campo({ etiqueta, valor, ejemplo, alCambiar }: { etiqueta: string; valor: string; ejemplo?: string; alCambiar: (v: string) => void }) {
  const id = useId()
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-base leading-5.5 font-bold">{etiqueta}</label>
      <Input id={id} value={valor} placeholder={ejemplo && `Ejemplo: ${ejemplo}`} autoComplete="off" maxLength={40} onChange={(e) => alCambiar(e.target.value)} />
    </div>
  )
}

/** Primero se predice; el resultado solo se muestra cuando la persona decide revelarlo. */
export function Resultado({ visto, alCambiar, children }: { visto: boolean; alCambiar: (visto: boolean) => void; children: ReactNode }) {
  return (
    <div className="grid gap-4">
      <Button variant="outline" size="lg" className="w-full border-portada-texto text-portada-texto" aria-expanded={visto} onClick={() => alCambiar(!visto)}>
        {visto ? <EyeOff /> : <Eye />} {visto ? 'Ocultar resultado' : 'Revelar resultado'}
      </Button>
      <div aria-live="polite" className="grid gap-3.5">{visto && children}</div>
    </div>
  )
}

export const OCULTA = 'Escribe tu respuesta con el resultado oculto: la idea es que lo calcules tú.'
