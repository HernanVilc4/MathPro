import { CircleAlert, X } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/components/ui/dialog'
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
  /** Comparte la fila con el campo vecino si caben los dos. Los números y las fechas ya lo hacen. */
  mitad?: boolean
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

/** El pie es un `DialogFooter` dentro de `children`: aquí toma la línea superior de borde a borde. */
export function Ventana({ titulo, descripcion, alCerrar, children, ancha }: { titulo: string; descripcion?: ReactNode; alCerrar: () => void; children: ReactNode; ancha?: boolean }) {
  // Sin un botón propio, Radix no sabe a dónde devolver el foco al cerrar. Si el de origen ya no existe (una fila que se quitó), va al contenido.
  const [antes] = useState(() => document.activeElement as HTMLElement | null)
  return (
    <Dialog open onOpenChange={(v) => !v && alCerrar()}>
      <DialogContent onCloseAutoFocus={() => (antes?.isConnected ? antes : document.getElementById('contenido'))?.focus()} showCloseButton={false} className={cn('max-h-[92dvh] gap-0 overflow-y-auto border-3 p-0 text-base', ancha ? 'sm:max-w-170' : 'sm:max-w-140')}>
        <DialogTitle className="pt-6.5 pr-17 pl-6 text-[1.4rem] leading-7.5">{titulo}</DialogTitle>
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 px-6 pt-2 pb-5.5 **:data-[slot=dialog-footer]:mx-[-1.5rem]! **:data-[slot=dialog-footer]:mt-1.5! **:data-[slot=dialog-footer]:mb-[-1.375rem]! **:data-[slot=dialog-footer]:gap-2.5! **:data-[slot=dialog-footer]:bg-transparent! **:data-[slot=dialog-footer]:px-6! **:data-[slot=dialog-footer]:py-4!">
          <DialogDescription className={cn('text-base', !descripcion && 'sr-only')} asChild><div>{descripcion ?? titulo}</div></DialogDescription>
          {children}
        </div>
        {/* Va al final para que el foco empiece en el primer campo. */}
        <DialogClose asChild><Button variant="ghost" size="icon" aria-label="Cerrar" className="absolute top-5 right-3.5"><X className="size-6" /></Button></DialogClose>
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
  exito?: string | ((r: R) => string)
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
        <div className="flex flex-wrap gap-x-3.5 gap-y-4">
        {visibles.map((c) => {
          const opciones = typeof c.opciones === 'function' ? c.opciones(valores) : c.opciones ?? []
          if (c.tipo === 'casilla') {
            return (
              <div key={c.clave} className="basis-full">
                <Label className="min-h-11 gap-3 text-base font-normal"><Checkbox checked={Boolean(valores[c.clave])} onCheckedChange={(v) => poner(c.clave, v === true)} />{c.etiqueta}</Label>
                <Detalle error={errores[c.clave]} ayuda={c.ayuda} className="pl-9" />
              </div>
            )
          }
          if (c.tipo === 'multiple') {
            const elegidos = valores[c.clave] as (string | number)[]
            return (
              <fieldset key={c.clave} className="min-w-0 basis-full border-2 border-input px-3.5 pb-2">
                <legend className="px-1.5 text-sm leading-snug font-semibold">{c.etiqueta}</legend>
                <div className="max-h-56 overflow-y-auto">
                  {opciones.map((o) => (
                    <Label key={o.valor} className="min-h-11 gap-3 py-1.5 text-base font-normal">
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
            <Campo key={c.clave} etiqueta={c.opcional ? `${c.etiqueta} (opcional)` : c.etiqueta} error={errores[c.clave]} ayuda={c.ayuda} className={cn('min-w-0 grow', c.mitad || ['numero', 'fecha', 'fechahora'].includes(c.tipo ?? '') ? 'basis-50' : 'basis-full')}>
              {(p) => {
                const comun = { ...p, required: !c.opcional, value: String(valores[c.clave] ?? '') }
                if (c.tipo === 'lista') {
                  return <Selector {...comun} onChange={(e) => poner(c.clave, e.target.value)}><option value="">{c.opcional ? 'Ninguno' : 'Elige…'}</option>{opciones.map((o) => <option key={o.valor} value={o.valor}>{o.texto}</option>)}</Selector>
                }
                if (c.tipo === 'area') return <Textarea {...comun} rows={4} onChange={(e) => poner(c.clave, e.target.value)} />
                if (c.tipo === 'archivo') {
                  const elegido = valores[c.clave]
                  return (
                    // El campo real cubre el recuadro: el navegador ya sabe recibir un archivo arrastrado.
                    <div className="relative grid min-h-26 content-center gap-1 border-2 border-dashed border-input px-3 text-center has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ring has-aria-invalid:border-3 has-aria-invalid:border-aviso">
                      <p className="font-bold break-words">{elegido instanceof File ? elegido.name : 'Elegir archivo'}</p>
                      <p className="text-muted-foreground">{elegido instanceof File ? 'Toca para cambiarlo' : 'o arrástralo hasta aquí'}</p>
                      <input {...p} type="file" required={!c.opcional} accept={c.acepta} onChange={(e) => poner(c.clave, e.target.files?.[0] ?? '')} className="absolute inset-0 size-full cursor-pointer opacity-0" />
                    </div>
                  )
                }
                return <Input {...comun} type={TIPO_INPUT[c.tipo ?? ''] ?? 'text'} step={c.tipo === 'numero' ? 'any' : undefined} onChange={(e) => poner(c.clave, e.target.value)} />
              }}
            </Campo>
          )
        })}
        </div>
        {sueltos.length > 0 && <p role="alert" className="flex items-start gap-2 bg-aviso-suave p-3 font-semibold text-aviso"><CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />{sueltos.map(([, m]) => m).join(' ')}</p>}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={alCerrar}>Cancelar</Button>
          <Button type="submit" disabled={guardar.isPending}>{guardar.isPending && <Girando />} {boton}</Button>
        </DialogFooter>
      </form>
    </Ventana>
  )
}
