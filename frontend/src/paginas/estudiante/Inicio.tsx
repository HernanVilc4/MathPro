import { ArrowRight, CalendarClock, Check } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { CodigoDesempeno, COMPETENCIAS, Nivel } from '@/comun/competencias'
import { useUsuario } from '@/comun/sesion'
import { Banda, Tejido } from '@/comun/Tejido'
import { Portada as Franja } from '@/comun/bloques'
import { fecha, num, plural, porc } from '@/lib/formato'
import type { Mision, Nivel as TipoNivel } from '@/lib/tipos'
import { cn } from '@/lib/utils'
import { EmpezarPractica, rutaDeSiguiente } from './acciones'
import type { Inicio as DatosInicio } from './datos'

const H2 = 'font-heading text-[1.4rem] leading-7 font-extrabold'
const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo']

/** Lo primero que toca hoy: una evaluación abierta, el diagnóstico o el siguiente tema de la ruta. */
function portada(d: DatosInicio) {
  if (d.intento_en_curso) return { sobre: 'Tus respuestas están guardadas', titulo: d.intento_en_curso.titulo, boton: 'Volver a la evaluación', a: `/rendir/${d.intento_en_curso.id}` }
  if (d.diagnostico_pendiente) return { sobre: 'Con tu diagnóstico armamos una ruta hecha para ti', titulo: 'Muestra lo que ya sabes', boton: 'Ir al diagnóstico', a: '/evaluaciones' }
  if (!d.siguiente) return { sobre: 'Completaste tu ruta', titulo: 'Mantén lo aprendido', boton: 'Elegir una práctica', a: '/practicas' }
  const { desempeno, texto } = d.siguiente
  const orden = d.ruta.findIndex((p) => p.codigo === desempeno.codigo) + 1
  return { sobre: `${orden ? `Tema ${orden} de ${d.ruta.length}. ` : ''}${texto}`, titulo: desempeno.nombre, boton: 'Continuar', a: rutaDeSiguiente(d.siguiente) }
}

function Portada({ datos: d }: { datos: DatosInicio }) {
  const p = portada(d)
  return (
    <Franja className="py-0">
      <div className="sangre px-0"><Banda pasos={d.ruta} actual={d.siguiente?.desempeno.codigo} /></div>
      <div className="flex flex-wrap items-end justify-between gap-6 pt-6 pb-8">
        <div className="min-w-0 flex-[1_1_20rem]">
          <p className="mb-2 font-semibold sm:text-lg">{p.sobre}</p>
          <h1 className="text-[clamp(1.75rem,7.5vw,4rem)] leading-none font-black tracking-tight break-words hyphens-auto">{p.titulo}</h1>
        </div>
        <Button asChild className="h-auto min-h-16 w-full justify-between px-6 text-xl font-bold sm:w-75 [&_svg:not([class*='size-'])]:size-6"><Link to={p.a}>{p.boton} <ArrowRight /></Link></Button>
      </div>
    </Franja>
  )
}

function Marcador({ titulo, detalle, className, children }: { titulo: string; detalle: string; className: string; children: ReactNode }) {
  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-(--margen) py-5 text-white', className)}>
      <div>
        <p className="font-heading text-[2rem] leading-10 font-black tracking-tight [font-stretch:125%]">{titulo}</p>
        <p className="font-semibold">{detalle}</p>
      </div>
      {children}
    </div>
  )
}

function Semana({ dias }: { dias: boolean[] }) {
  const hechos = DIAS.filter((_, i) => dias[i])
  return (
    <div role="img" aria-label={hechos.length ? `Esta semana estudiaste: ${hechos.join(', ')}` : 'Esta semana aún no estudias'} className="flex w-full max-w-65 justify-between">
      {DIAS.map((dia, i) => (
        <span key={dia} className="grid justify-items-center gap-1 text-xs font-semibold uppercase">
          <span className={cn('grid size-4.5 place-items-center border-2 border-white', dias[i] && 'bg-white text-cochinilla')}>{dias[i] && <Check className="size-3.5" strokeWidth={4} />}</span>
          {dia[0]}
        </span>
      ))}
    </div>
  )
}

