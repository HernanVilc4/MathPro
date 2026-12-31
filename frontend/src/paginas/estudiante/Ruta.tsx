import { Check, Flag, Pin } from 'lucide-react'
import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { Barra, Encabezado } from '@/comun/bloques'
import { CodigoDesempeno, CODIGOS, COMPETENCIAS, Nivel, TEMAS } from '@/comun/competencias'
import { Datos, Vacio } from '@/comun/estados'
import { Tejido } from '@/comun/Tejido'
import { Opciones } from '@/laboratorio/controles'
import { useDatos } from '@/lib/datos'
import { nota, plural } from '@/lib/formato'
import type { CodigoC, Repaso } from '@/lib/tipos'
import { cn } from '@/lib/utils'
import { PestanasRuta } from './PestanasRuta'
import { EmpezarPractica } from './acciones'
import type { PasoRuta } from './datos'

const ESTADO: Record<PasoRuta['estado'], string> = { completado: 'Completado', en_curso: 'En curso', pendiente: 'Pendiente' }
const H2 = 'font-heading text-[1.4rem] leading-7 font-extrabold'

/** Columna y fila del tema `i` en un zigzag de `n` columnas: las filas impares van de derecha a izquierda. */
const lugar = (i: number, n: number) => {
  const fila = Math.floor(i / n)
  return { col: fila % 2 ? n - (i % n) : (i % n) + 1, fila: fila + 1 }
}

/** Hilo hacia el tema siguiente: de lado dentro de la fila y hacia abajo al terminarla. */
function Hilo({ i, n, hecho, className }: { i: number; n: number; hecho: boolean; className: string }) {
  const baja = (i + 1) % n === 0
  return (
    <span
      aria-hidden
      className={cn(
        'absolute', hecho ? 'bg-foreground' : 'bg-border',
        baja ? 'top-full left-1/2 h-(--hueco) w-1 -translate-x-1/2' : 'top-[45%] h-1 w-(--hueco)',
        !baja && (lugar(i, n).fila % 2 ? 'left-full' : 'right-full'), className,
      )}
    />
  )
}

interface Vista { pasos: PasoRuta[]; elegido: PasoRuta; actual?: PasoRuta; filtro: CodigoC | null; elegir: (p: PasoRuta) => void }

