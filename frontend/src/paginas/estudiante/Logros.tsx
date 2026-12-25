import { CircleCheck } from 'lucide-react'

import { Barra, Encabezado, Portada } from '@/comun/bloques'
import { Semana } from '@/comun/Semana'
import { Datos } from '@/comun/estados'
import { TejidoInsignia } from '@/comun/insignias'
import { useDatos } from '@/lib/datos'
import { fecha, num, plural } from '@/lib/formato'
import type { Mision } from '@/lib/tipos'
import { cn } from '@/lib/utils'

interface Avance { lleva: number; meta: number; unidad: string }
interface DatosLogros {
  nivel: number
  xp: number
  xp_nivel: number
  xp_meta: number
  racha: number
  dias_semana: boolean[]
  misiones: Mision[]
  insignias: { codigo: string; nombre: string; descripcion: string; categoria: string; icono: string; fecha: string | null; avance: Avance | null }[]
  movimientos: { puntos: number; motivo: string; fecha: string }[]
}

const H2 = 'font-heading text-[1.4rem] leading-7 font-extrabold'
const CIFRA = 'font-heading text-[1.7rem] whitespace-nowrap leading-10 font-black tracking-tight [font-stretch:125%] lg:text-[2.2rem]'

const porConseguir = (a: Avance | null) => (!a ? 'Por conseguir' : a.unidad === 'puntos' ? `Te faltan ${plural(a.meta - a.lleva, 'punto')}` : `Vas en ${a.lleva} de ${a.meta} ${a.unidad}`)

export default function Logros() {
  const consulta = useDatos<DatosLogros>('/mi/logros')
  return (
    <>
      <Encabezado titulo="Mis logros">Reconocen tu constancia y tu esfuerzo. No cambian tus notas ni se comparan con nadie.</Encabezado>
      <Datos consulta={consulta}>
        {(d) => (
          <>
            <Portada aria-label="Nivel y racha" className="grid grid-cols-2 px-0 py-0 text-white lg:py-0">
              <div className="min-w-0 bg-petroleo py-5 pr-5 pl-(--margen)">
                <p className={CIFRA}>Nivel {d.nivel}</p>
                <p className="font-semibold">{num(d.xp, 0)} puntos en total</p>
                <Barra valor={(100 * d.xp_nivel) / d.xp_meta} color="var(--maiz)" etiqueta="Avance al siguiente nivel" className="my-2 border-white" />
                <p className="text-[0.95rem]">{plural(d.xp_meta - d.xp_nivel, 'punto')} para el nivel {d.nivel + 1}</p>
              </div>
              <div className="min-w-0 bg-cochinilla py-5 pr-(--margen) pl-5 lg:pl-8">
                <p className={CIFRA}>{plural(d.racha, 'día')}</p>
                <p className="font-semibold">de racha</p>
                <div className="mt-2"><Semana dias={d.dias_semana} /></div>
              </div>
            </Portada>
            <div className="grid gap-x-13 gap-y-10 pt-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,5fr)] lg:grid-rows-[auto_1fr]">
              <section>
                <h2 className={H2}>Misiones</h2>
                <ul className="mt-4">
                  {d.misiones.map((m) => (
                    <li key={`${m.tipo}-${m.clave}`} className="border-t py-3.5">
                      <p className="flex justify-between gap-3 text-[1.05rem] leading-6"><strong className="min-w-0">{m.texto}</strong><span className="shrink-0">+{m.puntos}<span className="sr-only"> puntos</span></span></p>
                      <p className="mt-0.5 mb-2 flex items-center gap-1.5 text-[0.95rem] text-muted-foreground">
                        {m.tipo === 'diario' ? 'Hoy' : 'Esta semana'}, {m.avance} de {m.meta}{m.cumplida && <CircleCheck className="size-4 text-exito" aria-label="Cumplida" />}
                      </p>
                      <Barra valor={(100 * m.avance) / m.meta} color={m.cumplida ? 'var(--exito)' : undefined} etiqueta={m.texto} />
                    </li>
                  ))}
                </ul>
              </section>
              <section className="lg:row-span-2">
                <h2 className={H2}>Insignias: {d.insignias.filter((i) => i.fecha).length} de {d.insignias.length}</h2>
                <ul className="mt-4.5 grid gap-x-6 gap-y-5 sm:grid-cols-2">
                  {[...d.insignias].sort((a, b) => Number(!a.fecha) - Number(!b.fecha)).map((i) => (
                    <li key={i.codigo} className="flex items-center gap-3.5">
                      <TejidoInsignia codigo={i.codigo} obtenida={Boolean(i.fecha)} />
                      <div className="min-w-0 text-[0.95rem] leading-5">
                        <p className="text-[1.05rem] leading-6 font-bold">{i.nombre}</p>
                        <p>{i.descripcion}</p>
                        <p className={cn('font-bold', i.fecha ? 'text-exito' : 'text-muted-foreground')}>{i.fecha ? `Obtenida el ${fecha(i.fecha)}` : porConseguir(i.avance)}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
              {d.movimientos.length > 0 && (
                <section>
                  <h2 className={H2}>Puntos recientes</h2>
                  <ul className="mt-4">
                    {d.movimientos.map((m, i) => <li key={i} className="flex justify-between gap-4 border-t py-3"><span>{m.motivo}</span><span className="shrink-0 text-muted-foreground"><strong className="text-foreground">+{m.puntos}</strong> · {fecha(m.fecha)}</span></li>)}
                  </ul>
                </section>
              )}
            </div>
          </>
        )}
      </Datos>
    </>
  )
}
