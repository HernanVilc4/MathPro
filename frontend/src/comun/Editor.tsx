import { CircleAlert } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { api } from '@/lib/api'
import { useAccion } from '@/lib/datos'
import { cn } from '@/lib/utils'
import { Campo, Detalle, Selector } from './bloques'
import { Girando } from './estados'

export interface Opcion { valor: string | number; texto: string }
export type Valores = Record<string, unknown>
export interface CampoDef {
  clave: string
  etiqueta: string
  tipo?: 'texto' | 'numero' | 'fecha' | 'fechahora' | 'area' | 'lista' | 'casilla' | 'multiple' | 'archivo' | 'url'
  opciones?: Opcion[] | ((v: Valores) => Opcion[])
  ayuda?: ReactNode
  opcional?: boolean
  acepta?: string
  /** El campo solo aparece, y solo se envía, cuando se cumple. */
  si?: (v: Valores) => boolean
}

const TIPO_INPUT: Record<string, string> = { numero: 'number', fecha: 'date', fechahora: 'datetime-local', url: 'url' }
/** datetime-local trabaja con la hora del equipo y la API con instantes. */
const aLocal = (iso: unknown) => {
  if (!iso) return ''
  const d = new Date(String(iso))
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

export function Ventana({ titulo, descripcion, alCerrar, children, ancha }: { titulo: string; descripcion?: ReactNode; alCerrar: () => void; children: ReactNode; ancha?: boolean }) {
  // Sin un botón propio, Radix no sabe a dónde devolver el foco al cerrar. Si el de origen ya no existe (una fila que se quitó), va al contenido.
  const [antes] = useState(() => document.activeElement as HTMLElement | null)
  return (
    <Dialog open onOpenChange={(v) => !v && alCerrar()}>
      <DialogContent onCloseAutoFocus={() => (antes?.isConnected ? antes : document.getElementById('contenido'))?.focus()} className={cn('max-h-[92dvh] gap-5 overflow-y-auto p-5 text-base sm:p-6', ancha ? 'sm:max-w-4xl' : 'sm:max-w-lg')}>
        <DialogHeader>
          <DialogTitle>{titulo}</DialogTitle>
          <DialogDescription className={cn('text-base', !descripcion && 'sr-only')} asChild><div>{descripcion ?? titulo}</div></DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  )
}

/** Formulario en ventana para crear (POST) o editar (PATCH) un registro de la API. */
export function Editor<R = unknown>({ titulo, descripcion, campos, inicial = {}, ruta, id, fijo, refresca, exito = 'Cambios guardados', boton = 'Guardar', alCerrar, alGuardar }: {
  titulo: string
  descripcion?: ReactNode
  campos: CampoDef[]
  inicial?: object
  ruta: string
  id?: number
  /** Datos que se envían sin mostrarse. */
  fijo?: Valores
  refresca: string[]
  exito?: string
  boton?: string
  alCerrar: () => void
  alGuardar?: (r: R) => void
}) {
  const [valores, setValores] = useState<Valores>(() => Object.fromEntries(campos.map((c) => {
    const v = (inicial as Valores)[c.clave]
    return [c.clave, c.tipo === 'fechahora' ? aLocal(v) : v ?? (c.tipo === 'casilla' ? false : c.tipo === 'multiple' ? [] : '')]
  })))
  const visibles = campos.filter((c) => !c.si || c.si(valores))
  const guardar = useAccion(() => {
    const cuerpo: Valores = { ...fijo }
    for (const c of visibles) {
      const v = valores[c.clave]
      if (c.tipo === 'fechahora') cuerpo[c.clave] = v ? new Date(String(v)).toISOString() : null
      else if (v === '' && ['numero', 'fecha', 'lista'].includes(c.tipo ?? '')) cuerpo[c.clave] = null
      else cuerpo[c.clave] = v
    }
    let envio: unknown = cuerpo
    if (campos.some((c) => c.tipo === 'archivo')) {
      const f = new FormData()
      for (const [c, v] of Object.entries(cuerpo)) if (v !== null && v !== '') f.append(c, v instanceof File ? v : String(v))
      envio = f
    }
    return id ? api.patch<R>(`${ruta}/${id}`, envio) : api.post<R>(ruta, envio)
  }, { exito, refresca, silenciarValidacion: true, alTerminar: (r) => { alGuardar?.(r); alCerrar() } })
  const errores = guardar.error?.campos ?? {}
  const sueltos = Object.entries(errores).filter(([c]) => !visibles.some((v) => v.clave === c))
  const poner = (clave: string, v: unknown) => setValores((a) => ({ ...a, [clave]: v }))

  return (
    <Ventana titulo={titulo} descripcion={descripcion} alCerrar={alCerrar}>
      <form onSubmit={(e: FormEvent) => { e.preventDefault(); guardar.mutate() }} className="grid min-w-0 gap-4">
        {visibles.map((c) => {
          const opciones = typeof c.opciones === 'function' ? c.opciones(valores) : c.opciones ?? []
          if (c.tipo === 'casilla') {
            return (
              <div key={c.clave}>
                <Label className="min-h-11 gap-3 text-base font-normal"><Checkbox checked={Boolean(valores[c.clave])} onCheckedChange={(v) => poner(c.clave, v === true)} />{c.etiqueta}</Label>
                <Detalle error={errores[c.clave]} ayuda={c.ayuda} className="pl-9" />
              </div>
            )
          }
          if (c.tipo === 'multiple') {
            const elegidos = valores[c.clave] as (string | number)[]
            return (
              <fieldset key={c.clave} className="grid gap-1.5">
                <legend className="mb-1.5 text-sm leading-snug font-semibold">{c.etiqueta}</legend>
                <div className="max-h-56 overflow-y-auto border-2 border-input px-3">
                  {opciones.map((o) => (
                    <Label key={o.valor} className="min-h-11 gap-3 py-1.5 text-base font-normal not-first:border-t">
                      <Checkbox checked={elegidos.includes(o.valor)} onCheckedChange={(v) => poner(c.clave, v === true ? [...elegidos, o.valor] : elegidos.filter((x) => x !== o.valor))} />{o.texto}
                    </Label>
                  ))}
                  {!opciones.length && <p className="py-2.5 text-muted-foreground">No hay opciones disponibles.</p>}
                </div>
                <Detalle error={errores[c.clave]} ayuda={c.ayuda} />
              </fieldset>
            )
          }
          return (
            <Campo key={c.clave} etiqueta={c.opcional ? `${c.etiqueta} (opcional)` : c.etiqueta} error={errores[c.clave]} ayuda={c.ayuda}>
              {(p) => {
                const comun = { ...p, required: !c.opcional, value: String(valores[c.clave] ?? '') }
                if (c.tipo === 'lista') {
                  return <Selector {...comun} onChange={(e) => poner(c.clave, e.target.value)}><option value="">{c.opcional ? 'Ninguno' : 'Elige…'}</option>{opciones.map((o) => <option key={o.valor} value={o.valor}>{o.texto}</option>)}</Selector>
                }
                if (c.tipo === 'area') return <Textarea {...comun} rows={4} onChange={(e) => poner(c.clave, e.target.value)} />
                if (c.tipo === 'archivo') return <Input {...p} type="file" required={!c.opcional} accept={c.acepta} onChange={(e) => poner(c.clave, e.target.files?.[0] ?? '')} />
                return <Input {...comun} type={TIPO_INPUT[c.tipo ?? ''] ?? 'text'} step={c.tipo === 'numero' ? 'any' : undefined} onChange={(e) => poner(c.clave, e.target.value)} />
              }}
            </Campo>
          )
        })}
        {sueltos.length > 0 && <p role="alert" className="flex items-start gap-2 bg-aviso-suave p-3 font-semibold text-aviso"><CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />{sueltos.map(([, m]) => m).join(' ')}</p>}
        <DialogFooter className="mx-0 mb-0 gap-2.5 bg-transparent p-0 pt-4">
          <Button type="button" variant="outline" onClick={alCerrar}>Cancelar</Button>
          <Button type="submit" disabled={guardar.isPending}>{guardar.isPending && <Girando />} {boton}</Button>
        </DialogFooter>
      </form>
    </Ventana>
  )
}
