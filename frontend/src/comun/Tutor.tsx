import { ArrowLeft, ArrowRight, MessageCircleQuestion, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'
import { api } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import type { Desempeno } from '@/lib/tipos'
import { cn } from '@/lib/utils'
import { Texto } from './Texto'
import { ErrorCarga, Girando } from './estados'
import { useUsuario } from './sesion'

interface Conversacion {
  activo: boolean
  modo: 'ia' | 'reglas'
  sugerencias: string[]
  mensajes: { pregunta: string; respuesta: string; modo: string; fecha: string }[]
}
interface Respuesta { texto: string; modo: 'ia' | 'reglas'; aviso: string | null; sugerencias: string[] }
interface Mensaje { mio: boolean; texto: string; modo?: string; aviso?: string | null }

function Chat({ desempeno, ejercicio }: { desempeno: Desempeno; ejercicio?: number }) {
  const { data, error, refetch } = useDatos<Conversacion>(`/mi/tutor?desempeno=${desempeno.codigo}`)
  const [nuevos, setNuevos] = useState<Mensaje[]>([])
  const [texto, setTexto] = useState('')
  const fin = useRef<HTMLDivElement>(null)
  const preguntar = useAccion(
    (pregunta: string) => api.post<Respuesta>('/mi/tutor/preguntar', { desempeno: desempeno.codigo, texto: pregunta, ejercicio }),
    { alTerminar: (r) => setNuevos((n) => [...n, { mio: false, ...r }]) },
  )
  useEffect(() => { fin.current?.scrollIntoView({ block: 'end' }) }, [nuevos, data])
  const enviar = (pregunta: string) => {
    if (!pregunta.trim() || preguntar.isPending) return
    setNuevos((n) => [...n, { mio: true, texto: pregunta }])
    setTexto('')
    preguntar.mutate(pregunta)
  }
  if (error) return <ErrorCarga error={error} reintentar={refetch} />
  if (!data) return null
  const mensajes = [...data.mensajes.flatMap((m): Mensaje[] => [{ mio: true, texto: m.pregunta }, { mio: false, texto: m.respuesta, modo: m.modo }]), ...nuevos]
  return (
    <>
      <div tabIndex={0} role="group" aria-label="Conversación" className="grid flex-1 content-start gap-3.5 overflow-y-auto px-5 py-4.5 text-base focus-visible:-outline-offset-3" aria-live="polite">
        <p className="text-[0.95rem] text-muted-foreground">{!mensajes.length && `Pregúntame sobre ${desempeno.nombre.toLowerCase()}. `}Te doy pistas y explico pasos. No resuelvo el ejercicio por ti.</p>
        {mensajes.map((m, i) => (
          <div key={i} className={cn('max-w-[88%] min-w-0 px-4 py-3 break-words', m.mio ? 'justify-self-end bg-petroleo text-white' : 'justify-self-start border bg-card')}>
            {m.mio ? m.texto : <Texto>{m.texto}</Texto>}
            {!m.mio && <p className="mt-2 text-[0.8rem] leading-4.5 text-muted-foreground">{m.modo === 'ia' ? 'Respuesta con inteligencia artificial: puede equivocarse' : 'Respuesta guiada, sin IA'}{m.aviso && ` · ${m.aviso}`}</p>}
          </div>
        ))}
        {preguntar.isPending && <p className="flex items-center gap-2 text-muted-foreground"><Girando /> Pensando…</p>}
        <div ref={fin} />
      </div>
      <div className="grid gap-3 border-t-3 border-foreground px-5 pt-3.5 pb-5">
        <div className="flex flex-wrap gap-2">
          {data.sugerencias.map((s) => <Button key={s} size="sm" variant="outline" disabled={preguntar.isPending} onClick={() => enviar(s)}>{s}</Button>)}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); enviar(texto) }} className="flex gap-2">
          <Textarea
            className="max-h-32 min-h-13 resize-none py-3"
            aria-label="Tu pregunta" placeholder="Escribe tu duda" maxLength={500} rows={1} value={texto} onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviar(texto) } }}
          />
          <Button type="submit" size="icon" className="h-auto w-13" aria-label="Enviar" disabled={!texto.trim() || preguntar.isPending}><ArrowRight /></Button>
        </form>
        <p className="text-[0.8rem] leading-4.5 text-muted-foreground">No escribas datos personales. La conversación se guarda para que puedas retomarla.</p>
      </div>
    </>
  )
}

/** Con un ejercicio y pantalla ancha queda al lado, sin tapar ni bloquear la respuesta. */
export function Tutor({ desempeno, ejercicio }: { desempeno: Desempeno; ejercicio?: number }) {
  const { tutor_activo } = useUsuario()
  const [alLado, setAlLado] = useState(false)
  if (!tutor_activo) return null
  return (
    <Sheet modal={!alLado} onOpenChange={(abre) => { if (abre) setAlLado(ejercicio !== undefined && matchMedia('(min-width: 80rem)').matches) }}>
      <SheetTrigger asChild><Button variant="outline" data-tutor><MessageCircleQuestion /> Preguntar al tutor</Button></SheetTrigger>
      <SheetContent showCloseButton={false} onInteractOutside={(e) => { if (alLado) e.preventDefault() }} className="gap-0 bg-background text-base data-[side=right]:w-full data-[side=right]:border-l-0 data-[side=right]:border-foreground data-[side=right]:sm:max-w-md data-[side=right]:xl:border-l-3">
        <div className="flex items-center gap-2 bg-petroleo px-5 pt-7 pb-3.5 text-white sm:pt-3.5">
          <SheetClose asChild><Button variant="ghost" size="icon" aria-label="Cerrar el tutor" className={cn('-ml-2.5 hover:bg-white/10 hover:text-white focus-visible:outline-maiz dark:hover:bg-white/10', alLado && 'order-1 -mr-2.5 ml-auto')}>{alLado ? <X className="size-6.5" /> : <ArrowLeft className="size-6.5" />}</Button></SheetClose>
          <div className="min-w-0">
            <SheetTitle className="text-2xl leading-7.5 font-black tracking-tight text-white">Tutor</SheetTitle>
            <SheetDescription className="text-white">{desempeno.codigo} {desempeno.nombre}</SheetDescription>
          </div>
        </div>
        <Chat key={`${desempeno.codigo}-${ejercicio}`} desempeno={desempeno} ejercicio={ejercicio} />
      </SheetContent>
    </Sheet>
  )
}
