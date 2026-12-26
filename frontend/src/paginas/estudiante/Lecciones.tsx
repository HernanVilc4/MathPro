import { ArrowRight, Check, PartyPopper, Shuffle } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'

import { Encabezado } from '@/comun/bloques'
import { CODIGOS, COMPETENCIAS, competenciaDe, IconoCompetencia, TEMAS } from '@/comun/competencias'
import { DibujoTema } from '@/comun/DibujoTema'
import { Datos, Vacio } from '@/comun/estados'
import { useDatos } from '@/lib/datos'
import { cn } from '@/lib/utils'
import type { Inicio, LeccionResumen } from './datos'

const nombre = (l: LeccionResumen) => TEMAS[l.desempeno.codigo]?.nombre ?? l.desempeno.nombre

/** Un tema, una tarjeta. La otra forma de explicarlo se ofrece dentro de la lección, no aquí. */
function unaPorTema(lecciones: LeccionResumen[]) {
  const temas = new Map<string, LeccionResumen>()
  for (const l of lecciones) if (!temas.has(l.desempeno.codigo) || temas.get(l.desempeno.codigo)!.es_alternativa) temas.set(l.desempeno.codigo, l)
  return [...temas.values()].sort((a, b) => a.desempeno.codigo.localeCompare(b.desempeno.codigo))
}

