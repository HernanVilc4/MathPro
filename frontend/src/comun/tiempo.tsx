import { Pause, Timer } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { api } from '@/lib/api'
import { cliente } from '@/lib/datos'
import { minutos } from '@/lib/formato'
import { useUsuario } from './sesion'

const ENVIO = 30
const SENALES = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll'] as const

/**
 * Cuenta segundos con la pestaña visible e interacción reciente. No observa nada fuera de esta página.
 * Ver un video de la plataforma cuenta como interacción mientras se reproduce.
 */
export function TiempoActivo({ contexto, inicial }: { contexto: string; inicial: number }) {
  const { segundos_inactividad } = useUsuario()
  const [hoy, setHoy] = useState(inicial)
  const [pausado, setPausado] = useState(false)
  const acumulado = useRef(0)

  useEffect(() => {
    let ultima = Date.now()
    const tocar = () => { ultima = Date.now() }
    const enviar = (despedida = false) => {
      const segundos = acumulado.current
      if (!segundos) return
      acumulado.current = 0
      if (despedida) return api.despedida('/mi/latido', { segundos, contexto })
      api.post<{ minutos_hoy: number }>('/mi/latido', { segundos, contexto }).then(
        (r) => {
          setHoy(r.minutos_hoy)
          cliente.setQueryData<{ minutos_hoy: number }>(['/mi/inicio'], (d) => d && { ...d, minutos_hoy: r.minutos_hoy })
        },
        () => { acumulado.current += segundos },
      )
    }
    const reloj = setInterval(() => {
      const activo = document.visibilityState === 'visible' && Date.now() - ultima < segundos_inactividad * 1000
      setPausado(!activo)
      if (activo) acumulado.current += 1
      if (acumulado.current >= ENVIO || !activo) enviar()
    }, 1000)
    const ocultar = () => (document.visibilityState === 'hidden' ? enviar(true) : tocar())
    SENALES.forEach((s) => window.addEventListener(s, tocar, { passive: true, capture: true }))
    document.addEventListener('timeupdate', tocar, true)
    document.addEventListener('visibilitychange', ocultar)
    return () => {
      clearInterval(reloj)
      enviar(true)
      SENALES.forEach((s) => window.removeEventListener(s, tocar, { capture: true }))
      document.removeEventListener('timeupdate', tocar, true)
      document.removeEventListener('visibilitychange', ocultar)
    }
  }, [contexto, segundos_inactividad])

  return (
    <Tooltip>
      <TooltipTrigger className="flex items-center gap-1.5 rounded-full border bg-card px-3 py-1.5 text-sm whitespace-nowrap tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
        {pausado ? <Pause className="size-4 text-aviso" aria-hidden /> : <Timer className="size-4 text-primary" aria-hidden />}
        <span className="sr-only">Tiempo de estudio de hoy:</span>{minutos(hoy)}
        {pausado && <span className="text-muted-foreground">en pausa</span>}
      </TooltipTrigger>
      <TooltipContent className="max-w-64">
        Tiempo de estudio de hoy. Solo se cuenta mientras usas esta página y se pausa si la dejas o no interactúas. No se registra nada fuera de MathPro.
      </TooltipContent>
    </Tooltip>
  )
}
