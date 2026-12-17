import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { Button } from '@/components/ui/button'
import { Encabezado, Indicador, Panel } from '@/comun/bloques'
import { Datos } from '@/comun/estados'
import { useDatos } from '@/lib/datos'
import { fecha, num, porc } from '@/lib/formato'
import type { Aplicacion } from '@/lib/tiposPersonal'
import { Etiqueta, Tabla } from './comunes'

interface Fila {
  estudiante: number; nombre: string; codigo: string
  intentos: { id: number; numero: number; estado: string; estado_texto: string; inicio: string; fin: string | null; nota: number | null; porcentaje: number | null }[]
}

export default function Resultados() {
  const { id } = useParams()
  const aplicacion = useDatos<Aplicacion>(`/aplicaciones/${id}`)
  const resultados = useDatos<Fila[]>(`/aplicaciones/${id}/resultados`)
  return (
    <>
      <Button asChild variant="link" className="mb-2 px-0"><Link to="/evaluaciones"><ArrowLeft /> Evaluaciones</Link></Button>
      <Datos consulta={aplicacion} filas={1}>{(a) => <Encabezado titulo={a.evaluacion_titulo}>{a.seccion_texto} · {a.duracion_min} minutos</Encabezado>}</Datos>
      <Datos consulta={resultados}>
        {(filas) => {
          // Intento oficial: el primero entregado.
          const notas = filas.flatMap((f) => f.intentos.filter((i) => i.nota !== null).slice(-1).map((i) => i.nota!))
          return (
            <>
              <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
                <Indicador etiqueta="Rindieron" valor={`${notas.length} de ${filas.length}`} />
                <Indicador etiqueta="Promedio" valor={notas.length ? num(notas.reduce((a, b) => a + b, 0) / notas.length, 2) : '—'} detalle="de 20" />
                <Indicador etiqueta="Nota más alta" valor={notas.length ? num(Math.max(...notas), 2) : '—'} />
                <Indicador etiqueta="Nota más baja" valor={notas.length ? num(Math.min(...notas), 2) : '—'} />
              </div>
              <Panel>
                <Tabla etiqueta="Resultados por estudiante" columnas={['Estudiante', 'Situación', 'Inicio', 'Nota', 'Acierto', '']}>
                  {filas.flatMap((f) => (f.intentos.length ? f.intentos : [null]).map((i) => (
                    <tr key={`${f.estudiante}-${i?.id ?? 0}`}>
                      <th scope="row" className="text-left font-normal"><Link to={`/estudiantes/${f.estudiante}`} className="font-medium hover:underline">{f.nombre}</Link><span className="block text-muted-foreground">{f.codigo}</span></th>
                      <td>{i ? <>{i.estado_texto}{i.numero > 1 && ` (intento ${i.numero})`}</> : <Etiqueta tono="aviso">Sin rendir</Etiqueta>}</td>
                      <td className="whitespace-nowrap">{i ? fecha(i.inicio, 'hora') : '—'}</td>
                      <td className="font-heading font-medium tabular-nums">{num(i?.nota, 2)}</td>
                      <td className="tabular-nums">{porc(i?.porcentaje, 1)}</td>
                      <td className="text-right">{i?.fin && i.nota !== null && <Button asChild size="sm" variant="outline"><Link to={`/intentos/${i.id}`}>Revisar respuestas</Link></Button>}</td>
                    </tr>
                  )))}
                </Tabla>
              </Panel>
            </>
          )
        }}
      </Datos>
    </>
  )
}
