import { ArrowRight } from 'lucide-react'
import { useEffect } from 'react'

import { Button } from '@/components/ui/button'
import { tela } from '@/comun/telares'

/** Las cuatro telas, de abajo arriba: motivo, tono, fila donde se apoya, filas y columnas en que se repite sin costura. */
const TELAS = ([
  ['C3', 'fill-maiz', 56, 14, 13],
  ['C1', 'fill-c1', 41, 12, 13],
  ['C2', 'fill-c2', 28, 12, 12],
  ['C4', 'fill-c4', 15, 12, 12],
] as const).map(([codigo, tono, base, filas, ancho]) => ({ tono, base, hilos: tela(codigo, base, filas, ancho, 52) }))

const clave = (usuario: number) => `bienvenida-${usuario}`

/** Sin almacenamiento disponible se muestra en cada ingreso hasta rendir el diagnóstico: no impide entrar. */
export function bienvenidaVista(usuario: number) {
  try { return localStorage.getItem(clave(usuario)) !== null } catch { return false }
}

/** Primer ingreso: saluda y lleva al diagnóstico. Lleva los tonos claros de las telas en ambos temas, sobre petróleo. */
export default function Bienvenida({ usuario, nombre, alEmpezar }: { usuario: number; nombre: string; alEmpezar: () => void }) {
  useEffect(() => {
    document.title = 'Bienvenida · MathPro'
    try { localStorage.setItem(clave(usuario), '1') } catch { /* ver `bienvenidaVista` */ }
  }, [usuario])
  return (
    <main data-rol="estudiante" className="grid min-h-dvh grid-rows-[22.5rem_1fr] max-lg:[@media(max-height:43rem)]:grid-rows-[12rem_1fr] lg:grid-cols-[1.2fr_1fr] lg:grid-rows-1">
      <div className="relative overflow-hidden bg-petroleo">
        <svg viewBox="0 0 390 560" preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges" className="dark absolute inset-0 size-full" aria-hidden>
          {TELAS.map(({ tono, base, hilos }) => (
            <g key={base} className="animate-[tejer_1.4s_steps(12)]">
              <path d={hilos} className={tono} />
              {base < 56 && <rect y={base * 10 + 5} width="520" height="5" className="fill-white" />}
            </g>
          ))}
        </svg>
      </div>
      <section className="flex min-w-0 flex-col justify-between gap-8 bg-portada px-5 pt-7 pb-6 text-portada-texto lg:justify-center lg:gap-12 lg:px-16">
        <div>
          <h1 className="text-[clamp(2rem,11vw,2.7rem)] leading-[1.03] font-black tracking-[-0.03em] break-words lg:text-[clamp(2.7rem,4.4vw,4rem)]">Hola, {nombre}</h1>
          <p className="mt-3.5 max-w-xl text-xl leading-[1.45] lg:mt-5 lg:text-2xl lg:leading-[1.45]">Aquí las mates se tejen: cada ejercicio suma un hilo. Nadie empieza sabiendo y equivocarte también cuenta.</p>
        </div>
        <Button onClick={alEmpezar} className="h-auto min-h-16 w-full justify-between px-5 text-xl font-bold lg:max-w-md lg:px-6 [&_svg:not([class*='size-'])]:size-6">Empezar <ArrowRight /></Button>
      </section>
    </main>
  )
}
