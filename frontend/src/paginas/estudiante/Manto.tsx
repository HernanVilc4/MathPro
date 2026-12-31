import { ArrowRight, Lock } from 'lucide-react'
import { useEffect, useRef, type CSSProperties } from 'react'
import { Link } from 'react-router'

import { CODIGOS, COMPETENCIAS } from '@/comun/competencias'
import { cn } from '@/lib/utils'
import { nombreNivel, type InfoNivel } from './crucigrama'
import { Estrellas } from './Estrellas'
import { enFilas, HILO, motivo, TELA, type Fila } from './telas'

export interface DatosCamino { actual: number; estrellas: number; niveles: InfoNivel[] }

const TINTA = '#10262b'
const ANGOSTA = '[font-stretch:80%]'
const FLECO = Array.from({ length: 160 }, (_, i) => `M${i * 24} 26v-10h8v-8h8v8h8v10z`).join('')
const URDIMBRE: CSSProperties = { backgroundImage: 'repeating-linear-gradient(90deg, transparent 0 4px, var(--border) 4px 6px, transparent 6px 10px)' }

function Motivo({ nivel, fondo }: { nivel: number; fondo: string }) {
  return (
    // Tres repeticiones y «slice»: la tela cubre casillas anchas o angostas sin deformarse.
    <svg viewBox="0 0 36 12" preserveAspectRatio="xMinYMin slice" aria-hidden shapeRendering="crispEdges" className="absolute inset-0 size-full">
      {[0, 12, 24].flatMap((dx) => motivo(nivel).map(([x, y, w, h, color], i) => <rect key={`${dx}-${i}`} x={x + dx} y={y} width={w} height={h} fill={color ?? fondo} />))}
    </svg>
  )
}

