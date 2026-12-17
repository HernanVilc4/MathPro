import { ArrowRight, Lock } from 'lucide-react'
import { Link, useNavigate } from 'react-router'

import { Button } from '@/components/ui/button'
import { Encabezado, Panel, useConfirmar } from '@/comun/bloques'
import { Datos, Girando, Vacio } from '@/comun/estados'
import { api } from '@/lib/api'
import { refrescar, useAccion, useDatos } from '@/lib/datos'
import { fecha, num } from '@/lib/formato'

interface Evaluacion {
  id: number
  titulo: string
  tipo: string
  tipo_texto: string
  instrucciones: string
  duracion_min: number
  desde: string | null
  hasta: string | null
  preguntas: number
  estado: 'disponible' | 'en_curso' | 'completada' | 'bloqueada' | 'programada' | 'cerrada'
  motivo: string
  intento: number | null
  nota: number | null
}

export default function Evaluaciones() {
  const consulta = useDatos<Evaluacion[]>('/mi/evaluaciones')
  const navegar = useNavigate()
  const { confirmar, dialogo } = useConfirmar()
  const iniciar = useAccion((id: number) => api.post<{ id: number }>(`/mi/evaluaciones/${id}/iniciar`), {
    alTerminar: (r) => { void refrescar('/mi/inicio', '/mi/evaluaciones'); navegar(`/rendir/${r.id}`) },
  })
  const empezar = (e: Evaluacion) => confirmar({
    titulo: `¿Empezar «${e.titulo}»?`,
    texto: (
      <ul className="grid list-disc gap-1.5 pl-5">
        <li>Son {e.preguntas} preguntas y tienes {e.duracion_min} minutos. El tiempo no se detiene si sales.</li>
        <li>Cada respuesta se guarda sola; si se corta la conexión, continúas donde te quedaste.</li>
        <li>No habrá pistas ni tutor. Ten papel y lápiz a la mano.</li>
      </ul>
    ),
    aceptar: 'Empezar ahora', alAceptar: () => iniciar.mutate(e.id),
  })
  return (
    <>
      <Encabezado titulo="Evaluaciones">El examen inicial orienta tu ruta y el final muestra cuánto avanzaste.</Encabezado>
      <Datos consulta={consulta}>
        {(filas) => filas.length
          ? (
            <ul className="grid gap-4 lg:grid-cols-2">
              {filas.map((e) => (
                <li key={e.id}>
                  <Panel className="grid h-full content-between gap-5">
                    <div>
                      <h2 className="text-lg font-medium">{e.titulo}</h2>
                      <p className="mt-1 text-sm text-muted-foreground">{e.preguntas} preguntas · {e.duracion_min} minutos{e.hasta && ` · hasta el ${fecha(e.hasta, 'hora')}`}</p>
                      <p className="mt-3 text-sm">{e.instrucciones}</p>
                      {e.motivo && <p className="mt-3 flex items-center gap-2 rounded-lg bg-muted p-3 text-sm"><Lock className="size-4 shrink-0" aria-hidden />{e.motivo}</p>}
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      {e.estado === 'disponible' && <Button onClick={() => empezar(e)} disabled={iniciar.isPending}>{iniciar.isPending && <Girando />} Empezar</Button>}
                      {e.estado === 'en_curso' && <Button asChild><Link to={`/rendir/${e.intento}`}>Continuar <ArrowRight /></Link></Button>}
                      {e.nota !== null && e.intento && e.estado !== 'en_curso' && (
                        <>
                          <p className="font-heading text-lg font-semibold">{num(e.nota, 2)} <span className="text-sm font-normal text-muted-foreground">de 20</span></p>
                          <Button asChild variant="outline"><Link to={`/rendir/${e.intento}`}>Ver mi resultado</Link></Button>
                        </>
                      )}
                    </div>
                  </Panel>
                </li>
              ))}
            </ul>
          )
          : <Vacio titulo="Aún no tienes evaluaciones">Aparecerán cuando tu docente las habilite para tu sección.</Vacio>}
      </Datos>
      {dialogo}
    </>
  )
}