function Reto({ reto: r }: { reto: Mision }) {
  return (
    <section className="bg-petroleo p-6 text-white">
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

export default function Inicio({ datos: d }: { datos: DatosInicio }) {
  const { umbrales: u } = useUsuario()
  const nivelDe = (v: number | null): TipoNivel | null => (v === null ? null : v >= u.destacado ? 'destacado' : v >= u.logrado ? 'logrado' : v >= u.en_proceso ? 'en_proceso' : 'inicial')
  const reto = d.misiones.find((m) => m.tipo === 'diario')
  const r = d.recomendacion
  useEffect(() => { document.title = 'Inicio · MathPro' }, [])
  return (
    <>
      <Portada datos={d} />
      <section aria-label="Nivel y racha" className="sangre grid px-0 md:grid-cols-2">
        <Marcador titulo={`Nivel ${d.nivel}`} detalle={`${num(d.xp_nivel, 0)} de ${num(d.xp_meta, 0)} puntos`} className="bg-petroleo">
          <div role="progressbar" aria-label="Avance al siguiente nivel" aria-valuenow={d.xp_nivel} aria-valuemin={0} aria-valuemax={d.xp_meta} className="h-4 w-full max-w-65 border-2 border-white">
            <div className="h-full bg-maiz" style={{ width: `${(100 * d.xp_nivel) / d.xp_meta}%` }} />
          </div>
        </Marcador>
        <Marcador titulo={plural(d.racha, 'día')} detalle="de racha" className="bg-cochinilla"><Semana dias={d.dias_semana} /></Marcador>
      </section>

      <div className="grid gap-x-12 gap-y-10 py-9 xl:grid-cols-[3fr_2fr]">
        <section aria-labelledby="tejido" className="min-w-0">
          <h2 id="tejido" className={cn(H2, 'sm:text-[1.6rem]')}>Tu tejido</h2>
          <p className="mt-1.5 mb-5 text-muted-foreground sm:text-[1.05rem]">Cada tela crece con lo que vas dominando en esa competencia.</p>
          <ul className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            {d.competencias.map((c) => {
              const { nombre, color, icono: Icono } = COMPETENCIAS[c.codigo]
              return (
                <li key={c.codigo} className="grid content-start justify-items-start">
                  <Tejido codigo={c.codigo} valor={c.dominio} filas={24} className="w-1/2 sm:w-full" />
                  <p className="mt-3 flex w-full items-center justify-between" style={{ color }}>
                    <Icono className="size-6" strokeWidth={2.4} aria-hidden /><span className="font-heading text-[1.35rem] font-extrabold [font-stretch:125%]">{porc(c.dominio)}</span>
                  </p>
                  <Link to={`/competencias#${c.codigo}`} className="mt-1 mb-2 min-h-11 leading-snug hover:underline"><strong>{c.codigo}</strong> {nombre}</Link>
                  <Nivel nivel={nivelDe(c.dominio)} />
                  <p className="mt-2 text-sm text-muted-foreground">{c.logrados} de {c.total} temas logrados</p>
                </li>
              )
            })}
          </ul>
          <Button asChild variant="outline" className="mt-6 h-13 px-5 text-base"><Link to="/competencias">Ver mis competencias <ArrowRight /></Link></Button>
        </section>

        <div className="grid min-w-0 content-start gap-8">
          {reto && <Reto reto={reto} />}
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
                    {a.tipo === 'leccion'
                      ? <Button asChild variant="outline"><Link to={`/lecciones?desempeno=${a.desempeno.codigo}`}>Ver lección</Link></Button>
                      : <EmpezarPractica variant="outline" cuerpo={{ asignacion: a.id }}>Empezar</EmpezarPractica>}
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
                      className="h-auto min-h-16 w-full justify-between gap-3 px-0 py-2 text-left whitespace-normal hover:px-2 [&>svg]:size-5"
                    >
                      <span className="grid flex-1 gap-0.5">
                        <span className="text-[1.05rem] font-bold">{x.desempeno.nombre}</span>
                        <span className="flex items-center gap-2.5 text-muted-foreground"><CodigoDesempeno codigo={x.desempeno.codigo} />{plural(x.cantidad, 'ejercicio')}</span>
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