function Telar({ pasos, elegido, actual, filtro, elegir }: Vista) {
  return (
    <ol aria-label="Los temas de tu ruta, en orden" className="grid grid-cols-4 gap-(--hueco) [--hueco:0.875rem] @2xl:grid-cols-5 @2xl:[--hueco:1rem]">
      {pasos.map((p, i) => {
        const { codigo, nombre, competencia } = p.desempeno
        const hecho = p.estado === 'completado'
        const apagado = filtro !== null && filtro !== competencia
        const [a, b] = [lugar(i, 4), lugar(i, 5)]
        return (
          <li
            key={codigo} style={{ '--col4': a.col, '--fila4': a.fila, '--col5': b.col, '--fila5': b.fila } as CSSProperties}
            className="relative col-start-(--col4) row-start-(--fila4) @2xl:col-start-(--col5) @2xl:row-start-(--fila5)"
          >
            {i < pasos.length - 1 && <><Hilo i={i} n={4} hecho={hecho} className="@2xl:hidden" /><Hilo i={i} n={5} hecho={hecho} className="@max-2xl:hidden" /></>}
            <button
              type="button" onClick={() => elegir(p)} aria-pressed={p === elegido} aria-label={`Paso ${p.orden}, ${codigo} ${nombre}, ${ESTADO[p.estado].toLowerCase()}`}
              style={{ borderColor: p === elegido ? 'var(--foreground)' : p.estado === 'pendiente' || apagado ? undefined : COMPETENCIAS[competencia].color }}
              className={cn(
                'relative flex size-full flex-col border-2 bg-card text-center text-[0.95rem] transition-transform hover:-translate-y-0.5',
                p === elegido && 'ring-3 ring-foreground', p === actual && 'bg-maiz text-[#10262b]',
              )}
            >
              <span className="relative block w-full bg-card text-foreground">
                <Tejido codigo={competencia} valor={hecho ? 100 : p.estado === 'en_curso' ? p.dominio : 0} className={cn('[&>rect:last-child]:hidden', apagado && 'opacity-20')} />
                {p.estado === 'pendiente' && <span className="absolute inset-0 grid place-items-center"><span className="min-w-6.5 bg-card px-1.5 font-heading text-lg leading-6.5 font-extrabold [font-stretch:125%]">{p.orden}</span></span>}
              </span>
              <span className={cn('flex min-h-6.5 w-full items-center justify-center gap-1 font-bold', apagado && p !== actual && 'text-muted-foreground')}>
                {hecho && <Check className="size-4" strokeWidth={3.4} aria-hidden />}<span>{codigo}</span>{p.fijado && <Pin className="size-3.5" aria-hidden />}
              </span>
              <span className={cn('hidden px-1 pb-2 leading-4.5 font-medium [overflow-wrap:anywhere] hyphens-auto @md:block @2xl:min-h-15.5', apagado && p !== actual && 'text-muted-foreground')}>{nombre}</span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}

function Lista({ pasos, elegido, filtro, elegir }: Vista) {
  return (
    <ol className="grid gap-x-8 @2xl:grid-cols-2">
      {pasos.filter((p) => !filtro || p.desempeno.competencia === filtro).map((p) => (
        <li key={p.desempeno.codigo} className="border-b">
          <button
            type="button" onClick={() => elegir(p)} aria-pressed={p === elegido}
            className={cn('grid min-h-13 w-full grid-cols-[1.75rem_3.75rem_minmax(0,1fr)_auto] items-center gap-2 px-2 py-1.5 text-left leading-5 hover:bg-muted', p === elegido && 'ring-3 ring-foreground ring-inset')}
          >
            <strong>{p.orden}</strong>
            <CodigoDesempeno codigo={p.desempeno.codigo} />
            <span className="font-semibold [overflow-wrap:anywhere]">{p.desempeno.nombre}</span>
            <span className="flex items-center gap-1 text-sm">{p.fijado && <Pin className="size-3.5" aria-label="Priorizado por tu docente" />}{p.estado === 'completado' && <Check className="size-4" strokeWidth={3} aria-hidden />}{ESTADO[p.estado]}</span>
          </button>
        </li>
      ))}
    </ol>
  )
}

function Apartado({ titulo, className, children }: { titulo: string; className?: string; children: ReactNode }) {
  return <div className={cn('text-[1.06rem] leading-relaxed', className)}><h3 className="text-[1.06rem] font-extrabold [font-stretch:100%]">{titulo}</h3>{children}</div>
}

/** El paso elegido: por qué toca, qué se aprende y qué hacer. */
function Elegido({ paso: p, total, actual, volver }: { paso: PasoRuta; total: number; actual?: PasoRuta; volver: () => void }) {
  const { codigo, nombre } = p.desempeno
  const adelantado = p.estado === 'pendiente' && p !== actual
  const boton = 'h-13 flex-auto px-3.5 text-[1.06rem]'
  return (
    <>
      <div className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2.5 font-bold lg:grid-cols-1">
        <p>Paso {p.orden} de {total}, {codigo}</p>
        <h2 className="order-1 col-span-full text-[1.65rem] leading-[1.1] font-black tracking-[-0.035em] [overflow-wrap:anywhere] hyphens-auto lg:order-none lg:text-[clamp(1.5rem,2.3vw,2rem)]">{nombre}</h2>
        <p className="lg:text-[1.06rem]">{ESTADO[p.estado]}</p>
      </div>
      <div className="grid gap-2.5">
        {p.dominio !== null && (
          <div className="flex items-center gap-3 font-bold">
            <Barra valor={p.dominio} color="var(--primary)" etiqueta={`Avance en ${nombre}`} className="h-3.5 flex-1" />{nota(p.dominio)} de 20
          </div>
        )}
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5"><Nivel nivel={p.nivel} />{p.fijado && <span className="inline-flex items-center gap-1.5 font-semibold"><Pin className="size-4" aria-hidden /> Priorizado por tu docente</span>}</p>
      </div>
      <Apartado titulo="Por qué te toca">
        <p>{p.motivo}</p>
        {p.mensaje && <p className="mt-1.5">{p.mensaje}</p>}
        {!p.evidencia_suficiente && p.estado !== 'completado' && <p className="mt-1.5">Aún es pronto: practica para confirmar tu nivel.</p>}
      </Apartado>
      <Apartado titulo="Qué vas a aprender" className="max-lg:hidden"><p>{TEMAS[codigo]?.idea}</p></Apartado>
      <div className="flex flex-wrap gap-2.5">
        {p.leccion && <Button asChild className={boton}><Link to={`/lecciones/${p.leccion}`}>{p.estado === 'completado' ? 'Ver lección' : adelantado ? 'Adelantar este tema' : p.estado === 'en_curso' ? 'Continuar lección' : 'Empezar lección'}</Link></Button>}
        <EmpezarPractica variant={p.leccion ? 'outline' : 'default'} className={boton} cuerpo={{ desempeno: codigo, tipo: p.accion === 'reto' ? 'reto' : 'independiente' }}>{p.accion === 'reto' ? 'Reto' : 'Practicar'}</EmpezarPractica>
        {actual && p !== actual && <Button variant="outline" className={boton} onClick={volver}>Volver a mi paso</Button>}
      </div>
    </>
  )
}

function Mapa({ pasos, repasos }: { pasos: PasoRuta[]; repasos: Repaso[] }) {
  const [codigo, setCodigo] = useState<string | null>(null)
  const [filtro, setFiltro] = useState<CodigoC | null>(null)
  const [vista, setVista] = useState<'tejido' | 'lista'>('tejido')
  const panel = useRef<HTMLDivElement>(null)
  const hechos = pasos.filter((p) => p.estado === 'completado').length
  const actual = pasos.find((p) => p.estado !== 'completado')
  const elegido = pasos.find((p) => p.desempeno.codigo === codigo) ?? actual ?? pasos[0]
  // En el celular el panel queda debajo del tejido: sin esto, tocar una figura parecería no hacer nada.
  const elegir = (p: PasoRuta) => { setCodigo(p.desempeno.codigo); requestAnimationFrame(() => panel.current?.scrollIntoView({ block: 'nearest' })) }
  const comun: Vista = { pasos, elegido, actual, filtro, elegir }
  return (
    <div className="grid gap-y-8 lg:-mt-(--arriba) lg:-mr-(--margen) lg:-mb-10 lg:min-h-dvh lg:grid-cols-[minmax(0,1.8fr)_minmax(17rem,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-8">
      <div className="min-w-0 lg:pt-(--arriba)">
        <Encabezado titulo="Mi ruta">Llevas {hechos} de {pasos.length} figuras tejidas. Toca una para ver por qué te toca.</Encabezado>
        <PestanasRuta />
        <div className="@container">
          {!actual && (
            <p className="mb-5 flex items-center gap-4 bg-exito-suave p-4 font-semibold text-exito"><Flag className="size-7 shrink-0" aria-hidden />¡Completaste tu ruta! Lograste los {pasos.length} temas. Los repasos evitan que se olviden.</p>
          )}
          <div className="mb-5 flex flex-wrap justify-end gap-x-3.5 gap-y-4 @xl:justify-between">
            <Opciones etiqueta="Cómo ver la ruta" sinTitulo valor={vista} alCambiar={setVista} opciones={[{ valor: 'tejido', texto: 'Tejido' }, { valor: 'lista', texto: 'Lista' }]} className="@xl:order-1 [&_label]:text-[0.95rem] [&_label+label]:border-l-0 [&>div]:gap-0" />
            <div role="group" aria-label="Resaltar una competencia" className="grid w-full grid-cols-4 gap-2 @xl:w-95">
              {CODIGOS.map((c) => {
                const suyos = pasos.filter((p) => p.desempeno.competencia === c)
                const listos = suyos.filter((p) => p.estado === 'completado').length
                return (
                  <button
                    key={c} type="button" aria-pressed={filtro === c} onClick={() => setFiltro(filtro === c ? null : c)}
                    aria-label={`${c} ${COMPETENCIAS[c].nombre}: ${listos} de ${suyos.length} temas completados`} title={COMPETENCIAS[c].nombre}
                    style={{ '--tono': COMPETENCIAS[c].color } as CSSProperties}
                    className="flex min-h-11 items-center justify-center gap-1.5 border-2 border-(--tono) text-[0.95rem] font-bold whitespace-nowrap hover:bg-muted aria-pressed:bg-(--tono) aria-pressed:text-background"
                  >
                    {c}<span className="font-medium">{listos}/{suyos.length}</span>
                  </button>
                )
              })}
            </div>
          </div>
          {vista === 'tejido' ? <Telar {...comun} /> : <Lista {...comun} />}
        </div>
      </div>
      <section aria-label="Paso elegido" aria-live="polite" className="bg-portada text-portada-texto max-lg:sangre max-lg:last:-mb-8 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <div ref={panel} tabIndex={-1} className="grid scroll-mb-20 gap-3.5 py-4.5 lg:sticky lg:top-0 lg:scroll-mb-0 lg:gap-5.5 lg:py-8 lg:pr-(--margen) lg:pl-8">
          <Elegido paso={elegido} total={pasos.length} actual={actual} volver={() => { elegir(actual!); panel.current?.focus() }} />
        </div>
      </section>
      {repasos.length > 0 && (
        <section aria-labelledby="repasos" className="min-w-0 lg:pb-10">
          <h2 id="repasos" className={cn(H2, 'mb-3')}>Repasos de hoy</h2>
          <ul>
            {repasos.map((r) => (
              <li key={r.desempeno.codigo} className="flex items-center gap-3 border-t-3 border-foreground py-3">
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{r.desempeno.nombre}</p>
                  <p className="flex items-center gap-2.5 text-muted-foreground"><CodigoDesempeno codigo={r.desempeno.codigo} />{plural(r.cantidad, 'ejercicio')}</p>
                </div>
                <EmpezarPractica variant="outline" aria-label={`Repasar ${r.desempeno.nombre}`} cuerpo={{ desempeno: r.desempeno.codigo, tipo: 'repaso' }}>Repasar</EmpezarPractica>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

export default function Ruta() {
  const consulta = useDatos<{ pasos: PasoRuta[]; repasos: Repaso[] }>('/mi/ruta')
  if (consulta.data?.pasos.length) return <Mapa {...consulta.data} />
  return (
    <>
      <Encabezado titulo="Mi ruta" />
      <PestanasRuta />
      <Datos consulta={consulta}>{() => <Vacio titulo="Tu ruta todavía no está lista">Aparece aquí al entregar tu diagnóstico.</Vacio>}</Datos>
    </>
  )
}
