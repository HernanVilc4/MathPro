import { Save } from 'lucide-react'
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
import { Campo, Selector } from './bloques'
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
  return (
    <Dialog open onOpenChange={(v) => !v && alCerrar()}>
      <DialogContent className={cn('max-h-[92dvh] overflow-y-auto', ancha ? 'sm:max-w-4xl' : 'sm:max-w-lg')}>
        <DialogHeader>
          <DialogTitle>{titulo}</DialogTitle>
          <DialogDescription className={cn(!descripcion && 'sr-only')} asChild><div>{descripcion ?? titulo}</div></DialogDescription>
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
      <form onSubmit={(e: FormEvent) => { e.preventDefault(); guardar.mutate() }} className="grid gap-4">
        {visibles.map((c) => {
          const opciones = typeof c.opciones === 'function' ? c.opciones(valores) : c.opciones ?? []
          if (c.tipo === 'casilla') {
            return (
              <div key={c.clave}>
                <Label className="flex items-start gap-2.5 font-normal"><Checkbox checked={Boolean(valores[c.clave])} onCheckedChange={(v) => poner(c.clave, v === true)} className="mt-0.5" />{c.etiqueta}</Label>
                {(errores[c.clave] || c.ayuda) && <p className={cn('mt-1 pl-6.5 text-sm', errores[c.clave] ? 'text-destructive' : 'text-muted-foreground')}>{errores[c.clave] ?? c.ayuda}</p>}
              </div>
            )
          }
          if (c.tipo === 'multiple') {
            const elegidos = valores[c.clave] as (string | number)[]
            return (
              <fieldset key={c.clave} className="grid gap-1.5">
                <legend className="mb-1.5 text-sm font-medium">{c.etiqueta}</legend>
                <div className="grid max-h-52 gap-2 overflow-y-auto rounded-lg border p-3">
                  {opciones.map((o) => (
                    <Label key={o.valor} className="flex items-start gap-2.5 font-normal">
                      <Checkbox checked={elegidos.includes(o.valor)} onCheckedChange={(v) => poner(c.clave, v === true ? [...elegidos, o.valor] : elegidos.filter((x) => x !== o.valor))} className="mt-0.5" />{o.texto}
                    </Label>
                  ))}
                  {!opciones.length && <p className="text-sm text-muted-foreground">No hay opciones disponibles.</p>}
                </div>
                {(errores[c.clave] || c.ayuda) && <p className={cn('text-sm', errores[c.clave] ? 'text-destructive' : 'text-muted-foreground')}>{errores[c.clave] ?? c.ayuda}</p>}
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
        {sueltos.length > 0 && <p role="alert" className="rounded-lg bg-peligro-suave p-3 text-sm text-destructive">{sueltos.map(([, m]) => m).join(' ')}</p>}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={alCerrar}>Cancelar</Button>
          <Button type="submit" disabled={guardar.isPending}>{guardar.isPending ? <Girando /> : <Save />} {boton}</Button>
        </DialogFooter>
      </form>
    </Ventana>
  )
}
