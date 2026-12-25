import { ArrowRight } from 'lucide-react'
import { useState } from 'react'

import { Solucion } from '@/comun/Solucion'
import { Texto } from '@/comun/Texto'
import { BOTON_PORTADA, Encabezado, Portada } from '@/comun/bloques'
import { CodigoDesempeno } from '@/comun/competencias'
import { Datos, Vacio } from '@/comun/estados'
import { Opciones } from '@/laboratorio/controles'
import { useDatos } from '@/lib/datos'
import { DIFICULTADES, fecha, num, plural } from '@/lib/formato'
import type { DatosVisual, Desempeno, Repaso, Solucion as DatosSolucion } from '@/lib/tipos'
import { cn } from '@/lib/utils'
import { Visual } from '@/visuales/Visual'
import { EmpezarPractica } from './acciones'

type EstadoError = 'pendiente' | 'en_repaso' | 'superado'
interface Fila {
  id: number
  desempeno: Desempeno
  enunciado: string
  visual: DatosVisual | null
  respuesta_dada: string
  solucion: DatosSolucion
  tipo_error: string
  tipo_error_texto: string
  intentos: number
  fecha: string
  dificultad: number
  estado: EstadoError
  estado_texto: string
  repasos_correctos: number
  proximo_repaso: string | null
  toca_hoy: boolean
}
type Cuenta = Record<EstadoError, number>

const FILTROS: { valor: EstadoError | 'todos'; texto: string }[] = [
  { valor: 'pendiente', texto: 'Por recuperar' }, { valor: 'en_repaso', texto: 'En repaso' }, { valor: 'superado', texto: 'Superados' }, { valor: 'todos', texto: 'Todos' },
]

function Conteo({ conteo, className }: { conteo: Cuenta; className?: string }) {
  return (
    <dl className={cn('grid grid-cols-3 gap-x-3 lg:gap-x-10', className)}>
      {FILTROS.slice(0, 3).map(({ valor, texto }) => (
        <div key={valor} className="flex flex-col-reverse justify-end">
          <dt className="text-[0.95rem] whitespace-nowrap lg:text-base">{texto.toLowerCase()}</dt>
          <dd className="font-heading text-[2rem] leading-9 font-black [font-stretch:125%] lg:text-[2.4rem] lg:leading-[2.6rem]">{num(conteo[valor as EstadoError])}</dd>
        </div>
      ))}
    </dl>
  )
}

function Detalle({ e, meta }: { e: Fila; meta: number }) {
  const superado = e.estado === 'superado'
  return (
    <div className="grid gap-4">
      <div className="max-lg:hidden">
        <CodigoDesempeno codigo={e.desempeno.codigo} className="text-base" />
        <Texto className="mt-1.5 text-[1.35rem] leading-[1.4] font-semibold">{e.enunciado}</Texto>
      </div>
      {e.visual && <Visual datos={e.visual} />}
      <dl className="grid grid-cols-[1fr_1.4fr] gap-[3px] *:bg-aviso-suave *:px-3.5 *:py-3 lg:grid-cols-2">
        <div><dt className="text-sm">Respondiste</dt><dd className="text-lg leading-snug font-bold break-words lg:text-xl"><Texto linea>{e.respuesta_dada || 'Sin respuesta'}</Texto></dd></div>
        <div><dt className="text-sm">Posible causa</dt><dd className="leading-snug font-bold lg:text-xl">{e.tipo_error_texto}</dd></div>
      </dl>
      <Solucion solucion={e.solucion} />
      {!superado && (
        <p className="flex items-center gap-2.5 font-semibold">
          <span aria-hidden className="flex shrink-0 gap-1">
            {Array.from({ length: meta }, (_, i) => <span key={i} className={cn('h-3.5 w-6.5 border-2', i < e.repasos_correctos ? 'border-exito bg-exito' : 'border-input')} />)}
          </span>
          <span>Llevas {e.repasos_correctos} de {meta} repasos correctos en días distintos.</span>
        </p>
      )}
      <p className="text-sm text-muted-foreground">{e.estado_texto} · {DIFICULTADES[e.dificultad]} · {fecha(e.fecha)} · {plural(e.intentos, 'intento')}</p>
      {!superado && <EmpezarPractica className="h-13 text-lg sm:justify-self-start sm:px-5" cuerpo={{ desempeno: e.desempeno.codigo, tipo: 'repaso' }}>Practicar otros parecidos</EmpezarPractica>}
    </div>
  )
}

