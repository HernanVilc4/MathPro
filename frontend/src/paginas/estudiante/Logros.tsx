import { Award, CircleCheck, Flame, Lock, Star } from 'lucide-react'

import { Barra, Encabezado, Indicador, Panel } from '@/comun/bloques'
import { Datos } from '@/comun/estados'
import { IconoInsignia } from '@/comun/insignias'
import { useDatos } from '@/lib/datos'
import { fecha, num, plural } from '@/lib/formato'
import type { Mision } from '@/lib/tipos'
import { cn } from '@/lib/utils'

interface DatosLogros {
  nivel: number
  xp: number
  xp_nivel: number
  xp_meta: number
  racha: number
  misiones: Mision[]
  insignias: { codigo: string; nombre: string; descripcion: string; categoria: string; icono: string; fecha: string | null }[]
  movimientos: { puntos: number; motivo: string; fecha: string }[]
}

export default function Logros() {
  const consulta = useDatos<DatosLogros>('/mi/logros')
  return (
    <>
      <Encabezado titulo="Mis logros">Los puntos reconocen tu constancia y tu esfuerzo. No cambian tus notas ni se comparan con nadie.</Encabezado>
      <Datos consulta={consulta}>
        {(d) => {
          const obtenidas = d.insignias.filter((i) => i.fecha).length
          return (
            <div className="grid gap-6">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border bg-card p-4">
                  <p className="flex items-center gap-2 text-sm text-muted-foreground"><Star className="size-4" aria-hidden /> Nivel {d.nivel}</p>
                  <p className="mt-1 font-heading text-2xl font-semibold">{num(d.xp, 0)} puntos</p>
                  <Barra valor={(100 * d.xp_nivel) / d.xp_meta} etiqueta="Avance al siguiente nivel" className="mt-2" />
                  <p className="mt-1.5 text-sm text-muted-foreground">Faltan {num(d.xp_meta - d.xp_nivel, 0)} para el nivel {d.nivel + 1}</p>
                </div>
                <Indicador etiqueta="Racha de estudio" icono={<Flame />} valor={plural(d.racha, 'día')} detalle="Días seguidos con actividad" />
                <Indicador etiqueta="Insignias" icono={<Award />} valor={`${obtenidas} de ${d.insignias.length}`} detalle={obtenidas === d.insignias.length ? '¡Todas conseguidas!' : `Te faltan ${d.insignias.length - obtenidas}`} />
              </div>
              <Panel titulo="Misiones">
                <ul className="grid gap-5 md:grid-cols-2">
                  {d.misiones.map((m) => (
                    <li key={`${m.tipo}-${m.clave}`} className="grid gap-2">
                      <p className="flex items-start justify-between gap-3"><span>{m.cumplida && <CircleCheck className="mr-1.5 inline size-4 text-exito" aria-label="Cumplida" />}{m.texto}</span><span className="shrink-0 text-sm text-muted-foreground">{m.tipo === 'diario' ? 'Reto de hoy' : 'Esta semana'}</span></p>
                      <Barra valor={(100 * m.avance) / m.meta} color={m.cumplida ? 'var(--exito)' : 'var(--primary)'} etiqueta={m.texto} />
                      <p className="text-sm text-muted-foreground">{m.avance} de {m.meta} · premio: {m.puntos} puntos</p>
                    </li>
                  ))}
                </ul>
              </Panel>
              <Panel titulo="Insignias y medallas">
                <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {d.insignias.map((i) => (
                    <li key={i.codigo} className={cn('flex items-start gap-3 rounded-lg border p-3', !i.fecha && 'border-dashed')}>
                      <span className={cn('grid size-12 shrink-0 place-items-center rounded-xl', i.fecha ? 'bg-aviso-suave text-aviso' : 'bg-muted text-muted-foreground')}>
                        {i.fecha ? <IconoInsignia icono={i.icono} className="size-6" /> : <Lock className="size-5" aria-hidden />}
                      </span>
                      <div><p className="font-medium">{i.nombre}</p><p className="text-sm text-muted-foreground">{i.descripcion}</p><p className="mt-1 text-xs text-muted-foreground">{i.fecha ? `Obtenida el ${fecha(i.fecha, 'larga')}` : 'Por conseguir'}</p></div>
                    </li>
                  ))}
                </ul>
              </Panel>
              {d.movimientos.length > 0 && (
                <Panel titulo="Puntos recientes">
                  <ul className="grid divide-y">
                    {d.movimientos.map((m, i) => <li key={i} className="flex justify-between gap-4 py-2.5 text-sm"><span>{m.motivo}</span><span className="shrink-0 text-muted-foreground"><span className="font-heading font-medium text-foreground">+{m.puntos}</span> · {fecha(m.fecha)}</span></li>)}
                  </ul>
                </Panel>
              )}
            </div>
          )
        }}
      </Datos>
    </>
  )
}
