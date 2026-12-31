import { Check, X } from 'lucide-react'

import { buttonVariants } from '@/components/ui/button'
import { Solucion } from '@/comun/Solucion'
import { Texto } from '@/comun/Texto'
import { CodigoDesempeno } from '@/comun/competencias'
import { Datos, Vacio } from '@/comun/estados'
import { useDatos } from '@/lib/datos'
import { fecha, plural } from '@/lib/formato'
import type { DatosVisual, Pagina, Solucion as DatosSolucion } from '@/lib/tipos'
import { cn } from '@/lib/utils'
import { Visual } from '@/visuales/Visual'
import { Etiqueta, FiltroDesempeno, FiltroLista, Paginador, useFiltros } from './comunes'

export interface PasoResuelto { texto: string; pide: boolean; intentos?: number; acerto?: boolean; respuestas?: string[] }
interface Ejercicio {
  id: number; desempeno: string; practica: string; fecha: string; enunciado: string; visual: DatosVisual | null
  estado: string; estado_texto: string; pistas: number
  respuestas: { texto: string; visual: DatosVisual | null; es_correcta: boolean; tipo_error: string | null; hizo: string | null; reflexion: string | null }[]
  pasos: PasoResuelto[]; revisiones: { texto: string; fecha: string }[]; solucion: DatosSolucion
}
const TAMANO = 10

/** «Escribió 12 y 14». Los registros antiguos solo guardaron cuántas veces falló. */
export function fallos({ intentos = 0, acerto, respuestas = [] }: PasoResuelto) {
  const n = acerto ? intentos - 1 : intentos
  if (n < 1) return ''
  return respuestas.length === intentos ? `escribió ${respuestas.slice(0, n).join(' y ')}` : `falló ${plural(n, 'vez', 'veces')}`
}

const Marca = ({ bien }: { bien: boolean }) => bien
  ? <Check className="mt-0.5 size-5 shrink-0 text-exito" aria-label="Correcto" />
  : <X className="mt-0.5 size-5 shrink-0 text-destructive" aria-label="Incorrecto" />

