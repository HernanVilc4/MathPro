import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { DialogFooter } from '@/components/ui/dialog'
import { refrescar } from '@/lib/datos'
import type { InsigniaNueva } from '@/lib/tipos'
import { Ventana } from './Editor'
import { TejidoInsignia } from './insignias'

let mostrar: ((nuevas: InsigniaNueva[]) => void) | undefined

/** Avisa los puntos y abre la ventana de cada insignia nueva. */
export function celebrar({ xp, insignias = [], mensaje }: { xp?: number; insignias?: InsigniaNueva[]; mensaje?: string }) {
  if (xp) toast.success(`${mensaje ? `${mensaje}: ` : ''}+${xp} puntos`)
  if (insignias.length) mostrar?.(insignias)
  if (xp || insignias.length) void refrescar('/mi/inicio', '/mi/logros')
}

/** Ventana de insignias nuevas, una tras otra. Va una sola vez, en el espacio del estudiante. */
export function Celebraciones() {
  const [cola, setCola] = useState<InsigniaNueva[]>([])
  const navegar = useNavigate()
  useEffect(() => {
    mostrar = (nuevas) => setCola((c) => [...c, ...nuevas])
    return () => { mostrar = undefined }
  }, [])
  const [i] = cola
  if (!i) return null
  const seguir = () => setCola((c) => c.slice(1))
  return (
    <Ventana titulo="¡Nueva insignia!" alCerrar={seguir}>
      <div className="grid justify-items-center gap-3 bg-portada p-6.5 text-center text-portada-texto">
        <TejidoInsignia codigo={i.codigo} obtenida className="size-37" />
        <p className="font-heading text-[1.6rem] leading-8 font-black [font-stretch:125%]">{i.nombre}</p>
        <p className="text-[1.05rem]">{i.descripcion}</p>
      </div>
      <DialogFooter className="m-0 bg-transparent p-0 pt-4">
        <Button variant="outline" onClick={() => { setCola([]); navegar('/logros') }}>Ver mis logros</Button>
        <Button autoFocus onClick={seguir}>Seguir</Button>
      </DialogFooter>
    </Ventana>
  )
}
