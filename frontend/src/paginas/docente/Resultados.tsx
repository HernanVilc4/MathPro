import { Download } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { Button } from '@/components/ui/button'
import { Volver, Encabezado, Panel } from '@/comun/bloques'
import { Datos } from '@/comun/estados'
import { descargar } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { fecha, num, porc } from '@/lib/formato'
import type { Aplicacion } from '@/lib/tiposPersonal'
import { Etiqueta, Tabla } from './comunes'

interface Fila {
  estudiante: number; nombre: string; codigo: string
  intentos: { id: number; numero: number; estado: string; estado_texto: string; inicio: string; fin: string | null; nota: number | null; porcentaje: number | null }[]
}

const INTERVALOS = ['0 a 4', '4 a 8', '8 a 12', '12 a 16', '16 a 20']

function Distribucion({ notas }: { notas: number[] }) {
  // Cada intervalo incluye su inicio; el último, también el 20.
  const cuantos = INTERVALOS.map((_, i) => notas.filter((n) => Math.min(4, Math.floor(n / 4)) === i).length)
  const mayor = Math.max(...cuantos)
  return (
    <Panel titulo="Cómo les fue" descripcion="Estudiantes por intervalo de nota">
      {notas.length
        ? (
          <ul className="flex items-end gap-2 text-center">
            {cuantos.map((n, i) => (
              <li key={i} className="flex flex-1 flex-col-reverse gap-1.5">
                <span className="text-[0.95rem] whitespace-nowrap max-sm:text-sm">{INTERVALOS[i]}<span className="sr-only">: </span></span>
                <span className="min-h-[3px] bg-ring" style={{ height: `${(7.5 * n) / mayor}rem` }} aria-hidden />
                <strong className="text-lg leading-6 tabular-nums">{n}</strong>
              </li>
            ))}
          </ul>
        )
        : <p className="bg-muted p-6 text-center text-muted-foreground">Verás el gráfico cuando alguien entregue.</p>}
    </Panel>
  )
}

export default function Resultados() {
  const { id } = useParams()
  const aplicacion = useDatos<Aplicacion>(`/aplicaciones/${id}`)
  const resultados = useDatos<Fila[]>(`/aplicaciones/${id}/resultados`)
  const bajar = useAccion((ruta: string) => descargar(ruta))
  return (
    <>
      <Volver a="/evaluaciones">Evaluaciones</Volver>
      <Datos consulta={aplicacion} filas={1}>
        {(a) => (
          <Encabezado
            titulo={a.evaluacion_titulo}
            acciones={([['pdf', 'Reporte PDF'], ['xlsx', 'Excel']] as const).map(([formato, nombre]) => <Button key={formato} variant="outline" disabled={bajar.isPending} onClick={() => bajar.mutate(`/aplicaciones/${id}/reporte/${formato}`)}><Download /> {nombre}</Button>)}
          >
            {a.seccion_texto}, {a.duracion_min} minutos.
          </Encabezado>
        )}
      </Datos>
      <Datos consulta={resultados}>
        {(filas) => {
          // Intento oficial: el primero entregado.
          const notas = filas.flatMap((f) => f.intentos.filter((i) => i.nota !== null).slice(-1).map((i) => i.nota!))
          return (
            <>
              <dl className="mb-5 grid grid-cols-2 gap-0.5 max-lg:-mx-(--margen) lg:grid-cols-4">
                {[
                  ['rindieron', `${notas.length} de ${filas.length}`],
                  ['promedio de 20', notas.length ? num(notas.reduce((a, b) => a + b, 0) / notas.length, 2) : '—'],
                  ['nota más alta', notas.length ? num(Math.max(...notas), 2) : '—'],
                  ['nota más baja', notas.length ? num(Math.min(...notas), 2) : '—'],
                ].map(([etiqueta, valor]) => (
                  <div key={etiqueta} className="flex flex-col-reverse justify-end bg-card px-5 py-4">
                    <dt className="text-[0.95rem] leading-5 font-semibold">{etiqueta}</dt>
                    <dd className="font-heading text-2xl leading-9 font-extrabold tracking-tight [font-stretch:125%] sm:text-3xl">{valor}</dd>
                  </div>
                ))}
              </dl>
              <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
                <Panel titulo="Resultados por estudiante">
                  <Tabla etiqueta="Resultados por estudiante" columnas={['Estudiante', 'Nota', 'Acierto', 'Situación', 'Inicio', '']}>
                    {filas.flatMap((f) => (f.intentos.length ? f.intentos : [null]).map((i) => (
                      <tr key={`${f.estudiante}-${i?.id ?? 0}`}>
                        <th scope="row" className="min-w-40 text-left font-normal"><Link to={`/estudiantes/${f.estudiante}`} className="font-bold underline">{f.nombre}</Link><span className="block text-sm text-muted-foreground">{f.codigo}</span></th>
                        <td className="font-bold tabular-nums">{num(i?.nota, 2)}</td>
                        <td className="whitespace-nowrap tabular-nums">{porc(i?.porcentaje, 1)}</td>
                        <td>{i ? <><Etiqueta tono={i.estado === 'entregado' ? 'exito' : 'neutro'}>{i.estado_texto}</Etiqueta>{i.numero > 1 && <span className="block text-sm">Intento {i.numero}</span>}</> : <Etiqueta tono="aviso">Sin rendir</Etiqueta>}</td>
                        <td className="whitespace-nowrap">{i ? fecha(i.inicio, 'hora') : '—'}</td>
                        <td className="text-right max-sm:text-left! max-sm:empty:hidden!">{i?.fin && i.nota !== null && <Button asChild variant="outline" className="px-3.5"><Link to={`/intentos/${i.id}`} aria-label={`Ver respuestas de ${f.nombre}${i.numero > 1 ? `, intento ${i.numero}` : ''}`}>Ver</Link></Button>}</td>
                      </tr>
                    )))}
                  </Tabla>
                </Panel>
                <Distribucion notas={notas} />
              </div>
            </>
          )
        }}
      </Datos>
    </>
  )
}
