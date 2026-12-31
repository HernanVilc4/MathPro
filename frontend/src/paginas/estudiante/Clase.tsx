import { ArrowRight, Check, Hand, Lightbulb, Pause, Presentation } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Enunciado, Respuesta, respondida, type Valor } from '@/comun/Respuesta'
import { Reflexion } from '@/comun/Reflexion'
import { Solucion } from '@/comun/Solucion'
import { Texto } from '@/comun/Texto'
import { BOTON_PORTADA, Encabezado, Portada, Toca } from '@/comun/bloques'
import { Datos, Girando, Vacio } from '@/comun/estados'
import { api } from '@/lib/api'
import { refrescar, useAccion } from '@/lib/datos'
import { num } from '@/lib/formato'
import type { DatosReflexion, Ejercicio } from '@/lib/tipos'
import { cn } from '@/lib/utils'
import { useClase, type MiClase } from './claseVivo'

const ESTADOS: Record<Ejercicio['estado'], string> = {
  pendiente: 'Por resolver', primer_intento: 'Correcto a la primera', con_ayuda: 'Lo corrigieron', no_resuelto: 'Por repasar',
}

function Ayuda({ clase }: { clase: MiClase }) {
  const pedir = useAccion((pide: boolean) => api.post('/mi/clase/ayuda', { pide }), {
    refresca: ['/mi/clase'], alTerminar: (_, pide) => { if (pide) toast.success('Tu docente ya lo sabe') },
  })
  return (
    <Button variant="outline" className="text-base" aria-pressed={clase.ayuda} disabled={pedir.isPending} onClick={() => pedir.mutate(!clase.ayuda)}>
      {pedir.isPending ? <Girando /> : <Hand />} {clase.ayuda ? 'Ayuda pedida. Ya no la necesito' : 'Pedir ayuda a mi docente'}
    </Button>
  )
}

/** Abre en el servidor la práctica de la clase o la pregunta de salida, la que toque. */
function Entrar({ children, ...resto }: React.ComponentProps<typeof Button>) {
  const navegar = useNavigate()
  const abrir = useAccion(() => api.post<{ practica: number }>('/mi/clase/practica'), {
    refresca: ['/mi/clase'], alTerminar: (r) => navegar(`/practicas/${r.practica}`),
  })
  return <Button {...resto} disabled={abrir.isPending} onClick={() => abrir.mutate()}>{children} {abrir.isPending ? <Girando /> : <ArrowRight />}</Button>
}

interface RespuestaEquipo { correcta: boolean; mensaje: string; reflexion?: DatosReflexion; ejercicio: Ejercicio }

function Resolver({ e, turno, resultado, alResponder }: { e: Ejercicio; turno: string | null; resultado: RespuestaEquipo | null; alResponder: (r: RespuestaEquipo | null) => void }) {
  const [valor, setValor] = useState<Valor>({ alternativa: null, valor: '' })
  const [pensado, setPensado] = useState(false)
  const aviso = useRef<HTMLDivElement>(null)
  const responder = useAccion(() => api.post<RespuestaEquipo>(`/mi/clase/ejercicios/${e.id}/responder`, { ...valor, vistos: e.intentos.length }), {
    alTerminar: (r) => { setPensado(false); alResponder(r); void refrescar('/mi/clase') },
  })
  useEffect(() => { if (resultado) aviso.current?.focus() }, [resultado])
  const cerrado = e.estado !== 'pendiente'
  const pensando = Boolean(resultado?.reflexion) && !pensado
  return (
    <>
      <Portada aria-label="Enunciado">
        {turno && !cerrado && <p className="mb-3 text-lg">Le toca responder a <strong>{turno}</strong>. Conversen antes.</p>}
        <Enunciado pregunta={e} />
      </Portada>
      <div className="grid max-w-2xl gap-5 pt-6">
        {resultado && (
          <div ref={aviso} tabIndex={-1} role="status" className={cn('p-4.5 text-lg font-bold', resultado.correcta ? 'bg-exito-suave text-exito' : 'bg-aviso-suave text-aviso')}>{resultado.mensaje}</div>
        )}
        {resultado?.reflexion && <Reflexion enEquipo datos={resultado.reflexion} alElegir={() => setPensado(true)} />}
        {!pensando && e.pistas.map((p) => <div key={p} className="flex gap-2.5 bg-aviso-suave p-4.5"><Lightbulb className="mt-0.5 size-5.5 shrink-0" aria-hidden /><Texto className="min-w-0 flex-1">{`**Pista:** ${p}`}</Texto></div>)}
        <form className="grid gap-5" onSubmit={(ev) => { ev.preventDefault(); if (respondida(valor)) responder.mutate(undefined, { onError: () => void refrescar('/mi/clase') }) }}>
          <Respuesta
            pregunta={e} valor={valor} bloqueada={cerrado || pensando || responder.isPending} correcta={resultado ? resultado.correcta : undefined}
            descartadas={e.intentos.filter((i) => !i.es_correcta).map((i) => i.alternativa)} alCambiar={(v) => { setValor(v); if (resultado) alResponder(null) }}
          />
          {!cerrado && <Button type="submit" size="lg" className="h-15" disabled={!respondida(valor) || responder.isPending || Boolean(resultado)}>{responder.isPending ? <Girando /> : <Check />} Responder por el equipo</Button>}
        </form>
        {cerrado && !pensando && e.solucion && <Solucion solucion={e.solucion} />}
      </div>
    </>
  )
}

