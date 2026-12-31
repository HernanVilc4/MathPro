import { ArrowRight, BellRing, CalendarClock } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router'

import { Button } from '@/components/ui/button'
import { Semana } from '@/comun/Semana'
import { CodigoDesempeno, CODIGOS, COMPETENCIAS, Nivel } from '@/comun/competencias'
import { useUsuario } from '@/comun/sesion'
import { guardar, leer, Recorrido, type PasoRecorrido } from '@/comun/Recorrido'
import { Banda, Tejido } from '@/comun/Tejido'
import { Portada as Franja } from '@/comun/bloques'
import { fecha, nota, num, plural, vence } from '@/lib/formato'
import type { AsignacionMia, Mision, Nivel as TipoNivel } from '@/lib/tipos'
import { cn } from '@/lib/utils'
import { EmpezarPractica, rutaDeSiguiente } from './acciones'
import type { Inicio as DatosInicio } from './datos'

const H2 = 'font-heading text-[1.4rem] leading-7 font-extrabold'
/** Lo primero que toca hoy: una evaluación abierta, el diagnóstico o el siguiente tema de la ruta. */
function portada(d: DatosInicio) {
  if (d.intento_en_curso) return { sobre: 'Tus respuestas están guardadas', titulo: d.intento_en_curso.titulo, boton: 'Volver a la evaluación', a: `/rendir/${d.intento_en_curso.id}` }
  if (d.diagnostico_pendiente) return { sobre: 'Tus hilos están listos', titulo: 'Descubre por dónde empezar', detalle: 'Respondes unas preguntas y armamos una ruta hecha para ti. No necesitas estudiar antes.', boton: 'Hacer mi diagnóstico', a: '/evaluaciones' }
  if (!d.siguiente) return { sobre: 'Completaste tu ruta', titulo: 'Mantén lo aprendido', boton: 'Elegir una práctica', a: '/practicas' }
  const { desempeno, texto, tipo, lugar, minutos } = d.siguiente
  const orden = d.ruta.findIndex((p) => p.codigo === desempeno.codigo) + 1
  const donde = [orden && `Tema ${orden} de ${d.ruta.length}`, lugar && `lección ${lugar.orden} de ${lugar.total} de ${COMPETENCIAS[desempeno.competencia].nombre}`].filter(Boolean).join(', ')
  const detalle = `${texto}.${minutos ? ` ${tipo === 'leccion' ? 'Te toma' : 'Te faltan'} unos ${minutos} min.` : ''}`
  return { sobre: donde || 'Lo que toca hoy', detalle, titulo: desempeno.nombre, boton: 'Continuar', a: rutaDeSiguiente(d.siguiente) }
}

function Portada({ datos: d }: { datos: DatosInicio }) {
  const p = portada(d)
  return (
    <Franja className="py-0" data-recorrido="hoy">
      <div className="sangre px-0">{[3, 2].map((n) => <Banda key={n} rombos={n} pasos={d.ruta} actual={d.siguiente?.desempeno.codigo} className={n === 3 ? 'sm:hidden' : 'max-sm:hidden'} />)}</div>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-5 pt-4.5 pb-6 sm:pt-6 sm:pb-8">
        <div className="min-w-0 flex-[1_1_20rem]">
          <p className="mb-2 font-semibold sm:text-lg">{p.sobre}</p>
          <h1 className={cn('text-[clamp(1.75rem,7.5vw,4rem)] leading-none font-black tracking-tight break-words hyphens-auto', /\S{12}/.test(p.titulo) ? 'max-sm:text-[9vw]' : 'max-sm:text-[11vw]')}>{p.titulo}</h1>
          {p.detalle && <p className="mt-3 max-w-xl text-[1.06rem]">{p.detalle}</p>}
        </div>
        <Button asChild className="h-auto min-h-16 w-full justify-between px-5 text-xl font-bold sm:w-75 sm:px-6 [&_svg:not([class*='size-'])]:size-6"><Link to={p.a}>{p.boton} <ArrowRight /></Link></Button>
      </div>
    </Franja>
  )
}

function Marcador({ titulo, detalle, className, children }: { titulo: string; detalle: string; className: string; children: ReactNode }) {
  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-(--margen) py-4.5 text-white max-md:content-start sm:py-5', className)}>
      <div>
        <p className="font-heading text-[clamp(1.5rem,8vw,2rem)] leading-10 font-black tracking-tight [font-stretch:125%]">{titulo}</p>
        <p className="font-semibold">{detalle}</p>
      </div>
      {children}
    </div>
  )
}

