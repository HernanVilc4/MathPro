import { CalendarClock, CircleCheck, RefreshCcw } from 'lucide-react'
import { useState } from 'react'

import { Solucion } from '@/comun/Solucion'
import { Texto } from '@/comun/Texto'
import { Encabezado, Indicador, Panel } from '@/comun/bloques'
import { CodigoDesempeno } from '@/comun/competencias'
import { Datos, Vacio } from '@/comun/estados'
import { Opciones } from '@/laboratorio/controles'
import { useDatos } from '@/lib/datos'
import { DIFICULTADES, fecha, plural } from '@/lib/formato'
import type { DatosVisual, Desempeno, Repaso, Solucion as DatosSolucion } from '@/lib/tipos'
import { cn } from '@/lib/utils'
import { Visual } from '@/visuales/Visual'
import { EmpezarPractica } from './acciones'

type EstadoError = 'pendiente' | 'en_repaso' | 'superado'
interface Fila {
  id: number
  desempeno: Desempeno
  enunciado: string
  visual: DatosVisual | null
  respuesta_dada: string
  solucion: DatosSolucion
  tipo_error: string
  tipo_error_texto: string
  intentos: number
  fecha: string
  dificultad: number
  estado: EstadoError
  estado_texto: string
  repasos_correctos: number
  proximo_repaso: string | null
  toca_hoy: boolean
}

const ESTILO: Record<EstadoError, string> = { pendiente: 'bg-aviso-suave text-aviso', en_repaso: 'bg-accent text-accent-foreground', superado: 'bg-exito-suave text-exito' }

export default function Errores() {
  const [estado, setEstado] = useState<EstadoError | 'todos'>('pendiente')
  const consulta = useDatos<{ errores: Fila[]; conteo: Record<EstadoError, number>; repasos_para_superar: number; repasos: Repaso[] }>(`/mi/errores${estado === 'todos' ? '' : `?estado=${estado}`}`, { conservar: true })
  return (
    <>
      <Encabezado titulo="Mis errores">Aquí los errores trabajan a tu favor: vuelven como ejercicios parecidos en el momento justo para que no se olviden.</Encabezado>
      <Datos consulta={consulta}>
        {({ errores, conteo, repasos_para_superar, repasos }) => (
          <div className="grid gap-6">
            <div className="grid gap-3 sm:grid-cols-3">
              <Indicador etiqueta="Por recuperar" icono={<RefreshCcw />} valor={conteo.pendiente} />
              <Indicador etiqueta="En repaso" icono={<CalendarClock />} valor={conteo.en_repaso} />
              <Indicador etiqueta="Superados" icono={<CircleCheck />} valor={conteo.superado} detalle={`Con ${repasos_para_superar} aciertos en días distintos`} />
            </div>
            {repasos.length > 0 && (
              <Panel titulo="Repasos que tocan hoy">
                <ul className="grid gap-3 md:grid-cols-2">
                  {repasos.map((r) => (
                    <li key={r.desempeno.codigo} className="flex items-center gap-3 rounded-lg border p-3">
                      <CodigoDesempeno codigo={r.desempeno.codigo} />
                      <p className="min-w-0 flex-1">{r.desempeno.nombre}<span className="block text-sm text-muted-foreground">{plural(r.cantidad, 'ejercicio')}</span></p>
                      <EmpezarPractica size="sm" cuerpo={{ desempeno: r.desempeno.codigo, tipo: 'repaso' }}>Repasar</EmpezarPractica>
                    </li>
                  ))}
                </ul>
              </Panel>
            )}
            <Opciones
              etiqueta="Mostrar" valor={estado} alCambiar={setEstado}
              opciones={[{ valor: 'pendiente', texto: 'Por recuperar' }, { valor: 'en_repaso', texto: 'En repaso' }, { valor: 'superado', texto: 'Superados' }, { valor: 'todos', texto: 'Todos' }]}
            />
            {errores.length
              ? (
                <ul className="grid gap-3">
                  {errores.map((e) => (
                    <li key={e.id}>
                      <details className="group rounded-xl border bg-card">
                        <summary className="grid cursor-pointer gap-2 p-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                          <span className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                            <CodigoDesempeno codigo={e.desempeno.codigo} />
                            <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-medium', ESTILO[e.estado])}>{e.estado_texto}</span>
                            <span>{DIFICULTADES[e.dificultad]} · {fecha(e.fecha)} · {plural(e.intentos, 'intento')}</span>
                            {e.proximo_repaso && <span>· próximo repaso: {e.toca_hoy ? 'hoy' : fecha(e.proximo_repaso)}</span>}
                          </span>
                          <Texto linea className="line-clamp-2 group-open:line-clamp-none">{e.enunciado}</Texto>
                        </summary>
                        <div className="grid gap-4 border-t p-4">
                          {e.visual && <Visual datos={e.visual} />}
                          <div className="grid gap-3 sm:grid-cols-2">
                            <div><p className="text-sm text-muted-foreground">Respondiste</p><Texto className="font-medium">{e.respuesta_dada || 'Sin respuesta'}</Texto></div>
                            <div><p className="text-sm text-muted-foreground">Posible causa</p><p className="font-medium">{e.tipo_error_texto}</p></div>
                          </div>
                          <Solucion solucion={e.solucion} />
                          {e.estado !== 'superado' && <p className="text-sm text-muted-foreground">Llevas {e.repasos_correctos} de {repasos_para_superar} repasos correctos en días distintos.</p>}
                        </div>
                      </details>
                    </li>
                  ))}
                </ul>
              )
              : <Vacio titulo={estado === 'superado' ? 'Aún no superas errores: paso a paso' : 'Nada por aquí'}>{estado === 'pendiente' && 'No tienes errores por recuperar.'}</Vacio>}
          </div>
        )}
      </Datos>
    </>
  )
}
