import { Check, Eye, Flag } from 'lucide-react'
import { useState, type ComponentProps, type ReactNode } from 'react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { Editor } from '@/comun/Editor'
import { Encabezado, Panel } from '@/comun/bloques'
import { CodigoDesempeno } from '@/comun/competencias'
import { Datos, Vacio } from '@/comun/estados'
import { api, consulta as url } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { fecha, plural } from '@/lib/formato'
import type { Pagina } from '@/lib/tipos'
import { opcionesDe, type Alerta } from '@/lib/tiposPersonal'
import { NuevaActividad } from './Actividades'
import { FiltroLista, FiltroSeccion, Paginador, Prioridad, useFiltros } from './comunes'

const ESTADOS = { pendiente: 'Pendiente', revisada: 'Revisada', seguimiento: 'En seguimiento', resuelta: 'Resuelta' }
const TIPOS = {
  inactividad: 'Sin ingresar', desaprobadas: 'Prácticas desaprobadas seguidas', errores: 'Errores recurrentes', caida: 'Caída del rendimiento', asignacion: 'Actividad sin completar',
  competencia: 'Dificultad en una competencia', bajo_progreso: 'Bajo progreso', evaluacion: 'Evaluación pendiente',
}

/** Refuerzo solo cuando el problema es de un tema; asignar otra actividad no ayuda a quien no entra o ya tiene una vencida. */
export function AccionAlerta({ a, sinFicha, ...boton }: { a: Pick<Alerta, 'estudiante' | 'nombre' | 'tipo' | 'desempeno' | 'competencia'>; sinFicha?: boolean } & Pick<ComponentProps<typeof Button>, 'className' | 'size'>) {
  const [asignar, setAsignar] = useState(false)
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
  const consulta = useDatos<Pagina<Alerta>>(`/alertas${url({ ...f.valores, tamano: 20, abiertas: f.valores.estado ? '' : 1 })}`, { conservar: true })
  const [anotar, setAnotar] = useState<Alerta | null>(null)
  const cambiar = useAccion(({ id, estado }: { id: number; estado: string }) => api.patch(`/alertas/${id}`, { estado }), { exito: 'Alerta actualizada', refresca: ['/alertas', '/panel'] })
  const boton = (a: Alerta, estado: string, texto: string, icono: ReactNode, variant: 'outline' | 'ghost' = 'ghost') => (
    <Button variant={variant} className="max-sm:flex-1 max-sm:px-2" disabled={cambiar.isPending} onClick={() => cambiar.mutate({ id: a.id, estado })}>{icono} {texto}</Button>
  )
  return (
    <>
      <Encabezado titulo="Alertas">Salen de los datos de cada estudiante. Cuando la situación mejora se cierran solas, salvo las que sigues tú.</Encabezado>
      <Panel className="mb-5 flex flex-wrap gap-3">
        <FiltroLista f={f} clave="estado" etiqueta="Estado" todos="Todas las abiertas" opciones={opcionesDe(ESTADOS)} />
        <FiltroLista f={f} clave="tipo" etiqueta="Motivo" opciones={opcionesDe(TIPOS)} />
        <FiltroLista f={f} clave="prioridad" etiqueta="Prioridad" todos="Todas" opciones={opcionesDe({ 1: 'Alta', 2: 'Media', 3: 'Baja' })} />
        <FiltroSeccion f={f} />
      </Panel>
      <Datos consulta={consulta}>
        {({ results, count }) => results.length
          ? (
            <>
              <p className="mb-3 text-[0.95rem] text-muted-foreground" role="status">{plural(count, 'alerta')}</p>
              <ul className="grid gap-2.5">
                {results.map((a) => (
                  <li key={a.id} className="min-w-0">
                    <Panel className="flex flex-wrap items-center gap-x-7 gap-y-4">
                      <div className="min-w-0 flex-[3_1_18rem]">
                        <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                          <Prioridad valor={a.prioridad} texto={a.prioridad_texto} />
                          <Link to={`/estudiantes/${a.estudiante}`} className="text-lg leading-6 font-bold underline underline-offset-3">{a.nombre}</Link>
                          {(a.desempeno ?? a.competencia) && <CodigoDesempeno codigo={(a.desempeno ?? a.competencia)!} />}
                          <span className="text-[0.95rem] text-muted-foreground">{a.tipo_texto} · {fecha(a.fecha)} · {a.estado_texto}</span>
                        </p>
                        <p className="mt-2"><strong>Por qué:</strong> {a.motivo}</p>
                        <p className="mt-0.5"><strong>Qué hacer:</strong> {a.recomendacion}</p>
                        {a.observacion && <p className="mt-2.5 bg-muted px-3 py-2.5 text-[0.95rem] break-words whitespace-pre-line">Nota: {a.observacion}{a.atendida_por && ` (${a.atendida_por})`}</p>}
                      </div>
                      <div className="flex flex-wrap gap-2 max-sm:w-full lg:max-w-[26rem] lg:justify-end">
                        <AccionAlerta a={a} className="max-sm:h-12 max-sm:w-full" />
                        <Button variant="outline" className="max-sm:flex-1" onClick={() => setAnotar(a)}>Anotar</Button>
                        {a.estado !== 'resuelta' && boton(a, 'resuelta', 'Resuelta', <Check />, 'outline')}
                        {a.estado === 'pendiente' && boton(a, 'revisada', 'Revisada', <Eye />)}
                        {a.estado !== 'seguimiento' && a.estado !== 'resuelta' && boton(a, 'seguimiento', 'En seguimiento', <Flag />)}
                      </div>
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