function Equipo({ equipo }: { equipo: NonNullable<MiClase['equipo']> }) {
  const [resultado, setResultado] = useState<RespuestaEquipo | null>(null)
  const { ejercicios } = equipo
  const pendiente = ejercicios.find((e) => e.estado === 'pendiente')
  // Lo recién respondido sigue a la vista hasta tocar «Siguiente», aunque el equipo ya vaya por otro.
  const visto = resultado && resultado.ejercicio.estado !== 'pendiente' ? resultado.ejercicio : null
  const actual = visto ?? pendiente
  const resueltos = ejercicios.filter((e) => e.estado !== 'pendiente' && e.id !== visto?.id)
  const vigente = resultado && actual && resultado.ejercicio.id === actual.id && resultado.ejercicio.intentos.length === actual.intentos.length ? resultado : null
  return (
    <>
      <p className="mb-5 text-lg">Equipo {equipo.numero}: <strong>{equipo.integrantes.map((i) => (i.yo ? `${i.nombre} (tú)` : i.nombre)).join(', ')}</strong></p>
      {actual
        ? (
          <>
            <p className="mb-8 font-bold">Ejercicio {actual.orden} de {ejercicios.length}</p>
            <Resolver key={actual.id} e={vigente?.ejercicio ?? actual} turno={equipo.turno} resultado={vigente} alResponder={setResultado} />
            {visto && <Button size="lg" className="mt-6 h-15 w-full max-w-105 justify-between" onClick={() => { setResultado(null); document.getElementById('contenido')?.scrollIntoView() }}>{pendiente ? 'Siguiente ejercicio' : 'Ver cómo nos fue'} <ArrowRight /></Button>}
          </>
        )
        : (
          <Portada>
            <h2 className="text-3xl font-black tracking-tight lg:text-5xl">¡Terminaron!</h2>
            <p className="mt-2.5 text-lg">La nota del equipo va en <strong>{num(equipo.nota)} de 20</strong>. Tu docente la confirma al cerrar la clase.</p>
          </Portada>
        )}
      {resueltos.length > 0 && (
        <section className="mt-9">
          <h2 className="mb-2 text-xl font-extrabold">Lo que ya resolvieron</h2>
          {resueltos.map((e) => (
            <details key={e.id} className="border-t-2 border-foreground py-1">
              <summary className="cursor-pointer py-2.5 font-bold">Ejercicio {e.orden}: {ESTADOS[e.estado].toLowerCase()}</summary>
              <div className="grid max-w-2xl gap-4 pb-5"><Texto>{e.enunciado}</Texto>{e.solucion && <Solucion solucion={e.solucion} />}</div>
            </details>
          ))}
        </section>
      )}
    </>
  )
}

