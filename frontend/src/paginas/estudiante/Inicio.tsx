import { ArrowRight, CalendarClock, CircleCheck, Clock, Flame, ListTodo, Sparkles, Star, Target } from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { Avatar } from '@/comun/Avatar'
import { Franja } from '@/comun/Logo'
import { Anillo, Barra, Indicador, Panel } from '@/comun/bloques'
import { CodigoDesempeno, COMPETENCIAS, IconoCompetencia } from '@/comun/competencias'
import { Grafico, Semanal } from '@/comun/graficos'
import { IconoInsignia } from '@/comun/insignias'
import { fecha, minutos, num, plural, porc } from '@/lib/formato'
import { EmpezarPractica, rutaDeSiguiente } from './acciones'
import type { Inicio as DatosInicio } from './datos'

function Portada({ datos: d }: { datos: DatosInicio }) {
  const hora = new Date().getHours()
  const saludo = hora < 12 ? 'Buenos días' : hora < 19 ? 'Buenas tardes' : 'Buenas noches'
  let mensaje = d.siguiente ? `Sigue donde lo dejaste. ${d.siguiente.texto}.` : 'Completaste tu ruta. Repasa o acepta un reto para mantener lo aprendido.'
  let accion = d.siguiente
    ? <Button asChild size="lg" className="h-11 bg-white text-base text-indigo-900 hover:bg-indigo-50"><Link to={rutaDeSiguiente(d.siguiente)}>Continuar aprendiendo <ArrowRight /></Link></Button>
    : <Button asChild size="lg" className="h-11 bg-white text-base text-indigo-900 hover:bg-indigo-50"><Link to="/practicas">Elegir una práctica <ArrowRight /></Link></Button>
  if (d.intento_en_curso) {
    mensaje = `Tienes «${d.intento_en_curso.titulo}» en curso. Tus respuestas están guardadas.`
    accion = <Button asChild size="lg" className="h-11 bg-white text-base text-indigo-900 hover:bg-indigo-50"><Link to={`/rendir/${d.intento_en_curso.id}`}>Volver a la evaluación <ArrowRight /></Link></Button>
  } else if (d.diagnostico_pendiente) {
    mensaje = 'Empecemos por conocer lo que ya sabes. Con tu diagnóstico armamos una ruta hecha para ti.'
    accion = <Button asChild size="lg" className="h-11 bg-white text-base text-indigo-900 hover:bg-indigo-50"><Link to="/evaluaciones">Ir al examen diagnóstico <ArrowRight /></Link></Button>
  }
  return (
    <section className="relative overflow-hidden rounded-2xl bg-[#312e81] text-white">
      <svg viewBox="0 0 500 160" className="absolute right-0 bottom-2 h-full opacity-40" preserveAspectRatio="xMaxYMax meet" aria-hidden>
        <path d="M120 160 210 70l44 40 74-84 70 78 40-34 62 90z" fill="#4f46e5" />
        <path d="M60 160Q200 60 330 130T500 110v50z" fill="#0f766e" />
      </svg>
      <div className="relative grid gap-6 p-6 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:p-8">
        {/* En el celular el avatar ya está en la barra superior; aquí solo empujaría «Continuar» fuera de la pantalla. */}
        <Avatar avatar={d.avatar} className="hidden size-24 sm:block" />
        <div className="max-w-xl">
          <h1 className="text-2xl font-semibold sm:text-3xl">{saludo}, {d.nombre}</h1>
          <p className="mt-2 text-indigo-100">{mensaje}</p>
          <div className="mt-5">{accion}</div>
        </div>
        <div className="w-full rounded-xl bg-white/10 p-4 sm:w-52">
          <p className="flex items-center gap-2 font-heading font-medium"><Star className="size-5 fill-amber-300 text-amber-300" aria-hidden /> Nivel {d.nivel}</p>
          <Barra valor={(100 * d.xp_nivel) / d.xp_meta} color="#fcd34d" etiqueta="Avance al siguiente nivel" className="mt-3" />
          <p className="mt-2 text-sm text-indigo-100">{num(d.xp_nivel, 0)} de {num(d.xp_meta, 0)} puntos</p>
        </div>
      </div>
      <Franja className="relative block" />
    </section>
  )
}