function Cuadro({ n, actual, fondo }: { n: InfoNivel; actual: number; fondo: string }) {
  const aqui = useRef<HTMLAnchorElement>(null)
  // Con el camino avanzado, el nivel que toca queda fuera de la pantalla.
  useEffect(() => { aqui.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' }) }, [])
  const repaso = n.tipo === 'repaso'
  const caja = 'relative block h-20.5 min-w-0 flex-1 border-l-2 border-[#10262b]'
  const etiqueta = `Nivel ${n.nivel}, ${n.desempeno ? `${n.desempeno.codigo} ` : ''}${nombreNivel(n)}`
  const numero = <span className="text-lg leading-5 font-extrabold">{n.nivel}</span>

  if (n.nivel === actual) {
    return (
      <Link ref={aqui} to={`/juego/${n.nivel}`} aria-current="step" aria-label={`${etiqueta}: jugar`} className={cn(caja, 'z-10 grid scroll-mt-4 scroll-mb-56 place-content-center justify-items-center border-4 bg-maiz text-[#10262b] lg:scroll-mb-32')}>
        <span className="font-heading text-[1.9rem] leading-8 font-black [font-stretch:125%]">{n.nivel}</span>
        <span className="leading-5 font-extrabold motion-safe:animate-[saltar_1s_steps(5)_infinite]">Jugar</span>
      </Link>
    )
  }
  if (n.nivel > actual) {
    return (
      <div className={cn(caja, 'grid place-items-center border-border bg-background text-muted-foreground')} style={URDIMBRE}>
        <span className={cn('grid justify-items-center gap-0.5 bg-background px-1.5 py-1', repaso && 'border-2 border-dashed border-input')}>
          <span className="sr-only">Nivel </span>{numero}
          {repaso && <span className={cn('text-[0.8rem] leading-3.5 font-bold', ANGOSTA)}>Repaso</span>}
          <Lock className="size-3.5" strokeWidth={2.6} aria-hidden /><span className="sr-only">bloqueado</span>
        </span>
      </div>
    )
  }
  return (
    <Link
      to={`/juego/${n.nivel}`} aria-label={`${etiqueta}, superado con ${n.estrellas} de 3 estrellas`} style={{ background: repaso ? TINTA : fondo }}
      className={cn(caja, 'overflow-hidden text-[#10262b] focus-visible:z-10 focus-visible:overflow-visible', n.nivel === actual - 1 && 'motion-safe:animate-[tejer_1s_steps(12)]')}
    >
      {repaso ? (
        <span className="absolute top-1/2 left-1/2 grid h-18 w-17 -translate-1/2 place-content-center justify-items-center bg-maiz [clip-path:polygon(25%_0,75%_0,75%_10%,88%_10%,88%_22%,100%_22%,100%_78%,88%_78%,88%_90%,75%_90%,75%_100%,25%_100%,25%_90%,12%_90%,12%_78%,0_78%,0_22%,12%_22%,12%_10%,25%_10%)]">
          {numero}<span className={cn('text-[0.8rem] leading-3.5 font-bold', ANGOSTA)}>Repaso</span><Estrellas n={n.estrellas!} className="text-[#7a4300] [&_svg]:size-3.25" />
        </span>
      ) : (
        <>
          <Motivo nivel={n.nivel} fondo={fondo} />
          <span className="absolute bottom-0 left-0 grid justify-items-center border-t-2 border-r-2 border-[#10262b] bg-white px-1.5 py-0.5">{numero}<Estrellas n={n.estrellas!} className="text-[#7a4300] [&_svg]:size-3.25" /></span>
        </>
      )}
    </Link>
  )
}

function FilaTejida({ f, actual }: { f: Fila; actual: number }) {
  const empezada = f.niveles[0].nivel <= actual
  const fondo = f.desempeno ? TELA[f.desempeno.competencia] : '#07424d'
  return (
    <li className="flex break-inside-avoid border-t-2 border-[#10262b]">
      <div className={cn('grid w-26 shrink-0 content-center py-1 pr-1.5 pl-3 text-[0.875rem] leading-4 font-semibold lg:w-40 lg:text-[0.95rem] lg:leading-4.5', ANGOSTA, empezada ? 'text-white' : 'bg-muted text-foreground')} style={empezada ? { background: fondo } : undefined}>
        {f.desempeno ? <><strong className="text-[1.05rem] leading-5.5" style={empezada ? undefined : { color: COMPETENCIAS[f.desempeno.competencia].color }}>{f.desempeno.codigo}</strong>{f.desempeno.nombre}</> : f.tipo === 'arranque' ? 'Primeros pasos' : 'Todos los temas'}
      </div>
      {f.niveles.map((n) => <Cuadro key={n.nivel} n={n} actual={actual} fondo={fondo} />)}
    </li>
  )
}

export function Manto({ d }: { d: DatosCamino }) {
  const hoy = d.niveles[d.actual - 1]
  const color = (n: InfoNivel) => (n.desempeno ? HILO[n.desempeno.competencia] : n.tipo === 'arranque' ? '#ffffff' : '#ffc02e')
  return (
    <>
      <section aria-label="Tu avance" className="sangre bg-petroleo pt-1 text-white max-lg:-mt-6 lg:pt-6">
        <p className="mb-2.5 flex flex-wrap justify-between gap-x-4 text-lg">
          <span>Has tejido <strong>{d.actual - 1} de {d.niveles.length}</strong></span>
          <strong className="flex items-center gap-1.5"><Estrella />{d.estrellas} {d.estrellas === 1 ? 'estrella' : 'estrellas'}</strong>
        </p>
        <div aria-hidden className="flex h-5.5 gap-px">
          {d.niveles.map((n) => <span key={n.nivel} className="flex-1" style={{ background: n.nivel < d.actual ? color(n) : '#ffffff26' }} />)}
        </div>
        <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-[0.95rem] leading-5 lg:grid-cols-4">
          {CODIGOS.map((c) => {
            const suyos = d.niveles.filter((n) => n.desempeno?.competencia === c)
            return (
              <li key={c} className="flex gap-2">
                <span aria-hidden className="mt-1 size-3 shrink-0" style={{ background: HILO[c] }} />
                <span>{COMPETENCIAS[c].nombre} <strong className="whitespace-nowrap">{suyos.filter((n) => n.nivel < d.actual).length} de {suyos.length}</strong></span>
              </li>
            )
          })}
        </ul>
        <svg viewBox="0 0 3840 26" preserveAspectRatio="xMinYMin slice" aria-hidden className="mt-3 -ml-(--margen) block h-6.5 w-[calc(100%+2*var(--margen))]"><path d={FLECO} fill="#ffc02e" /></svg>
      </section>
      <h2 className="sr-only">Tu manto</h2>
      <ol className="gap-8 max-lg:sangre max-lg:px-0! lg:mt-6 lg:columns-2">
        {enFilas(d.niveles).map((f) => <FilaTejida key={f.niveles[0].nivel} f={f} actual={d.actual} />)}
      </ol>
      <p className="py-5 text-center font-semibold">{d.actual <= 77 ? 'Al terminar el manto siguen niveles mixtos, sin final.' : '¡Terminaste el manto! Los niveles mixtos siguen, sin final.'} Repite un nivel cuando quieras ganar más estrellas.</p>
      <div className="sangre sticky bottom-[calc(5rem+3px+env(safe-area-inset-bottom))] z-20 flex items-center justify-between gap-4 border-t-3 border-maiz bg-[#10262b] py-3 text-white [--ring:#4fc3d4] lg:bottom-0">
        <p className="min-w-0 leading-5"><strong className="block font-heading text-xl leading-6 font-black [font-stretch:125%]">Nivel {hoy.nivel}</strong>{nombreNivel(hoy)}</p>
        <Link to={`/juego/${hoy.nivel}`} className="flex h-14 shrink-0 items-center gap-2.5 bg-maiz px-6 font-heading text-xl font-black text-[#10262b] [font-stretch:125%] lg:px-10">Jugar <ArrowRight aria-hidden className="size-5" /></Link>
      </div>
    </>
  )
}

const Estrella = () => <span aria-hidden className="text-maiz">★</span>
