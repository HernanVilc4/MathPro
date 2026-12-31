import { Check, ChevronDown, Eye, Flag, MessageCircle } from 'lucide-react'
import { useState, type ComponentProps, type ReactNode } from 'react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { Editor } from '@/comun/Editor'
import { Encabezado, Panel } from '@/comun/bloques'
import { CodigoDesempeno } from '@/comun/competencias'
import { Datos, Vacio } from '@/comun/estados'
import { api, consulta as url } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { celular, fecha, plural } from '@/lib/formato'
import type { Pagina } from '@/lib/tipos'
import { opcionesDe, type Alerta } from '@/lib/tiposPersonal'
import { NuevaActividad } from './Actividades'
import { MensajeIA } from './ConIA'
import { FiltroLista, FiltroSeccion, Paginador, Prioridad, useFiltros } from './comunes'

const ESTADOS = { pendiente: 'Pendiente', revisada: 'Revisada', seguimiento: 'En seguimiento', resuelta: 'Resuelta' }
const TIPOS = {
  inactividad: 'Sin ingresar o practicar', desaprobadas: 'Prácticas desaprobadas seguidas', errores: 'Errores recurrentes', caida: 'Caída del rendimiento', asignacion: 'Actividad sin completar',
  competencia: 'Dificultad en una competencia', bajo_progreso: 'Bajo progreso', evaluacion: 'Evaluación pendiente',
}

