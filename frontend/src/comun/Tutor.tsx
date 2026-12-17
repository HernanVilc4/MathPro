import { MessageCircleQuestion, SendHorizontal } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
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
      <div className="grid flex-1 content-start gap-3 overflow-y-auto px-4" aria-live="polite">
        {!mensajes.length && <p className="rounded-lg bg-muted p-3 text-sm">Pregúntame sobre {desempeno.nombre.toLowerCase()}. Te doy pistas y explico pasos; no resuelvo el ejercicio por ti.</p>}
        {mensajes.map((m, i) => (
          <div key={i} className={cn('max-w-[88%] rounded-xl px-3.5 py-2.5 text-sm', m.mio ? 'justify-self-end bg-primary text-primary-foreground' : 'justify-self-start bg-muted')}>
            {m.mio ? m.texto : <Texto>{m.texto}</Texto>}
            {!m.mio && <p className="mt-2 text-xs text-muted-foreground">{m.modo === 'ia' ? 'Respuesta con inteligencia artificial: puede equivocarse' : 'Respuesta guiada, sin IA'}{m.aviso && ` · ${m.aviso}`}</p>}
          </div>
        ))}
        {preguntar.isPending && <p className="flex items-center gap-2 text-sm text-muted-foreground"><Girando /> Pensando…</p>}
        <div ref={fin} />
      </div>
      <div className="grid gap-3 border-t p-4">
        <div className="flex flex-wrap gap-1.5">
          {data.sugerencias.map((s) => <Button key={s} size="sm" variant="outline" disabled={preguntar.isPending} onClick={() => enviar(s)}>{s}</Button>)}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); enviar(texto) }} className="flex items-end gap-2">
          <Textarea
            aria-label="Tu pregunta" placeholder="Escribe tu duda" maxLength={500} rows={2} value={texto} onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviar(texto) } }}
          />
          <Button type="submit" size="icon" aria-label="Enviar" disabled={!texto.trim() || preguntar.isPending}><SendHorizontal /></Button>
        </form>
        <p className="text-xs text-muted-foreground">No escribas datos personales. La conversación se guarda para que puedas retomarla.</p>
      </div>
    </>
  )
}

export function Tutor({ desempeno, ejercicio }: { desempeno: Desempeno; ejercicio?: number }) {
  const { tutor_activo } = useUsuario()
  if (!tutor_activo) return null
  return (
    <Sheet>
      <SheetTrigger asChild><Button variant="outline"><MessageCircleQuestion /> Preguntar al tutor</Button></SheetTrigger>
      <SheetContent className="flex w-full flex-col gap-3 sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Tutor de matemática</SheetTitle>
          <SheetDescription>{desempeno.codigo} · {desempeno.nombre}</SheetDescription>
        </SheetHeader>
        <Chat key={`${desempeno.codigo}-${ejercicio}`} desempeno={desempeno} ejercicio={ejercicio} />
      </SheetContent>
    </Sheet>
  )
}