function Pasos({ pasos }: { pasos: PasoResuelto[] }) {
  return (
    <section>
      <h3 className="mb-2.5 text-lg font-bold">Sus pasos</h3>
      <ol className="grid gap-2.5">
        {pasos.map((p, i) => {
          const mal = fallos(p)
          return (
            <li key={i} className={cn('flex gap-3 border-l-3 pl-3', mal ? 'border-l-destructive' : 'border-l-transparent')}>
              <strong className="grid size-7 shrink-0 place-items-center bg-petroleo text-sm text-white tabular-nums">{i + 1}</strong>
              <div className="min-w-0 flex-1">
                <Texto>{p.texto}</Texto>
                {p.pide && (
                  <p className="mt-1 flex gap-2 font-semibold">
                    {p.intentos ? <Marca bien={!!p.acerto} /> : null}
                    <span className="min-w-0 break-words">{!p.intentos ? 'No escribió este paso.' : !mal ? 'Lo calculó bien.' : p.acerto ? `Primero ${mal}; después acertó.` : `No le salió: ${mal}.`}</span>
                  </p>
                )}
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

function Fila({ e }: { e: Ejercicio }) {
  const conPasos = e.pasos.some((p) => p.intentos)
  const malo = e.pasos.findIndex((p) => fallos(p))
  const resumen = malo >= 0
    ? `Se equivocó en el paso ${malo + 1}: ${fallos(e.pasos[malo])}`
    : e.respuestas.length ? null : 'Aún no da su respuesta'
  return (
    <li className="min-w-0">
      <details className="group bg-card">
        <summary className="grid cursor-pointer gap-1.5 p-5 sm:px-6">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.95rem] text-muted-foreground">
            <CodigoDesempeno codigo={e.desempeno} />
            <Etiqueta tono={e.estado === 'no_resuelto' ? 'peligro' : e.estado === 'con_ayuda' ? 'aviso' : e.estado === 'primer_intento' ? 'exito' : 'neutro'}>{e.estado === 'pendiente' ? 'Sin terminar' : e.estado_texto}</Etiqueta>
            {e.revisiones.length > 0 && <Etiqueta>Foto revisada</Etiqueta>}
            <span>{e.practica}, {fecha(e.fecha)}{e.pistas > 0 && `, ${plural(e.pistas, 'pista')}`}</span>
          </span>
          <Texto linea className="line-clamp-2 text-[1.05rem] font-semibold group-open:line-clamp-none">{e.enunciado}</Texto>
          {resumen
            ? <span className="font-bold break-words">{resumen}</span>
            : <span>Respondió: <Texto linea className="font-bold">{e.respuestas[0].texto}</Texto></span>}
          <span className={cn(buttonVariants({ variant: 'outline' }), 'mt-1 justify-self-start')}><span className="group-open:hidden">Ver cómo lo resolvió</span><span className="hidden group-open:inline">Ocultar</span></span>
        </summary>
        <div className="mx-5 grid gap-6 border-t-3 border-foreground py-5 sm:mx-6">
          {e.visual && <Visual datos={e.visual} />}
          {conPasos ? <Pasos pasos={e.pasos} /> : e.pasos.length > 0 && <p className="font-semibold">Respondió sin llenar los pasos.</p>}
          {e.respuestas.length > 0 && (
            <section>
              <h3 className="mb-2.5 text-lg font-bold">Lo que respondió</h3>
              <ol className="grid gap-2">
                {e.respuestas.map((r, i) => (
                  <li key={i} className="flex gap-2">
                    <Marca bien={r.es_correcta} />
                    <div className="min-w-0 flex-1"><Texto linea className="font-bold break-words">{r.texto}</Texto>{(r.hizo || r.tipo_error) && <span className="block text-[0.95rem] text-muted-foreground">Causa probable: {r.hizo ? `«${r.hizo}»` : r.tipo_error}</span>}{r.reflexion && <span className="block text-[0.95rem]">Lo que cree que hizo: «{r.reflexion}»</span>}{r.visual && <Visual datos={r.visual} className="mt-2 justify-items-start" />}</div>
                  </li>
                ))}
              </ol>
            </section>
          )}
          {e.revisiones.map((r, i) => (
            <section key={i} className="bg-muted p-4.5">
              <h3 className="text-lg font-bold">Revisión de su foto con IA</h3>
              <p className="mb-2 text-[0.95rem] text-muted-foreground">{fecha(r.fecha, 'hora')}. La IA puede equivocarse: compárala con su cuaderno.</p>
              <Texto className="break-words">{r.texto}</Texto>
            </section>
          ))}
          <Solucion solucion={conPasos ? { ...e.solucion, procedimiento: [], explicacion: '' } : { ...e.solucion, explicacion: '' }} />
        </div>
      </details>
    </li>
  )
}

/** Cada ejercicio de práctica con lo que respondió el estudiante, el paso donde falló y la revisión de su foto. */
export function ComoResuelve({ id }: { id: number }) {
  const f = useFiltros()
  const consulta = useDatos<Pagina<Ejercicio>>(`/estudiantes/${id}/ejercicios${f.query}${f.query ? '&' : '?'}tamano=${TAMANO}`, { conservar: true })
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap gap-3">
        <FiltroLista f={f} clave="ver" etiqueta="Mostrar" todos="Con errores o foto" opciones={[{ valor: 'todos', texto: 'Todos' }]} />
        <FiltroDesempeno f={f} />
      </div>
      <Datos consulta={consulta}>
        {({ results, count }) => results.length
          ? (
            <div>
              <ul className="grid gap-2.5 max-lg:-mx-(--margen)">{results.map((e) => <Fila key={e.id} e={e} />)}</ul>
              <Paginador f={f} total={count} tamano={TAMANO} />
            </div>
          )
          : <Vacio titulo={`No hay ejercicios ${f.valores.ver === 'todos' ? 'resueltos' : 'con errores ni fotos'}${f.valores.desempeno ? ' en este desempeño' : ''}`}>{f.valores.ver !== 'todos' && 'Elige «Todos» en Mostrar para ver si ya practicó.'}</Vacio>}
      </Datos>
    </div>
  )
}
