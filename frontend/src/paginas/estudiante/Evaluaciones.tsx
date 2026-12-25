import { ArrowRight, Lock } from 'lucide-react'
import { Link, useNavigate } from 'react-router'

import { Button } from '@/components/ui/button'
import { BOTON_PORTADA, Encabezado, Portada, useConfirmar } from '@/comun/bloques'
import { Datos, Girando, Vacio } from '@/comun/estados'
import { api } from '@/lib/api'
import { refrescar, useAccion, useDatos } from '@/lib/datos'
import { fecha, num } from '@/lib/formato'
import { cn } from '@/lib/utils'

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
  rendida: string | null
}

function MiNota({ e }: { e: Evaluacion }) {
  if (e.nota === null || !e.intento || e.estado === 'en_curso') return null
  return (
    <>
      <p className="font-heading text-3xl font-black whitespace-nowrap [font-stretch:125%]">{num(e.nota, 2)} <span className="text-[1.05rem] font-semibold">de 20</span></p>
      <Button asChild variant="outline" className="px-5 text-base"><Link to={`/rendir/${e.intento}`}>Ver mi resultado</Link></Button>
    </>
  )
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
    aceptar: 'Empezar ahora', cancelar: 'Todavía no', alAceptar: () => iniciar.mutate(e.id),
  })
  const boton = (e: Evaluacion, enPortada = false) => {
    const tamano = enPortada ? { size: 'lg' as const, className: BOTON_PORTADA } : { className: 'px-5 text-base' }
    if (e.estado === 'en_curso') return <Button asChild {...tamano}><Link to={`/rendir/${e.intento}`}>Continuar <ArrowRight /></Link></Button>
    return e.estado === 'disponible' && <Button {...tamano} onClick={() => empezar(e)} disabled={iniciar.isPending}>Empezar{enPortada && ' ahora'} {iniciar.isPending ? <Girando /> : <ArrowRight />}</Button>
  }
  return (
    <>
      <Encabezado titulo="Evaluaciones">El examen inicial orienta tu ruta y el final muestra cuánto avanzaste.</Encabezado>
      <Datos consulta={consulta}>
        {(filas) => {
          if (!filas.length) return <Vacio titulo="Aún no tienes evaluaciones">Aparecerán cuando tu docente las habilite para tu sección.</Vacio>
          const toca = filas.find((e) => e.estado === 'en_curso') ?? filas.find((e) => e.estado === 'disponible')
          const otras = filas.filter((e) => e !== toca)
          return (
            <>
              {toca && (
                <Portada className="lg:pt-7 lg:pb-8">
                  <p className="font-bold">{toca.estado === 'en_curso' ? 'En curso: el tiempo sigue corriendo' : toca.hasta ? `Disponible hasta el ${fecha(toca.hasta, 'hora')}` : 'Disponible ahora'}</p>
                  <h2 className="mt-1.5 text-[1.75rem] leading-[1.12] font-black tracking-[-0.03em] break-words lg:text-[2.4rem]">{toca.titulo}</h2>
                  {toca.instrucciones && <p className="mt-2.5 max-w-3xl text-[1.05rem]">{toca.instrucciones}</p>}
                  <ul className="mt-3 mb-4.5 list-disc pl-5 text-[1.05rem] leading-[1.7rem]">
                    <li>{toca.preguntas} preguntas, {toca.duracion_min} minutos. El tiempo no se detiene si sales.</li>
                    <li>Cada respuesta se guarda sola, aunque se corte la conexión.</li>
                    <li>Sin pistas ni tutor. Ten papel y lápiz a la mano.</li>
                  </ul>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-3">{boton(toca, true)}<MiNota e={toca} /></div>
                </Portada>
              )}
              <ul className={cn(toca && 'mt-7')}>
                {otras.map((e) => (
                  <li key={e.id} className="flex flex-wrap items-center gap-x-8 gap-y-3.5 border-t-3 border-foreground py-5.5">
                    <div className="min-w-0 flex-[1_1_18rem]">
                      <h2 className="text-[1.3rem] leading-[1.65rem] font-extrabold break-words [font-stretch:100%]">{e.titulo}</h2>
                      <p className="mt-1 font-semibold">{e.preguntas} preguntas{e.rendida ? `. Lo rendiste el ${fecha(e.rendida)}` : `, ${e.duracion_min} minutos`}{e.hasta && e.estado !== 'completada' && `. Hasta el ${fecha(e.hasta, 'hora')}`}</p>
                      {e.instrucciones && <p className="mt-1 max-w-3xl text-muted-foreground">{e.instrucciones}</p>}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-3 lg:justify-end">
                      {e.motivo && <p className="flex items-center gap-2 bg-muted px-3.5 py-2.5 leading-snug font-semibold"><Lock className="size-4.5 shrink-0" aria-hidden />{e.motivo}</p>}
                      <MiNota e={e} />
                      {boton(e)}
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )
        }}
      </Datos>
      {dialogo}
    </>
  )
}