function Vista({ lecciones }: { lecciones: LeccionResumen[] }) {
  const [parametros, setParametros] = useSearchParams()
  const { data: inicio } = useDatos<Inicio>('/mi/inicio')
  const temas = unaPorTema(lecciones)
  const codigo = parametros.get('desempeno')
  const pedido = temas.find((l) => l.desempeno.codigo === codigo)
  // Lo mismo que propone el Inicio; si allí toca practicar, la primera lección pendiente en el orden de su ruta.
  const enRuta = (inicio?.ruta ?? []).flatMap((p) => temas.find((l) => l.desempeno.codigo === p.codigo) ?? [])
  const pendientes = [...enRuta, ...temas].filter((l) => !l.completada)
  const siguiente = pedido
    ?? lecciones.find((l) => !l.completada && inicio?.siguiente?.tipo === 'leccion' && l.id === inicio.siguiente.id)
    ?? pendientes.find((l) => l.porcentaje > 0) ?? pendientes[0]
  // Una práctica puede pedir otra explicación del mismo tema: ahí sí se ofrece la alternativa.
  const otra = pedido && lecciones.find((l) => l.es_alternativa && l.id !== pedido.id && l.desempeno.codigo === pedido.desempeno.codigo)
  const activa = CODIGOS.find((c) => c === parametros.get('competencia')) ?? competenciaDe((siguiente ?? temas[0]).desempeno.codigo)
  const visibles = temas.filter((l) => l.desempeno.competencia === activa)

  return (
    <div className="grid gap-10">
      {codigo && !pedido && <p className="-mb-5 bg-aviso-suave p-4 font-semibold text-aviso">La lección {TEMAS[codigo] ? `de «${TEMAS[codigo].nombre}»` : 'que buscas'} todavía no está publicada. Mientras tanto, puedes seguir con otra.</p>}
      {siguiente ? (
        <div className="grid gap-3">
          <Link to={`/lecciones/${siguiente.id}`} className="group grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-4 bg-petroleo p-4 text-white sm:gap-x-8 sm:p-7 lg:grid-cols-[auto_minmax(0,1fr)_auto]">
            <span className="grid size-20 place-items-center bg-card text-foreground sm:size-36 lg:row-span-2"><DibujoTema codigo={siguiente.desempeno.codigo} className="size-15 sm:size-26" /></span>
            <span className="grid grid-cols-[minmax(0,1fr)] gap-1 lg:self-end">
              <span className="font-semibold sm:text-lg">{siguiente.porcentaje > 0 && !siguiente.completada ? 'Sigue donde te quedaste' : pedido ? 'El tema que elegiste' : 'Lo que sigue en tu ruta'}</span>
              <span className="font-heading text-[clamp(1.05rem,6vw,1.5rem)] leading-tight wrap-break-word font-extrabold [font-stretch:125%] max-[389px]:[font-stretch:100%] sm:text-4xl">{nombre(siguiente)}</span>
            </span>
            <span className="col-span-2 max-w-xl text-lg lg:col-span-1 lg:col-start-2 lg:self-start">{TEMAS[siguiente.desempeno.codigo]?.idea}</span>
            <span className="col-span-2 flex min-h-14 items-center justify-between gap-6 bg-maiz px-6 text-lg font-bold text-[#10262b] lg:col-span-1 lg:col-start-3 lg:row-span-2 lg:row-start-1">
              {siguiente.completada ? 'Repasar' : siguiente.porcentaje > 0 ? 'Continuar' : 'Empezar'}<ArrowRight className="size-6 transition-transform group-hover:translate-x-1" aria-hidden />
            </span>
          </Link>
          {otra && <Link to={`/lecciones/${otra.id}`} className="flex min-h-14 items-center gap-3 border-2 border-foreground bg-card px-5 text-lg font-bold hover:bg-muted"><Shuffle className="size-6 shrink-0" aria-hidden />¿No te quedó claro? Míralo explicado de otra forma</Link>}
        </div>
      ) : (
        <p className="flex items-center gap-4 bg-petroleo p-6 text-xl font-bold text-white"><PartyPopper className="size-8 shrink-0" aria-hidden />Completaste todas tus lecciones. Repasa la que quieras.</p>
      )}

      <section>
        <h2 className="mb-4 font-heading text-2xl font-extrabold">{siguiente ? 'O elige otro tema' : 'Elige un tema'}</h2>
        <div role="group" aria-label="Competencia" className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {CODIGOS.map((c) => {
            const suyas = temas.filter((l) => l.desempeno.competencia === c)
            const hechas = suyas.filter((l) => l.completada).length
            return (
              <button
                key={c} type="button" aria-pressed={activa === c} onClick={() => setParametros((p) => { p.set('competencia', c); return p }, { preventScrollReset: true })}
                className={cn('flex min-h-20 cursor-pointer flex-col gap-2.5 border-3 p-3 text-left sm:flex-row sm:items-center', activa === c ? 'border-foreground bg-card' : 'border-transparent bg-muted hover:border-input')}
              >
                <IconoCompetencia codigo={c} className="size-11" />
                <span className="grid gap-0.5"><span className="leading-tight font-bold">{COMPETENCIAS[c].nombre}</span><span className="text-sm text-muted-foreground">{hechas} de {suyas.length} listas</span></span>
              </button>
            )
          })}
        </div>

        <ul className="mt-5 grid gap-3 sm:grid-cols-3 xl:grid-cols-5">
          {visibles.map((l) => (
            <li key={l.id}>
              <Link to={`/lecciones/${l.id}`} className="group flex h-full items-center gap-4 border-2 bg-card p-3 hover:border-foreground sm:flex-col sm:items-stretch sm:p-0">
                <span className="grid size-20 shrink-0 place-items-center sm:h-36 sm:w-full" style={{ background: `color-mix(in oklab, var(--${activa.toLowerCase()}) 18%, var(--card))` }}>
                  <DibujoTema codigo={l.desempeno.codigo} className="size-14 transition-transform group-hover:scale-108 sm:size-24" />
                </span>
                <span className="grid flex-1 content-between gap-1.5 sm:gap-4 sm:p-4 sm:pt-1">
                  <span className="text-lg leading-snug font-bold">{nombre(l)}</span>
                  {l.completada
                    ? <span className="flex items-center gap-1.5 font-semibold text-exito"><Check className="size-5" strokeWidth={3} aria-hidden />Lista</span>
                    : <span className="text-muted-foreground">{l.porcentaje >= 80 ? 'Te falta poco' : l.porcentaje >= 40 ? 'Vas por la mitad' : l.porcentaje > 0 ? 'Ya empezaste' : 'Nueva'}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {!visibles.length && <Vacio titulo="Todavía no hay lecciones de esta competencia">Tu docente las publicará pronto.</Vacio>}
      </section>
    </div>
  )
}

export default function Lecciones() {
  const consulta = useDatos<LeccionResumen[]>('/mi/lecciones')
  return (
    <>
      <Encabezado titulo="Mis lecciones">Toca una y empieza.</Encabezado>
      <Datos consulta={consulta}>{(lecciones) => (lecciones.length ? <Vista lecciones={lecciones} /> : <Vacio titulo="Todavía no hay lecciones">Tu docente las publicará pronto.</Vacio>)}</Datos>
    </>
  )
}
