import { useState } from 'react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Editor, type CampoDef } from '@/comun/Editor'
import { Encabezado, Panel } from '@/comun/bloques'
import { Datos, Vacio } from '@/comun/estados'
import { useUsuario } from '@/comun/sesion'
import { api } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { fecha } from '@/lib/formato'
import type { Aplicacion, Evaluacion } from '@/lib/tiposPersonal'
import { Etiqueta, Tabla, useSecciones } from './comunes'

export const CONDICIONES: CampoDef[] = [
  { clave: 'desde', etiqueta: 'Abre', tipo: 'fechahora', opcional: true },
  { clave: 'hasta', etiqueta: 'Cierra', tipo: 'fechahora', opcional: true },
  { clave: 'duracion_min', etiqueta: 'Duración en minutos', tipo: 'numero' },
  { clave: 'intentos_maximos', etiqueta: 'Intentos permitidos', tipo: 'numero', ayuda: 'En los exámenes oficiales vale el primer intento entregado del periodo.' },
  { clave: 'orden_aleatorio', etiqueta: 'Mezclar el orden de preguntas y alternativas', tipo: 'casilla' },
  { clave: 'habilitada', etiqueta: 'Habilitada para los estudiantes', tipo: 'casilla' },
]

export default function Evaluaciones() {
  const docente = useUsuario().rol === 'docente'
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
            <Button variant="outline" asChild><Link to="/evaluaciones/crear">Crear evaluación</Link></Button>
            <Button onClick={() => setProgramar(true)}>Programar</Button>
          </>
        )}
      >
        Programa un examen para tu sección o arma uno propio.
      </Encabezado>
      <Panel titulo="Programadas por sección" className="mb-5">
        <Datos consulta={aplicaciones} filas={2}>
          {(filas) => filas.length
            ? (
              <Tabla etiqueta="Evaluaciones programadas" columnas={['Evaluación', 'Sección', 'Disponible', 'Duración', 'Rindieron', 'Habilitada', '']}>
                {filas.map((a) => (
                  <tr key={a.id}>
                    <th scope="row" className="min-w-44 text-left font-bold"><Link to={`/evaluaciones/aplicaciones/${a.id}`} className="underline">{a.evaluacion_titulo}</Link></th>
                    <td className="whitespace-nowrap">{a.seccion_texto}</td>
                    <td className="min-w-40">{a.desde || a.hasta ? `${a.desde ? fecha(a.desde, 'hora') : 'Desde ya'} a ${a.hasta ? fecha(a.hasta, 'hora') : 'sin cierre'}` : 'Sin límite de fechas'}</td>
                    <td className="whitespace-nowrap">{a.duracion_min} min</td>
                    <td className="tabular-nums">{a.rindieron} de {a.estudiantes}{a.en_curso > 0 && <span className="block whitespace-nowrap">{a.en_curso} en curso</span>}</td>
                    <td className="max-sm:flex! max-sm:items-center max-sm:justify-between">
                      <Label className="min-h-11 w-fit gap-2 text-[0.95rem] font-normal">
                        <Checkbox checked={a.habilitada} disabled={habilitar.isPending} aria-label={`Habilitar ${a.evaluacion_titulo} en ${a.seccion_texto}`} onCheckedChange={(v) => habilitar.mutate({ id: a.id, habilitada: v === true })} />
                        {a.habilitada ? 'Sí' : 'No'}
                      </Label>
                    </td>
                    <td>
                      <span className="flex gap-2 max-sm:mt-1.5 sm:justify-end">
                        <Button variant="outline" className="px-3.5" aria-label={`Editar condiciones de ${a.evaluacion_titulo} en ${a.seccion_texto}`} onClick={() => setEditar(a)}>Editar</Button>
                        <Button asChild variant="outline" className="px-3.5"><Link to={`/evaluaciones/aplicaciones/${a.id}`}>Resultados</Link></Button>
                      </span>
                    </td>
                  </tr>
                ))}
              </Tabla>
            )
            : <Vacio titulo="Nada programado">Programa el pretest para que tus estudiantes puedan empezar.</Vacio>}
        </Datos>
      </Panel>
      <Panel titulo="Instrumentos" descripcion="Cada cambio crea una versión nueva. Los resultados anteriores conservan la suya.">
        <Datos consulta={instrumentos} filas={2}>
          {(filas) => filas.length
            ? (
              <Tabla etiqueta="Instrumentos" columnas={['Instrumento', 'Tipo', 'Preguntas', 'Versión', 'Revisión', '']}>
                {filas.map((e) => (
                  <tr key={e.id}>
                    <th scope="row" className="min-w-44 text-left font-bold"><span className="flex flex-wrap items-center gap-2"><Link to={`/evaluaciones/${e.id}`} className="underline">{e.titulo}</Link>{e.archivada && <Etiqueta>Archivada</Etiqueta>}</span></th>
                    <td className="whitespace-nowrap">{e.tipo !== 'docente' ? 'Oficial' : docente && e.editable ? 'Creado por ti' : 'De un docente'}</td>
                    <td className="tabular-nums">{e.total_preguntas}</td>
                    <td className="tabular-nums">{e.version}</td>
                    <td>{e.sin_aprobar ? <Etiqueta tono="aviso">{e.sin_aprobar} sin revisión docente</Etiqueta> : <Etiqueta tono="exito">Revisada por docentes</Etiqueta>}</td>
                    <td>
                      <span className="flex gap-2 max-sm:mt-1.5 sm:justify-end">
                        {!e.archivada && <Button variant="outline" className="px-3.5" aria-label={`Programar ${e.titulo}`} onClick={() => setProgramar(e)}>Programar</Button>}
                        <Button asChild variant="outline" className="px-3.5"><Link to={`/evaluaciones/${e.id}`} state={{ editar: e.editable }} aria-label={`${e.editable ? 'Editar' : 'Ver'} ${e.titulo}`}>{e.editable ? 'Editar' : 'Ver'}</Link></Button>
                      </span>
                    </td>
                  </tr>
                ))}
              </Tabla>
            )
            : <Vacio titulo="Sin instrumentos">Crea tu primera evaluación con preguntas del banco.</Vacio>}
        </Datos>
      </Panel>
      {programar && (
        <Editor
          titulo="Programar evaluación" ruta="/aplicaciones" refresca={['/aplicaciones']} exito="Evaluación programada" alCerrar={() => setProgramar(null)}
          inicial={{ evaluacion: programar === true ? '' : programar.id, duracion_min: 90, intentos_maximos: 1, orden_aleatorio: true, habilitada: true }}
          campos={[
            { clave: 'evaluacion', etiqueta: 'Evaluación', tipo: 'lista', mitad: true, opciones: activas.map((e) => ({ valor: e.id, texto: e.titulo })) },
            { clave: 'seccion', etiqueta: 'Sección', tipo: 'lista', mitad: true, opciones: secciones.map((s) => ({ valor: s.id, texto: s.texto })) },
            ...CONDICIONES,
          ]}
        />
      )}
      {editar && <Editor titulo="Condiciones de la evaluación" descripcion={`${editar.evaluacion_titulo} en ${editar.seccion_texto}.`} ruta="/aplicaciones" id={editar.id} inicial={editar} campos={CONDICIONES} refresca={['/aplicaciones']} alCerrar={() => setEditar(null)} />}
    </>
  )
}
