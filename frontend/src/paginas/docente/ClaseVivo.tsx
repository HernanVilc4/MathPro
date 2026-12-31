import { Check, Download, Hand, Pause, Play, TriangleAlert, Timer, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Solucion } from '@/comun/Solucion'
import { Texto } from '@/comun/Texto'
import { Encabezado, Panel, Selector, Volver, useConfirmar } from '@/comun/bloques'
import { Datos, Girando, Vacio } from '@/comun/estados'
import { api, descargar } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { fecha, num, plural } from '@/lib/formato'
import type { PreguntaPublica, DatosVisual, Solucion as DatosSolucion } from '@/lib/tipos'
import type { ClaseFila } from '@/lib/tiposPersonal'
import { cn } from '@/lib/utils'
import { Visual } from '@/visuales/Visual'
import { TareaDeClase } from './Actividades'
import { Etiqueta, Tabla } from './comunes'

type Atencion = 'ayuda' | 'fallos' | 'detenido'
interface Tarjeta {
  id: number; titulo: string; integrantes: string[]; atencion: Atencion | null
  marcador: { hechos: number; total: number; aciertos: number; actual: number | null; estados: string[]; nota: number | null } | null
}
interface Participante {
  id: number; nombre: string; presente: boolean; equipo: number | null; ayuda: boolean; nota_docente: number | null; nota: number | null
  salida: { hechos: number; total: number; aciertos: number } | null
}
interface Estado extends ClaseFila { pausada: boolean; con_salida: boolean; tarjetas: Tarjeta[]; participantes: Participante[] }
interface ErrorDeHoy extends PreguntaPublica { veces: number; respuesta: string; respuesta_visual: DatosVisual | null; hizo: string | null; pregunta: string | null; solucion: DatosSolucion }

const ATENCION = {
  ayuda: { texto: 'Pide ayuda', icono: Hand, tono: 'border-l-cochinilla' },
  fallos: { texto: 'Falla seguido', icono: TriangleAlert, tono: 'border-l-aviso' },
  detenido: { texto: 'Sin avanzar hace 5 minutos', icono: Timer, tono: 'border-l-aviso' },
}
const ORDEN: (Atencion | null)[] = ['ayuda', 'fallos', 'detenido', null]
const RESULTADO: Record<string, [string, string]> = {
  primer_intento: ['bg-exito text-card', 'correcto a la primera'], con_ayuda: ['bg-aviso text-card', 'corregido'],
  no_resuelto: ['bg-destructive text-card', 'no resuelto'], pendiente: ['bg-muted', 'pendiente'],
}

function Marcador({ t, terminada, atender }: { t: Tarjeta; terminada: boolean; atender?: () => void }) {
  const m = t.marcador
  const a = t.atencion && ATENCION[t.atencion]
  return (
    <li className={cn('grid content-start gap-2.5 border-2 border-l-8 bg-card p-4', a ? a.tono : 'border-l-border')}>
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 text-lg leading-6 font-bold break-words [font-stretch:100%]">{t.titulo}</h3>
        {m && m.nota !== null && <span className="font-heading text-xl font-extrabold whitespace-nowrap tabular-nums">{num(m.nota)}<span className="text-sm font-semibold"> de 20</span></span>}
      </div>
      {t.integrantes.length > 0 && <p className="text-[0.95rem]">{t.integrantes.join('; ')}</p>}
      {a && <p className="flex items-center gap-2 font-bold"><a.icono className="size-5 shrink-0" aria-hidden />{a.texto}</p>}
      {m
        ? (
          <>
            <ul className="flex flex-wrap gap-1" aria-label="Ejercicios">
              {m.estados.map((e, i) => <li key={i} className={cn('grid size-8 place-items-center text-sm font-bold', RESULTADO[e][0])} aria-label={`Ejercicio ${i + 1}: ${RESULTADO[e][1]}`}>{e === 'primer_intento' ? <Check className="size-4" aria-hidden /> : e === 'no_resuelto' ? <X className="size-4" aria-hidden /> : e === 'con_ayuda' ? '½' : i + 1}</li>)}
            </ul>
            <p className="text-[0.95rem] text-muted-foreground">{m.hechos === m.total ? 'Terminó' : terminada ? `Resolvió ${m.hechos} de ${m.total}` : `Va en el ejercicio ${m.actual} de ${m.total}`}</p>
          </>
        )
        : <p className="text-muted-foreground">{terminada ? 'No resolvió' : 'Todavía no empieza'}</p>}
      {atender && <Button variant="outline" onClick={atender}>Ya le ayudé</Button>}
    </li>
  )
}