function Reto({ reto: r }: { reto: Mision }) {
  return (
    <section className="bg-petroleo p-6 text-white max-xl:sangre max-xl:py-7">
      <h2 className={H2}>Reto del día</h2>
      <p className="mt-2 text-lg">{r.texto}</p>
      <p className="mt-1 mb-4 text-sm">{r.cumplida ? `¡Reto cumplido! Ganaste ${r.puntos} puntos.` : `Llevas ${r.avance} de ${r.meta}`}</p>
      {!r.cumplida && (
        <Button asChild className="h-auto min-h-13 bg-maiz px-5 text-base font-bold whitespace-normal text-[#10262b] hover:bg-maiz/85">
          <Link to={r.clave === 'laboratorio' ? '/laboratorio' : '/practicas'}>{r.clave === 'laboratorio' ? 'Ir al laboratorio' : 'Practicar'} y ganar {r.puntos} puntos</Link>
        </Button>
      )}
    </section>
  )
}

const HacerTarea = ({ a }: { a: AsignacionMia }) => (a.tipo === 'leccion'
  ? <Button asChild variant="outline"><Link to={`/lecciones?desempeno=${a.desempeno.codigo}`}>Ver lección<span className="sr-only"> de {a.desempeno.nombre}</span></Link></Button>
  : <EmpezarPractica variant="outline" cuerpo={{ asignacion: a.id }}>Empezar<span className="sr-only"> {a.desempeno.nombre}</span></EmpezarPractica>)

/** Lo que no conviene dejar para después: evaluaciones abiertas, tareas por vencer y repasos de hoy. */
function Avisos({ datos: d }: { datos: DatosInicio }) {
  const tareas = d.asignaciones.flatMap((a) => { const plazo = vence(a.vence); return plazo ? [{ a, plazo }] : [] })
  const repasos = d.repasos.reduce((t, r) => t + r.cantidad, 0)
  if (!tareas.length && !repasos && !d.evaluaciones_pendientes.length) return null
  const fila = 'flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t py-3'
  return (
    <section aria-labelledby="avisos" className="pt-9">
      <h2 id="avisos" className={cn(H2, 'mb-3 flex items-center gap-2.5')}><BellRing className="size-6" aria-hidden />No lo olvides</h2>
      <ul>
        {d.evaluaciones_pendientes.map((e) => <li key={`e${e.id}`} className={fila}><p className="min-w-48 flex-1"><strong>Evaluación:</strong> {e.titulo}</p><Button asChild variant="outline"><Link to="/evaluaciones">Ver evaluación</Link></Button></li>)}
        {tareas.map(({ a, plazo }) => <li key={a.id} className={fila}><p className="min-w-48 flex-1"><strong>{plazo}:</strong> tarea de {a.desempeno.nombre}</p><HacerTarea a={a} /></li>)}
        {repasos > 0 && <li className={fila}><p className="min-w-48 flex-1"><strong>Repaso de hoy:</strong> {plural(repasos, 'ejercicio')} para no olvidar lo que ya corregiste</p><Button asChild variant="outline"><Link to="/errores">Repasar</Link></Button></li>}
      </ul>
    </section>
  )
}

const RECORRIDO: PasoRecorrido[] = [
  { titulo: 'Tu ruta ya está lista', texto: 'En menos de un minuto te muestro dónde está cada cosa.' },
  { busca: '[data-recorrido="hoy"]', titulo: 'Lo que toca hoy', texto: 'Si no sabes por dónde empezar, toca este botón: te lleva a tu siguiente paso.' },
  { busca: 'nav a[href="/ruta"]', titulo: 'Tu ruta y tu progreso', texto: 'Mira tus 20 temas en el orden que más te conviene y cuánto has avanzado.' },
  { busca: 'nav a[href="/practicas"]', titulo: 'Practica', texto: 'Elige un tema y resuelve. Pedir una pista no te quita puntos.' },
  { busca: 'nav a[href="/juego"], nav[aria-label="Accesos rápidos"] button', titulo: 'Juega, prueba y repasa', texto: 'Crucinúmeros, el laboratorio y tus errores por corregir. En el celular están en «Más».' },
  { busca: 'section[aria-label="Nivel y racha"]', titulo: 'Un poco cada día', texto: 'Estudiar varios días seguidos hace crecer tu racha. No hace falta mucho tiempo.' },
  { titulo: 'Y no tengas miedo a fallar', texto: 'Cada error vuelve como un ejercicio parecido hasta que lo domines. Puedes ver este recorrido otra vez desde Mi perfil.' },
]