export default function Errores() {
  const [estado, setEstado] = useState<EstadoError | 'todos'>('pendiente')
  const [elegido, setElegido] = useState<number>()
  const consulta = useDatos<{ errores: Fila[]; conteo: Cuenta; repasos_para_superar: number; repasos: Repaso[] }>(`/mi/errores${estado === 'todos' ? '' : `?estado=${estado}`}`, { conservar: true })
  return (
    <>
      <Encabezado titulo="Mis errores">
        <p>Aquí los errores trabajan a tu favor: vuelven como ejercicios parecidos para que no se olviden.</p>
        {consulta.data && <Conteo conteo={consulta.data.conteo} className="mt-4 lg:hidden" />}
      </Encabezado>
      <Datos consulta={consulta}>
        {({ errores, conteo, repasos_para_superar: meta, repasos }) => {
          const actual = errores.find((e) => e.id === elegido) ?? errores[0]
          const hoy = repasos.reduce((n, r) => n + r.cantidad, 0)
          const [primero, ...otros] = repasos
          return (
            <>
              <Portada className="grid gap-x-12 gap-y-4 lg:grid-cols-[1fr_auto] lg:py-7">
                <div>
                  <h2 className="text-[1.45rem] leading-[1.2] font-extrabold tracking-tight lg:text-[2.1rem] lg:font-black">{hoy ? `Tocan hoy: ${plural(hoy, 'ejercicio')}` : 'Hoy no te toca repasar'}</h2>
                  <p className="mt-1.5 max-w-2xl lg:text-[1.05rem]">
                    {primero && `${plural(repasos.length, 'tema')}. Empiezas por ${primero.desempeno.codigo}, ${primero.desempeno.nombre.toLowerCase()}. `}
                    Con {plural(meta, 'acierto')} en días distintos, cada error queda superado.
                  </p>
                </div>
                <Conteo conteo={conteo} className="max-lg:hidden" />
                {primero && <EmpezarPractica size="lg" className={BOTON_PORTADA} cuerpo={{ desempeno: primero.desempeno.codigo, tipo: 'repaso' }}>Empezar repaso <ArrowRight /></EmpezarPractica>}
              </Portada>
              {otros.length > 0 && (
                <section className="mt-6">
                  <h2 className="text-[1.4rem] leading-7 font-extrabold tracking-tight">También tocan hoy</h2>
                  <ul className="mt-3 border-t-3 border-foreground lg:grid lg:grid-cols-2 lg:gap-x-9">
                    {otros.map((r) => (
                      <li key={r.desempeno.codigo} className="flex items-center gap-3 border-b py-2.5">
                        <CodigoDesempeno codigo={r.desempeno.codigo} />
                        <p className="min-w-0 flex-1 leading-snug font-semibold">{r.desempeno.nombre}<span className="block text-sm font-normal text-muted-foreground">{plural(r.cantidad, 'ejercicio')}</span></p>
                        <EmpezarPractica variant="outline" cuerpo={{ desempeno: r.desempeno.codigo, tipo: 'repaso' }}>Repasar<span className="sr-only"> {r.desempeno.nombre}</span></EmpezarPractica>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              <Opciones etiqueta="Mostrar" className="mt-7" valor={estado} alCambiar={setEstado} opciones={FILTROS} />
              {actual
                ? (
                  <div className="mt-6 grid items-start gap-x-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
                    <section>
                      <h2 className="mb-3.5 text-[1.4rem] leading-7 font-extrabold tracking-tight">{estado === 'todos' ? 'Todos mis errores' : FILTROS.find((f) => f.valor === estado)?.texto}</h2>
                      <ul className="lg:grid lg:gap-2.5">
                        {errores.map((e) => {
                          const abierto = e === actual
                          return (
                            <li key={e.id} className="border-t-3 border-foreground lg:border-0">
                              <button
                                type="button" aria-pressed={abierto}
                                onClick={({ currentTarget: b }) => { setElegido(e.id); requestAnimationFrame(() => b.scrollIntoView({ block: 'nearest' })) }}
                                className={cn('flex min-h-19 w-full items-center gap-3 py-2.5 text-left lg:border-3 lg:bg-card lg:px-4 lg:py-3.5', abierto ? 'lg:border-foreground' : 'lg:border-transparent lg:hover:border-input')}
                              >
                                <span className="grid min-w-0 flex-1 gap-0.5">
                                  <CodigoDesempeno codigo={e.desempeno.codigo} />
                                  <Texto linea className={cn('leading-snug font-semibold', abierto ? 'max-lg:text-[1.05rem] lg:line-clamp-2' : 'line-clamp-2')}>{e.enunciado}</Texto>
                                  <span className="text-[0.95rem] text-muted-foreground">
                                    {[...(estado === 'todos' ? [e.estado_texto] : []), ...(e.proximo_repaso ? [`Próximo repaso: ${e.toca_hoy ? 'hoy' : fecha(e.proximo_repaso)}`] : [])].join(' · ')}
                                  </span>
                                </span>
                                {!abierto && <ArrowRight className="size-5 shrink-0 lg:hidden" aria-hidden />}
                              </button>
                              {abierto && <div className="pt-1 pb-6 lg:hidden"><Detalle e={e} meta={meta} /></div>}
                            </li>
                          )
                        })}
                      </ul>
                    </section>
                    <section aria-label="Error elegido" tabIndex={0} className="sticky top-6 max-h-[calc(100dvh-3rem)] overflow-y-auto bg-card px-7 py-6.5 max-lg:hidden"><Detalle key={actual.id} e={actual} meta={meta} /></section>
                  </div>
                )
                : <div className="mt-6"><Vacio titulo={estado === 'superado' ? 'Aún no superas errores: paso a paso' : 'Nada por aquí'}>{estado === 'pendiente' && 'No tienes errores por recuperar.'}</Vacio></div>}
            </>
          )
        }}
      </Datos>
    </>
  )
}