export default function Inicio({ datos: d }: { datos: DatosInicio }) {
  const meta = Math.min(100, (100 * d.minutos_hoy) / d.meta_diaria)
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="grid gap-6">
      <Portada datos={d} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Indicador etiqueta="Racha" icono={<Flame />} valor={plural(d.racha, 'día')} detalle={d.racha ? 'Sigue así' : 'Empieza hoy'} />
        <Indicador etiqueta="Tiempo de estudio" icono={<Clock />} valor={minutos(d.minutos_total)} detalle="en total" />
        <Indicador etiqueta="Completadas" icono={<CircleCheck />} valor={d.completadas} detalle="lecciones y prácticas" />
        <Indicador etiqueta="Pendientes" icono={<ListTodo />} valor={d.pendientes} detalle="repasos, tareas y evaluaciones" />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <Panel titulo="Tu avance" className="grid content-start">
          <div className="flex flex-wrap items-center gap-5">
            <Anillo valor={d.progreso} etiqueta="Progreso general" />
            <p className="min-w-32 flex-1 text-sm text-muted-foreground">Cuánto te acercas a lograr los 20 temas. No es una nota.</p>
          </div>
          <div className="mt-5 grid gap-2 border-t pt-4">
            <p className="flex items-center justify-between text-sm"><span className="flex items-center gap-2"><Target className="size-4 text-primary" aria-hidden /> Meta de hoy</span><span className="tabular-nums">{d.minutos_hoy} de {d.meta_diaria} min</span></p>
            <Barra valor={meta} color={meta >= 100 ? 'var(--exito)' : 'var(--serie-pre)'} etiqueta="Meta diaria de estudio" />
          </div>
        </Panel>

        <Panel titulo="Recomendado para hoy" className="lg:col-span-2">
          <div className="grid gap-3">
            {d.recomendacion && (
              <div className="rounded-lg bg-secondary p-4 text-secondary-foreground">
                <p className="flex items-start gap-2 font-medium"><Sparkles className="mt-0.5 size-5 shrink-0" aria-hidden /> {d.recomendacion.mensaje}</p>
                <p className="mt-2 flex flex-wrap items-center gap-2 text-sm"><CodigoDesempeno codigo={d.recomendacion.desempeno.codigo} /> {d.recomendacion.desempeno.nombre}</p>
                <p className="mt-2 text-sm opacity-85">Por qué: {d.recomendacion.motivo}</p>
              </div>
            )}
            {d.asignaciones.map((a) => (
              <div key={a.id} className="flex flex-wrap items-center gap-3 rounded-lg border p-3">
                <CalendarClock className="size-5 text-aviso" aria-hidden />
                <div className="min-w-48 flex-1">
                  <p className="font-medium">{a.tipo_texto}: {a.desempeno.nombre}</p>
                  <p className="text-sm text-muted-foreground">{a.docente} · hasta el {fecha(a.vence, 'hora')}{a.instrucciones && ` · ${a.instrucciones}`}</p>
                </div>
                {a.tipo === 'leccion'
                  ? <Button asChild size="sm" variant="outline"><Link to={`/lecciones?desempeno=${a.desempeno.codigo}`}>Ver lección</Link></Button>
                  : <EmpezarPractica size="sm" variant="outline" cuerpo={{ asignacion: a.id }}>Empezar</EmpezarPractica>}
              </div>
            ))}
            {d.repasos.slice(0, 3).map((r) => (
              <div key={r.desempeno.codigo} className="flex flex-wrap items-center gap-3 rounded-lg border p-3">
                <CodigoDesempeno codigo={r.desempeno.codigo} />
                <p className="min-w-40 flex-1">{r.desempeno.nombre}<span className="block text-sm text-muted-foreground">{plural(r.cantidad, 'repaso')} para hoy</span></p>
                <EmpezarPractica size="sm" variant="outline" cuerpo={{ desempeno: r.desempeno.codigo, tipo: 'repaso' }}>Repasar</EmpezarPractica>
              </div>
            ))}
            {!d.recomendacion && !d.asignaciones.length && !d.repasos.length && (
              <p className="text-muted-foreground">{d.diagnostico_pendiente ? 'Tus recomendaciones aparecerán cuando termines el diagnóstico.' : 'Estás al día. Continúa con tu ruta.'}</p>
            )}
          </div>
        </Panel>
      </div>

      <section aria-labelledby="titulo-competencias">
        <h2 id="titulo-competencias" className="mb-3 text-lg font-medium">Tus competencias</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {d.competencias.map((c) => (
            <Link key={c.codigo} to={`/competencias#${c.codigo}`} className="group grid gap-3 rounded-xl border bg-card p-4 outline-none transition-shadow hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50">
              <div className="flex items-center gap-3">
                <IconoCompetencia codigo={c.codigo} />
                <p className="font-medium">{COMPETENCIAS[c.codigo].nombre}</p>
              </div>
              <Barra valor={c.dominio ?? 0} color={COMPETENCIAS[c.codigo].color} etiqueta={`Avance en ${COMPETENCIAS[c.codigo].nombre}`} />
              <p className="flex justify-between text-sm text-muted-foreground"><span>Avance {porc(c.dominio)}</span><span>{c.logrados} de {c.total} logrados</span></p>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel titulo="Misiones" accion={<Button asChild variant="link" size="sm"><Link to="/logros">Ver todas</Link></Button>}>
          <ul className="grid gap-4">
            {d.misiones.slice(0, 4).map((m) => (
              <li key={`${m.tipo}-${m.clave}`} className="grid gap-1.5">
                <p className="flex justify-between gap-3 text-sm"><span>{m.cumplida && <CircleCheck className="mr-1.5 inline size-4 text-exito" aria-label="Cumplida" />}{m.texto}</span><span className="shrink-0 text-muted-foreground">{m.tipo === 'diario' ? 'Hoy' : 'Semana'} · +{m.puntos}</span></p>
                <Barra valor={(100 * m.avance) / m.meta} color={m.cumplida ? 'var(--exito)' : 'var(--primary)'} etiqueta={m.texto} />
              </li>
            ))}
          </ul>
          {d.logros.length > 0 && (
            <div className="mt-5 border-t pt-4">
              <p className="mb-3 text-sm text-muted-foreground">Últimos logros</p>
              <ul className="flex flex-wrap gap-2">
                {d.logros.map((l) => <li key={l.codigo} className="flex items-center gap-2 rounded-full bg-aviso-suave px-3 py-1.5 text-sm text-aviso"><IconoInsignia icono={l.icono} className="size-4" />{l.nombre}</li>)}
              </ul>
            </div>
          )}
        </Panel>
        <Grafico
          titulo="Tu evolución" descripcion="Aciertos al primer intento por semana" alto={230}
          vacio={!d.evolucion.some((s) => s.porcentaje !== null)}
          tabla={{ columnas: ['Semana', 'Aciertos', 'Ejercicios', 'Minutos'], filas: d.evolucion.map((s) => [fecha(s.semana), porc(s.porcentaje), s.ejercicios, s.minutos]) }}
        >
          <Semanal datos={d.evolucion as never} campo="porcentaje" nombre="Aciertos" unidad="%" maximo={100} />
        </Grafico>
      </div>
    </motion.div>
  )
}