function Vista({ clase: c }: { clase: MiClase }) {
  if (!c.presente) return <Vacio titulo="Tu clase ya empezó" icono={Presentation}>Todavía figuras como ausente. Si ya llegaste, pide a tu docente que te marque presente.</Vacio>
  if (c.diagnostico_pendiente) {
    return (
      <Vacio titulo="Aún te falta tu diagnóstico" icono={Presentation}>
        <p className="mb-4">{c.modo === 'equipos' ? 'Hoy trabaja desde el celular de otra persona de tu equipo: la nota también es tuya. Después rinde tu diagnóstico.' : 'Avisa a tu docente y ríndelo primero.'}</p>
        <Button asChild><Link to="/evaluaciones">Ir al examen diagnóstico</Link></Button>
      </Vacio>
    )
  }
  return (
    <>
      {c.salida && (
        <div className="mb-7">
          <Toca sobre="Antes de irte" titulo="Pregunta de salida" detalle="Tres ejercicios, tú solo y sin pistas. Así tu docente sabe qué repasar.">
            <Entrar size="lg" className={BOTON_PORTADA}>Responder</Entrar>
          </Toca>
        </div>
      )}
      {c.modo === 'individual' && !c.salida && (
        <Toca sobre="Clase de hoy" titulo={c.desempeno.nombre} detalle={c.practica_terminada ? 'Ya terminaste tus ejercicios. Espera a tu docente.' : 'Resuelve a tu ritmo. Tu docente ve cómo vas y puede ayudarte.'}>
          <Entrar size="lg" className={BOTON_PORTADA}>{c.practica_terminada ? 'Ver mis respuestas' : c.practica ? 'Continuar' : 'Empezar'}</Entrar>
        </Toca>
      )}
      {c.equipo && !c.salida && <Equipo equipo={c.equipo} />}
      <div className="mt-8"><Ayuda clase={c} /></div>
    </>
  )
}

export default function Clase() {
  const consulta = useClase()
  const clase = consulta.data?.clase
  return (
    <>
      <Encabezado titulo="Clase en vivo">{clase ? `${clase.desempeno.nombre}${clase.docente ? `, con ${clase.docente}` : ''}` : 'Aquí trabajas junto con tu salón.'}</Encabezado>
      <Datos consulta={consulta}>
        {(d) => d.clase
          ? <Vista clase={d.clase} />
          : <Vacio titulo="No hay una clase ahora" icono={Presentation}>Cuando tu docente la empiece, aparecerá aquí. <Link to="/notas" className="underline">Ver mis notas</Link></Vacio>}
      </Datos>
    </>
  )
}

/** En las demás páginas: avisa que hay clase o, dentro de su práctica, deja pedir ayuda. */
export function AvisoClase({ clase: c, enPractica }: { clase: MiClase; enPractica: boolean }) {
  return (
    <div role="status" className="mb-5 flex flex-wrap items-center justify-between gap-3 border-3 border-foreground bg-card p-3.5">
      <p className="flex items-center gap-2.5 font-bold"><Presentation className="size-5.5 shrink-0" aria-hidden />{c.salida ? 'Tu docente abrió la pregunta de salida' : enPractica ? 'Estás en la clase en vivo' : `Tu clase empezó: ${c.desempeno.nombre}`}</p>
      {enPractica && !c.salida ? <Ayuda clase={c} /> : <Button asChild><Link to="/clase">Ir a la clase <ArrowRight /></Link></Button>}
    </div>
  )
}

/** Cubre toda la pantalla: lo escrito a medias sigue detrás. */
export function Pausa() {
  return (
    <div role="alert" className="fixed inset-0 z-60 grid place-content-center justify-items-center gap-4 bg-petroleo p-6 text-center text-white">
      <Pause className="size-16" aria-hidden />
      <p className="font-heading text-4xl font-black [font-stretch:125%]">Mira a tu docente</p>
      <p className="max-w-md text-lg">La clase está en pausa. Lo que escribiste no se pierde.</p>
    </div>
  )
}
