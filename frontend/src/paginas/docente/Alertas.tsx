import { Check, Eye, Flag, MessageSquareText } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { Editor } from '@/comun/Editor'
import { Encabezado, Panel } from '@/comun/bloques'
import { CodigoDesempeno, COMPETENCIAS } from '@/comun/competencias'
import { Datos, Vacio } from '@/comun/estados'
import { api, consulta as url } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { fecha, plural } from '@/lib/formato'
import type { Pagina } from '@/lib/tipos'
import { opcionesDe, type Alerta } from '@/lib/tiposPersonal'
import { Etiqueta, FiltroLista, Paginador, useFiltros, useSecciones } from './comunes'

const ESTADOS = { pendiente: 'Pendiente', revisada: 'Revisada', seguimiento: 'En seguimiento', resuelta: 'Resuelta' }
const TIPOS = {
  inactividad: 'Sin ingresar', desaprobadas: 'Prácticas desaprobadas seguidas', errores: 'Errores recurrentes', caida: 'Caída del rendimiento', asignacion: 'Actividad sin completar',
  competencia: 'Dificultad en una competencia', bajo_progreso: 'Bajo progreso', evaluacion: 'Evaluación pendiente',
}

export default function Alertas() {
  const f = useFiltros()
  const consulta = useDatos<Pagina<Alerta>>(`/alertas${url({ ...f.valores, tamano: 20, abiertas: f.valores.estado ? '' : 1 })}`, { conservar: true })
  const secciones = useSecciones()
  const [anotar, setAnotar] = useState<Alerta | null>(null)
  const cambiar = useAccion(({ id, estado }: { id: number; estado: string }) => api.patch(`/alertas/${id}`, { estado }), { exito: 'Alerta actualizada', refresca: ['/alertas', '/panel'] })
  const boton = (a: Alerta, estado: string, texto: string, icono: React.ReactNode) => (
    <Button size="sm" variant="outline" disabled={cambiar.isPending} onClick={() => cambiar.mutate({ id: a.id, estado })}>{icono} {texto}</Button>
  )
  return (
    <>
      <Encabezado titulo="Alertas">Se generan con los datos de cada estudiante. Cuando la situación mejora se cierran solas, salvo las que tienes en seguimiento.</Encabezado>
      <Panel className="mb-6 flex flex-wrap gap-3 p-4">
        <FiltroLista f={f} clave="estado" etiqueta="Estado" todos="Todas las abiertas" opciones={opcionesDe(ESTADOS)} />
        <FiltroLista f={f} clave="tipo" etiqueta="Motivo" opciones={opcionesDe(TIPOS)} />
        <FiltroLista f={f} clave="prioridad" etiqueta="Prioridad" todos="Todas" opciones={opcionesDe({ 1: 'Alta', 2: 'Media', 3: 'Baja' })} />
        <FiltroLista f={f} clave="seccion" etiqueta="Sección" todos="Todas" opciones={secciones.map((s) => ({ valor: s.id, texto: s.texto }))} />
      </Panel>
      <Datos consulta={consulta}>
        {({ results, count }) => results.length
          ? (
            <>
              <p className="mb-3 text-sm text-muted-foreground" role="status">{plural(count, 'alerta')}</p>
              <ul className="grid gap-3">
                {results.map((a) => (
                  <li key={a.id}>
                    <Panel className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-start">
                      <div>
                        <p className="flex flex-wrap items-center gap-2 text-sm">
                          <Etiqueta tono={a.prioridad === 1 ? 'peligro' : a.prioridad === 2 ? 'aviso' : 'neutro'}>Prioridad {a.prioridad_texto.toLowerCase()}</Etiqueta>
                          <span className="font-medium">{a.tipo_texto}</span>
                          {a.desempeno ? <CodigoDesempeno codigo={a.desempeno} /> : a.competencia && COMPETENCIAS[a.competencia].nombre}
                          <span className="text-muted-foreground">{fecha(a.fecha)} · {a.estado_texto}</span>
                        </p>
                        <p className="mt-2"><Link to={`/estudiantes/${a.estudiante}`} className="font-medium hover:underline">{a.nombre}</Link>: {a.motivo}</p>
                        <p className="mt-1 text-sm text-muted-foreground">Sugerencia: {a.recomendacion}</p>
                        {a.observacion && <p className="mt-2 rounded-lg bg-muted p-2.5 text-sm">{a.observacion}{a.atendida_por && ` (${a.atendida_por})`}</p>}
                      </div>
                      <div className="flex flex-wrap gap-2 sm:max-w-64 sm:justify-end">
                        {a.estado === 'pendiente' && boton(a, 'revisada', 'Revisada', <Eye />)}
                        {a.estado !== 'seguimiento' && a.estado !== 'resuelta' && boton(a, 'seguimiento', 'En seguimiento', <Flag />)}
                        {a.estado !== 'resuelta' && boton(a, 'resuelta', 'Resuelta', <Check />)}
                        <Button size="sm" variant="ghost" onClick={() => setAnotar(a)}><MessageSquareText /> Anotar</Button>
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