const PASOS = [
  ['Muestras lo que sabes hoy', 'Se guarda solo. Puedes dejar preguntas en blanco.'],
  ['Recibes tu ruta', '20 temas ordenados según lo que más te ayuda.'],
  ['Tejes a tu ritmo', 'Cada tela crece con lo que vas dominando.'],
]

/** Antes del diagnóstico todavía no hay nada que medir: se explica cómo empieza. */
function Bienvenida() {
  return (
    <>
      <section aria-labelledby="asi" className="min-w-0">
        <h2 id="asi" className={cn(H2, 'mb-3.5')}>Así funciona</h2>
        <ol>
          {PASOS.map(([titulo, detalle], i) => (
            <li key={titulo} className="grid grid-cols-[2.5rem_1fr] gap-3.5 border-t-3 border-foreground py-3.5">
              <span className="font-heading text-3xl leading-8 font-black [font-stretch:125%]">{i + 1}</span>
              <div><p className="text-[1.06rem] font-bold">{titulo}</p><p>{detalle}</p></div>
            </li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="tejido" className="min-w-0 max-xl:-mt-3">
        <h2 id="tejido" className={cn(H2, 'mb-4')}>Tu tejido empieza aquí</h2>
        <ul className="grid grid-cols-4 gap-3.25">
          {CODIGOS.map((c) => {
            const { nombre, color, icono: Icono } = COMPETENCIAS[c]
            return <li key={c}><Tejido codigo={c} valor={0} filas={20} /><Icono className="mx-auto mt-2.5 size-6" strokeWidth={2.4} style={{ color }} role="img" aria-label={nombre} /></li>
          })}
        </ul>
      </section>
    </>
  )
}

export default function Inicio({ datos: d }: { datos: DatosInicio }) {
  const { umbrales: u, id, nombres } = useUsuario()
  const pedido = Boolean(useLocation().state?.recorrido)
  const nivelDe = (v: number | null): TipoNivel | null => (v === null ? null : v >= u.destacado ? 'destacado' : v >= u.logrado ? 'logrado' : v >= u.en_proceso ? 'en_proceso' : 'inicial')
  const reto = d.misiones.find((m) => m.tipo === 'diario')
  const r = d.recomendacion
  const nuevo = d.diagnostico_pendiente
  const [recorrido, setRecorrido] = useState(() => !nuevo && !d.intento_en_curso && (pedido || leer(`recorrido-${id}`) === null))
  useEffect(() => { document.title = 'Inicio · MathPro' }, [])
  return (
    <>
      <Portada datos={d} />
      {recorrido && <Recorrido pasos={RECORRIDO} nombre={nombres} alTerminar={() => { guardar(`recorrido-${id}`, '1'); setRecorrido(false) }} />}
      {!nuevo && <section aria-label="Nivel y racha" className="sangre grid grid-cols-2 px-0">
        <Marcador titulo={`Nivel ${d.nivel}`} detalle={`${num(d.xp_nivel, 0)} de ${num(d.xp_meta, 0)} puntos`} className="bg-petroleo">
          <div role="progressbar" aria-label="Avance al siguiente nivel" aria-valuenow={d.xp_nivel} aria-valuemin={0} aria-valuemax={d.xp_meta} className="h-4 w-full max-w-65 border-2 border-white">
            <div className="h-full bg-maiz" style={{ width: `${(100 * d.xp_nivel) / d.xp_meta}%` }} />
          </div>
        </Marcador>
        <Marcador titulo={plural(d.racha, 'día')} detalle="de racha" className="bg-cochinilla"><Semana dias={d.dias_semana} /></Marcador>
      </section>}

      {!nuevo && !d.intento_en_curso && <Avisos datos={d} />}
      <div className="grid gap-x-12 gap-y-10 py-9 xl:grid-cols-[3fr_2fr]">
        {nuevo ? <Bienvenida /> : <section aria-labelledby="tejido" className="min-w-0">
          <h2 id="tejido" className={cn(H2, 'sm:text-[1.6rem]')}>Tu tejido</h2>
          <p className="mt-1.5 mb-5 text-muted-foreground sm:text-[1.05rem]">Cada tela crece con lo que vas dominando en esa competencia.</p>
          {/* En el teléfono las telas van en una fila y los nombres, debajo, en una lista: por eso cada <li> se abre en la misma cuadrícula. */}
          <ul className="grid grid-cols-4 gap-x-3.25 sm:gap-6">
            {d.competencias.map((c) => {
              const { nombre, color, icono: Icono } = COMPETENCIAS[c.codigo]
              return (
                <li key={c.codigo} className="max-sm:contents">
                  <div className="max-sm:mb-3">
                    <Tejido codigo={c.codigo} valor={c.dominio} filas={24} />
                    <p className="mt-2.5 flex items-center justify-between sm:mt-3" style={{ color }}>
                      <Icono className="size-5.5 max-[360px]:size-3.5 sm:size-6" strokeWidth={2.4} aria-hidden /><span className="font-heading text-[1.05rem] font-extrabold whitespace-nowrap sm:text-[1.35rem] sm:[font-stretch:125%]">{nota(c.dominio)}</span>
                    </p>
                  </div>
                  <div className="col-span-4 flex min-h-13 items-center gap-2.5 max-sm:order-1 sm:grid sm:justify-items-start sm:gap-2">
                    <Icono className="size-4.5 shrink-0 sm:hidden" strokeWidth={2.4} style={{ color }} aria-hidden />
                    <div className="min-w-0 flex-1">
                      <Link to={`/competencias#${c.codigo}`} className="flex min-h-11 items-center leading-snug underline-offset-4 hover:underline sm:mt-1 sm:block"><span><strong>{c.codigo}</strong> {nombre} <span className="block text-sm text-muted-foreground sm:hidden">{c.logrados} de {c.total} temas logrados</span></span></Link>
                    </div>
                    <Nivel nivel={nivelDe(c.dominio)} />
                    <p className="text-sm text-muted-foreground max-sm:hidden">{c.logrados} de {c.total} temas logrados</p>
                  </div>
                </li>
              )
            })}
          </ul>
          <Button asChild variant="outline" className="mt-5 h-13 px-5 text-base max-sm:w-full max-sm:justify-between sm:mt-6"><Link to="/competencias">Ver mis competencias <ArrowRight /></Link></Button>
        </section>}

        <div className="grid min-w-0 content-start gap-8">
          {reto && !nuevo && <Reto reto={reto} />}
          {r && (
            <section>
              <h2 className={H2}>Recomendado para ti</h2>
              <p className="mt-2 font-medium">{r.mensaje}</p>
              <p className="mt-1.5 flex flex-wrap items-center gap-2 text-sm"><CodigoDesempeno codigo={r.desempeno.codigo} /> {r.desempeno.nombre}</p>
              <p className="mt-1.5 text-sm text-muted-foreground">Por qué: {r.motivo}</p>
            </section>
          )}
          {d.asignaciones.length > 0 && (
            <section>
              <h2 className={cn(H2, 'mb-3')}>Tareas de tu docente</h2>
              <ul>
                {d.asignaciones.map((a) => (
                  <li key={a.id} className="flex flex-wrap items-center gap-3 border-t-3 border-foreground py-3">
                    <CalendarClock className="size-5 text-aviso" aria-hidden />
                    <div className="min-w-48 flex-1">
                      <p className="font-bold">{a.tipo_texto}: {a.desempeno.nombre}</p>
                      <p className="text-sm text-muted-foreground">{a.docente} · hasta el {fecha(a.vence, 'hora')}{a.instrucciones && ` · ${a.instrucciones}`}</p>
                    </div>
                    <HacerTarea a={a} />
                  </li>
                ))}
              </ul>
            </section>
          )}
          {d.repasos.length > 0 && (
            <section>
              <h2 className={cn(H2, 'mb-3')}>{plural(d.repasos.length, 'tema')} por repasar</h2>
              <ul>
                {d.repasos.slice(0, 3).map((x) => (
                  <li key={x.desempeno.codigo} className="border-t-3 border-foreground">
                    <EmpezarPractica
                      variant="ghost" cuerpo={{ desempeno: x.desempeno.codigo, tipo: 'repaso' }}
                      className="h-auto min-h-16 w-full justify-between gap-3 border-x-0 px-0 py-2 text-left whitespace-normal hover:px-2 [&>svg]:size-5"
                    >
                      <span className="grid flex-1 gap-0.5">
                        <span className="text-[1.05rem] font-bold">{x.desempeno.nombre}</span>
                        <span className="flex items-center gap-2.5 font-normal text-muted-foreground"><CodigoDesempeno codigo={x.desempeno.codigo} />{plural(x.cantidad, 'ejercicio')}</span>
                      </span>
                      <ArrowRight />
                    </EmpezarPractica>
                  </li>
                ))}
              </ul>
              {d.repasos.length > 3 && <Button asChild variant="link" className="px-0"><Link to="/errores">Ver todos los repasos</Link></Button>}
            </section>
          )}
        </div>
      </div>
    </>
  )
}
