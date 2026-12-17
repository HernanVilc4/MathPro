import { CalendarPlus, ClipboardList, Pencil, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Editor, type CampoDef } from '@/comun/Editor'
import { Encabezado, Panel } from '@/comun/bloques'
import { Datos, Vacio } from '@/comun/estados'
import { api } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { fecha } from '@/lib/formato'
import type { Aplicacion, Evaluacion } from '@/lib/tiposPersonal'
import { Etiqueta, Tabla, useSecciones } from './comunes'

const CONDICIONES: CampoDef[] = [
  { clave: 'duracion_min', etiqueta: 'Duración en minutos', tipo: 'numero' },
  { clave: 'desde', etiqueta: 'Abre', tipo: 'fechahora', opcional: true },
  { clave: 'hasta', etiqueta: 'Cierra', tipo: 'fechahora', opcional: true },
  { clave: 'intentos_maximos', etiqueta: 'Intentos permitidos', tipo: 'numero', ayuda: 'En los exámenes oficiales vale el primer intento entregado del periodo.' },
  { clave: 'orden_aleatorio', etiqueta: 'Mezclar el orden de preguntas y alternativas', tipo: 'casilla' },
  { clave: 'habilitada', etiqueta: 'Habilitada para los estudiantes', tipo: 'casilla' },
]

export default function Evaluaciones() {
  const aplicaciones = useDatos<Aplicacion[]>('/aplicaciones')
  const instrumentos = useDatos<Evaluacion[]>('/evaluaciones')
  const secciones = useSecciones()
  const [programar, setProgramar] = useState<Evaluacion | true | null>(null)
  const [editar, setEditar] = useState<Aplicacion | null>(null)
  const habilitar = useAccion(({ id, habilitada }: { id: number; habilitada: boolean }) => api.patch(`/aplicaciones/${id}`, { habilitada }), { exito: 'Disponibilidad actualizada', refresca: ['/aplicaciones'] })
  const activas = instrumentos.data?.filter((e) => !e.archivada) ?? []
  return (
    <>
      <Encabezado
        titulo="Evaluaciones"
        acciones={(
          <>
            <Button variant="outline" asChild><Link to="/evaluaciones/nueva"><Plus /> Crear evaluación</Link></Button>
            <Button onClick={() => setProgramar(true)}><CalendarPlus /> Programar</Button>
          </>
        )}
      >
        Pretest, postest, retención y tus propias evaluaciones, por sección.
      </Encabezado>
      <Panel titulo="Programadas por sección" className="mb-6">
        <Datos consulta={aplicaciones} filas={2}>
          {(filas) => filas.length
            ? (
              <Tabla etiqueta="Evaluaciones programadas" columnas={['Evaluación', 'Sección', 'Disponible', 'Duración', 'Rindieron', 'Habilitada', '']}>
                {filas.map((a) => (
                  <tr key={a.id}>
                    <th scope="row" className="text-left font-medium"><Link to={`/evaluaciones/aplicaciones/${a.id}`} className="hover:underline">{a.evaluacion_titulo}</Link></th>
                    <td className="whitespace-nowrap">{a.seccion_texto}</td>
                    <td>{a.desde || a.hasta ? `${a.desde ? fecha(a.desde, 'hora') : 'Desde ya'} a ${a.hasta ? fecha(a.hasta, 'hora') : 'sin cierre'}` : 'Sin límite de fechas'}</td>
                    <td className="whitespace-nowrap">{a.duracion_min} min</td>
                    <td className="tabular-nums">{a.rindieron} de {a.estudiantes}{a.en_curso > 0 && ` · ${a.en_curso} en curso`}</td>
                    <td><Switch checked={a.habilitada} disabled={habilitar.isPending} aria-label={`Habilitar ${a.evaluacion_titulo} en ${a.seccion_texto}`} onCheckedChange={(habilitada) => habilitar.mutate({ id: a.id, habilitada })} /></td>
                    <td>
                      <span className="flex justify-end gap-1">
                        <Button asChild size="sm" variant="outline"><Link to={`/evaluaciones/aplicaciones/${a.id}`}><ClipboardList /> Resultados</Link></Button>
                        <Button size="icon-sm" variant="ghost" aria-label="Editar condiciones" onClick={() => setEditar(a)}><Pencil /></Button>
                      </span>
                    </td>
                  </tr>
                ))}
              </Tabla>
            )
            : <Vacio titulo="Nada programado">Programa el pretest para que tus estudiantes puedan empezar.</Vacio>}
        </Datos>
      </Panel>
      <Panel titulo="Instrumentos" descripcion="Cada cambio de preguntas crea una versión nueva; los resultados anteriores conservan la suya.">
        <Datos consulta={instrumentos} filas={2}>
          {(filas) => (
            <ul className="grid gap-3 md:grid-cols-2">
              {filas.map((e) => (
                <li key={e.id} className="grid content-between gap-3 rounded-lg border p-4">
                  <div>
                    <h3 className="flex flex-wrap items-center gap-2 font-medium">{e.titulo}{e.archivada && <Etiqueta>Archivada</Etiqueta>}</h3>
                    <p className="mt-0.5 text-sm text-muted-foreground">{e.total_preguntas} preguntas · versión {e.version}</p>
                    <p className="mt-2">{e.sin_aprobar ? <Etiqueta tono="aviso">{e.sin_aprobar} sin revisión docente</Etiqueta> : <Etiqueta tono="exito">Revisada por docentes</Etiqueta>}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button asChild size="sm" variant="outline"><Link to={`/evaluaciones/${e.id}`}>{e.editable ? 'Ver y editar' : 'Ver preguntas'}</Link></Button>
                    {!e.archivada && <Button size="sm" variant="ghost" onClick={() => setProgramar(e)}><CalendarPlus /> Programar</Button>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Datos>
      </Panel>
      {programar && (
        <Editor
          titulo="Programar evaluación" ruta="/aplicaciones" refresca={['/aplicaciones']} exito="Evaluación programada" alCerrar={() => setProgramar(null)}
          inicial={{ evaluacion: programar === true ? '' : programar.id, duracion_min: 90, intentos_maximos: 1, orden_aleatorio: true, habilitada: true }}
          campos={[
            { clave: 'evaluacion', etiqueta: 'Evaluación', tipo: 'lista', opciones: activas.map((e) => ({ valor: e.id, texto: e.titulo })) },
            { clave: 'seccion', etiqueta: 'Sección', tipo: 'lista', opciones: secciones.map((s) => ({ valor: s.id, texto: s.texto })) },
            ...CONDICIONES,
          ]}
        />
      )}
      {editar && <Editor titulo="Condiciones de la evaluación" descripcion={`${editar.evaluacion_titulo} en ${editar.seccion_texto}.`} ruta="/aplicaciones" id={editar.id} inicial={editar} campos={CONDICIONES} refresca={['/aplicaciones']} alCerrar={() => setEditar(null)} />}
    </>
  )
}