/** Se guarda al salir del campo. Vacía, vuelve a la nota calculada. */
function Nota({ p, guardar }: { p: Participante; guardar: (nota: number | null) => void }) {
  const actual = p.nota === null ? '' : num(p.nota)
  const [texto, setTexto] = useState<string | null>(null)
  const valor = texto === null ? null : Number(texto.replace(',', '.'))
  const mala = valor !== null && !(valor >= 0 && valor <= 20)
  return (
    <span className="grid gap-0.5">
      <Input
        className="w-20 text-center font-bold tabular-nums" inputMode="decimal" aria-label={`Nota de ${p.nombre}, de 0 a 20`} aria-invalid={mala}
        value={texto ?? actual} onChange={(e) => setTexto(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }}
        onBlur={() => { if (texto === null || mala) return; if (texto.trim() !== actual) guardar(texto.trim() ? valor : null); setTexto(null) }}
      />
      {mala ? <span role="alert" className="text-sm font-semibold text-aviso">De 0 a 20</span> : p.nota_docente !== null && <span className="text-sm text-muted-foreground">Puesta por ti</span>}
    </span>
  )
}

function Vista({ c }: { c: Estado }) {
  const ruta = `/clases/${c.id}`
  const [tarea, setTarea] = useState(false)
  const { confirmar, dialogo } = useConfirmar()
  const cambiar = useAccion((datos: { pausada?: boolean; con_salida?: boolean }) => api.patch(ruta, datos), { refresca: ['/clases'] })
  const participante = useAccion(({ id, ...datos }: { id: number; presente?: boolean; ayuda?: boolean; nota?: number | null; equipo?: number }) => api.patch(`${ruta}/participantes/${id}`, datos), { refresca: ['/clases'] })
  const cerrar = useAccion(() => api.post(`${ruta}/cerrar`), { exito: 'Clase terminada. Las notas ya se guardaron', refresca: ['/clases', '/panel'] })
  const bajar = useAccion(() => descargar(`/clases/notas?seccion=${c.seccion}`))
  const porEquipos = c.modo === 'equipos'
  const terminada = c.fin !== null
  const tarjetas = [...c.tarjetas].sort((a, b) => ORDEN.indexOf(a.atencion) - ORDEN.indexOf(b.atencion))
  const quienPide = (t: Tarjeta) => c.participantes.find((p) => p.ayuda && (porEquipos ? p.equipo === t.id : p.id === t.id))
  const notas = c.participantes.flatMap((p) => (p.nota === null ? [] : [p.nota]))
  const presentes = c.participantes.filter((p) => p.presente).length
  return (
    <>
      <Volver a="/clases">Clases</Volver>
      <Encabezado
        titulo={c.desempeno_nombre}
        acciones={terminada
          ? <><Button onClick={() => setTarea(true)}>Dejar tarea</Button><Button variant="outline" disabled={bajar.isPending} onClick={() => bajar.mutate()}>{bajar.isPending ? <Girando /> : <Download />} Notas en Excel</Button></>
          : (
            <>
              <Button variant={c.pausada ? 'default' : 'outline'} disabled={cambiar.isPending} onClick={() => cambiar.mutate({ pausada: !c.pausada })}>{c.pausada ? <><Play /> Reanudar</> : <><Pause /> Pausar</>}</Button>
              <Button variant="outline" disabled={cambiar.isPending} onClick={() => cambiar.mutate({ con_salida: !c.con_salida })}>{c.con_salida ? 'Quitar pregunta de salida' : 'Pregunta de salida'}</Button>
              <Button disabled={cerrar.isPending} onClick={() => confirmar({ titulo: '¿Terminar la clase?', texto: 'Se guardan las notas con lo resuelto hasta ahora. Después podrás corregirlas.', aceptar: 'Terminar clase', alAceptar: () => cerrar.mutate() })}>Terminar clase</Button>
            </>
          )}
      >
        {c.seccion_texto}, {c.modo_texto.toLowerCase()}. {terminada ? `Terminó: ${fecha(c.fin, 'hora')}.` : `Empezó: ${fecha(c.inicio, 'hora')}.`}
      </Encabezado>
      {c.pausada && <p role="status" className="mb-5 bg-aviso-suave p-3.5 font-bold text-aviso">Clase en pausa: las pantallas de tus estudiantes piden mirarte a ti.</p>}
      {c.con_salida && <p role="status" className="mb-5 bg-muted p-3.5 font-semibold">La pregunta de salida está abierta: tres ejercicios que cada estudiante responde solo. Esta sí cuenta para su dominio.</p>}
      {terminada && <p className="mb-5 text-lg">Asistieron {presentes} de {c.participantes.length}. {notas.length > 0 && <>Promedio: <strong>{num(notas.reduce((a, b) => a + b) / notas.length)} de 20</strong>.</>}</p>}
      <div className="grid gap-5">
        <Panel titulo={porEquipos ? 'Equipos' : 'Estudiantes en clase'} accion={<Button variant="outline" asChild><Link to={`${ruta}/errores`}>El error de hoy</Link></Button>} descripcion={terminada ? undefined : 'Primero, quienes necesitan que te acerques. Se actualiza solo.'}>
          {tarjetas.length
            ? <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{tarjetas.map((t) => { const pide = quienPide(t); return <Marcador key={t.id} t={t} terminada={terminada} atender={pide && !terminada ? () => participante.mutate({ id: pide.id, ayuda: false }) : undefined} /> })}</ul>
            : <Vacio titulo="Nadie está presente" />}
        </Panel>
        <Panel titulo="Asistencia y notas" descripcion="Puedes corregir una nota; si la borras, vuelve la calculada. Quien faltó queda sin nota.">
          <Tabla etiqueta="Asistencia y notas" columnas={['Estudiante', 'Asistencia', ...(porEquipos ? ['Equipo'] : []), 'Nota (0 a 20)', 'Salida']}>
            {c.participantes.map((p) => (
              <tr key={p.id}>
                <th scope="row" className="text-left font-semibold"><Link to={`/estudiantes/${p.id}`} className="underline">{p.nombre}</Link></th>
                <td>
                  <Selector className="w-32" aria-label={`Asistencia de ${p.nombre}`} disabled={participante.isPending} value={p.presente ? '1' : ''} onChange={(e) => participante.mutate({ id: p.id, presente: Boolean(e.target.value) })}>
                    <option value="1">Presente</option><option value="">Faltó</option>
                  </Selector>
                </td>
                {porEquipos && (
                  <td>
                    {terminada
                      ? p.equipo ? `Equipo ${p.equipo}` : '—'
                      : (
                        <Selector className="w-32" aria-label={`Equipo de ${p.nombre}`} disabled={!p.presente || participante.isPending} value={p.equipo ?? ''} onChange={(e) => participante.mutate({ id: p.id, equipo: Number(e.target.value) })}>
                          {!p.equipo && <option value="">Sin equipo</option>}{c.tarjetas.map((t) => <option key={t.id} value={t.id}>{t.titulo}</option>)}
                        </Selector>
                      )}
                  </td>
                )}
                <td>{p.presente ? <Nota p={p} guardar={(nota) => participante.mutate({ id: p.id, nota })} /> : <Etiqueta>Sin nota</Etiqueta>}</td>
                <td className="tabular-nums">{p.salida ? `${p.salida.aciertos} de ${p.salida.total}${p.salida.hechos < p.salida.total ? ` (hizo ${p.salida.hechos})` : ''}` : '—'}</td>
              </tr>
            ))}
          </Tabla>
        </Panel>
      </div>
      {tarea && <TareaDeClase seccion={c.seccion} desempeno={c.desempeno} alCerrar={() => setTarea(false)} />}
      {dialogo}
      {!terminada && <p className="mt-5 text-sm text-muted-foreground">Una clase olvidada se cierra sola a las 6 horas. Llevan {plural(c.cantidad, 'ejercicio')} de nivel {['', 'básico', 'intermedio', 'avanzado'][c.dificultad]}.</p>}
    </>
  )
}