/** Abre el chat con el apoderado. 51 es el código de Perú. */
export function WhatsApp({ numero, nombre, ...boton }: { numero: string; nombre: string } & Pick<ComponentProps<typeof Button>, 'className' | 'size' | 'variant'>) {
  return <Button {...boton} asChild><a href={`https://wa.me/51${numero}`} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${celular(numero)}, apoderado de ${nombre}. Se abre en otra pestaña`}><MessageCircle /> WhatsApp {celular(numero)}</a></Button>
}

/** Quien no entra o no practica necesita que llamen a su familia. Refuerzo solo cuando el problema es de un tema; asignar otra actividad no ayuda a quien no entra o ya tiene una vencida. */
export function AccionAlerta({ a, sinFicha, ...boton }: { a: Pick<Alerta, 'id' | 'estudiante' | 'nombre' | 'tipo' | 'desempeno' | 'competencia' | 'whatsapp_apoderado'>; sinFicha?: boolean } & Pick<ComponentProps<typeof Button>, 'className' | 'size'>) {
  const [asignar, setAsignar] = useState(false)
  if (a.tipo === 'inactividad') {
    if (a.whatsapp_apoderado) return <><WhatsApp numero={a.whatsapp_apoderado} nombre={a.nombre} {...boton} /><MensajeIA estudiante={a.estudiante} nombre={a.nombre} numero={a.whatsapp_apoderado} alerta={a.id} {...boton} /></>
    return sinFicha ? null : <Button variant="outline" {...boton} asChild><Link to={`/estudiantes/${a.estudiante}`} aria-label={`Agregar el WhatsApp del apoderado de ${a.nombre}`}>Agregar WhatsApp</Link></Button>
  }
  if (a.tipo === 'asignacion' || !(a.desempeno ?? a.competencia)) return sinFicha ? null : <Button variant="outline" {...boton} asChild><Link to={`/estudiantes/${a.estudiante}`} aria-label={`Ver ficha de ${a.nombre}`}>Ver ficha</Link></Button>
  return (
    <>
      <Button {...boton} onClick={() => setAsignar(true)} aria-label={`Asignar refuerzo a ${a.nombre}`}>Asignar refuerzo</Button>
      {asignar && <NuevaActividad estudiante={{ id: a.estudiante, nombre: a.nombre }} inicial={{ tipo: 'recuperacion', desempeno: a.desempeno }} alCerrar={() => setAsignar(false)} />}
    </>
  )
}

export default function Alertas() {
  const f = useFiltros()
  const consulta = useDatos<Pagina<{ estudiante: number; nombre: string; alertas: Alerta[] }> & { alertas: number }>(`/alertas/por-estudiante${url({ ...f.valores, tamano: 20, abiertas: f.valores.estado ? '' : 1 })}`, { conservar: true })
  const [anotar, setAnotar] = useState<Alerta | null>(null)
  const cambiar = useAccion(({ id, estado }: { id: number; estado: string }) => api.patch(`/alertas/${id}`, { estado }), { exito: 'Alerta actualizada', refresca: ['/alertas', '/panel'] })
  const boton = (a: Alerta, estado: string, texto: string, icono: ReactNode, variant: 'outline' | 'ghost' = 'ghost') => (
    <Button variant={variant} disabled={cambiar.isPending} onClick={() => cambiar.mutate({ id: a.id, estado })}>{icono} {texto}</Button>
  )
  const detalle = (a: Alerta) => (
    <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
      <div className="min-w-0 flex-[3_1_18rem]">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <Prioridad valor={a.prioridad} texto={a.prioridad_texto} />
          {(a.desempeno ?? a.competencia) && <CodigoDesempeno codigo={(a.desempeno ?? a.competencia)!} />}
          <span className="text-[0.95rem] text-muted-foreground">{a.tipo_texto} · {fecha(a.fecha)} · {a.estado_texto}</span>
        </p>
        <p className="mt-2"><strong>Por qué:</strong> {a.motivo}</p>
        <p className="mt-0.5"><strong>Qué hacer:</strong> {a.recomendacion}</p>
        {a.observacion && <p className="mt-2.5 bg-muted px-3 py-2.5 text-[0.95rem] break-words whitespace-pre-line">Nota: {a.observacion}{a.atendida_por && ` (${a.atendida_por})`}</p>}
      </div>
      <div className="flex flex-wrap gap-2 xl:max-w-[26rem] xl:justify-end">
        <AccionAlerta a={a} />
        <Button variant="outline" onClick={() => setAnotar(a)}>Anotar</Button>
        {a.estado !== 'resuelta' && boton(a, 'resuelta', 'Resuelta', <Check />, 'outline')}
        {a.estado === 'pendiente' && boton(a, 'revisada', 'Revisada', <Eye />)}
        {a.estado !== 'seguimiento' && a.estado !== 'resuelta' && boton(a, 'seguimiento', 'En seguimiento', <Flag />)}
      </div>
    </div>
  )
  return (
    <>
      <Encabezado titulo="Alertas">Agrupadas por estudiante, primero lo más urgente. Cuando la situación mejora se cierran solas, salvo las que sigues tú.</Encabezado>
      <Panel className="mb-5 flex flex-wrap gap-3">
        <FiltroLista f={f} clave="estado" etiqueta="Estado" todos="Todas las abiertas" opciones={opcionesDe(ESTADOS)} />
        <FiltroLista f={f} clave="tipo" etiqueta="Motivo" opciones={opcionesDe(TIPOS)} />
        <FiltroLista f={f} clave="prioridad" etiqueta="Prioridad" todos="Todas" opciones={opcionesDe({ 1: 'Alta', 2: 'Media', 3: 'Baja' })} />
        <FiltroSeccion f={f} />
      </Panel>
      <Datos consulta={consulta}>
        {({ results, count, alertas }) => results.length
          ? (
            <>
              <p className="mb-3 text-[0.95rem] text-muted-foreground" role="status">{plural(count, 'estudiante')} con {plural(alertas, 'alerta')}</p>
              <ul className="grid gap-2.5">
                {results.map(({ estudiante, nombre, alertas: [primera, ...otras] }) => (
                  <li key={estudiante} className="min-w-0">
                    <Panel>
                      <Link to={`/estudiantes/${estudiante}`} className="mb-2 inline-block text-lg leading-6 font-bold underline underline-offset-3">{nombre}</Link>
                      {detalle(primera)}
                      {otras.length > 0 && (
                        <details className="group mt-4 border-t">
                          <summary className="-mb-2 flex min-h-11 cursor-pointer items-center gap-2 font-bold hover:underline">
                            <ChevronDown className="size-5 group-open:rotate-180" aria-hidden />{plural(otras.length, 'alerta más', 'alertas más')}<span className="sr-only"> de {nombre}</span>
                          </summary>
                          <ul>{otras.map((a) => <li key={a.id} className="border-t py-4 first:mt-2 last:pb-0">{detalle(a)}</li>)}</ul>
                        </details>
                      )}
                    </Panel>
                  </li>
                ))}
              </ul>
              <Paginador f={f} total={count} tamano={20} />
            </>
          )
          : <Vacio titulo="No hay alertas con estos filtros" />}
      </Datos>
      {anotar && (
        <Editor
          titulo="Seguimiento de la alerta" descripcion={`${anotar.nombre}: ${anotar.motivo}`} ruta="/alertas" id={anotar.id} inicial={anotar} refresca={['/alertas', '/panel']} alCerrar={() => setAnotar(null)}
          campos={[{ clave: 'estado', etiqueta: 'Estado', tipo: 'lista', opciones: opcionesDe(ESTADOS) }, { clave: 'observacion', etiqueta: 'Observación', tipo: 'area', opcional: true }]}
        />
      )}
    </>
  )
}