export default function ClaseVivo() {
  const { id } = useParams()
  const consulta = useDatos<Estado>(`/clases/${id}`, { cada: (d) => (d?.fin ? false : 5_000) })
  return <Datos consulta={consulta}>{(c) => <Vista c={c} />}</Datos>
}

/** Para proyectar: aquí nunca aparecen nombres. */
export function ErroresDeHoy() {
  const { id } = useParams()
  const [n, setN] = useState(0)
  const [visto, setVisto] = useState(false)
  const consulta = useDatos<ErrorDeHoy[]>(`/clases/${id}/errores`, { efimera: true })
  const ir = (a: number) => { setN(a); setVisto(false) }
  return (
    <>
      <Volver a={`/clases/${id}`}>Volver a la clase</Volver>
      <Encabezado titulo="El error de hoy">Para conversarlo con todos. No se muestra de quién es.</Encabezado>
      <Datos consulta={consulta}>
        {(errores) => {
          const e = errores[n]
          if (!e) return <Vacio titulo="Todavía no hay errores">Vuelve cuando el salón haya respondido algunos ejercicios.</Vacio>
          return (
            <div className="grid max-w-240 gap-6 text-xl leading-relaxed">
              <Texto className="font-semibold">{e.enunciado}</Texto>
              {e.visual && <Visual datos={e.visual} />}
              <div className="border-l-8 border-l-aviso bg-card p-5">
                <p className="text-base">Respuesta equivocada{e.veces > 1 && `, se repitió ${e.veces} veces`}:</p>
                <Texto className="font-heading text-3xl font-extrabold">{e.respuesta}</Texto>
                {e.respuesta_visual && <Visual datos={e.respuesta_visual} />}
              </div>
              <p className="text-2xl font-bold">{e.pregunta ?? '¿Qué pudo pasar aquí? ¿Cómo lo corregirían?'}</p>
              {visto
                ? <div className="grid gap-5">{e.hizo && <p>Lo que pasó: «{e.hizo}»</p>}<Solucion solucion={e.solucion} /></div>
                : <Button size="lg" className="justify-self-start" onClick={() => setVisto(true)}>Mostrar la explicación</Button>}
              {errores.length > 1 && (
                <div className="flex flex-wrap items-center gap-3 text-base">
                  <Button variant="outline" disabled={n === 0} onClick={() => ir(n - 1)}>Anterior</Button>
                  <span>{n + 1} de {errores.length}</span>
                  <Button variant="outline" disabled={n === errores.length - 1} onClick={() => ir(n + 1)}>Siguiente</Button>
                </div>
              )}
            </div>
          )
        }}
      </Datos>
    </>
  )
}
