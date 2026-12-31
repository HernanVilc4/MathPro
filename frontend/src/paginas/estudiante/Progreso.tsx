import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Encabezado, Panel, Portada } from '@/comun/bloques'
import { COMPETENCIAS } from '@/comun/competencias'
import { Datos } from '@/comun/estados'
import { Comparar, Historial, Matriz, SIN_CAJA, tablaSemanas } from '@/comun/evolucion'
import { BarrasSemana, Grafico, Semanal } from '@/comun/graficos'
import { useDatos } from '@/lib/datos'
import { minutos, nota, num, plural, porc } from '@/lib/formato'
import type { Comparacion, FilaMatriz, Hecho, Resumen, ResumenCompetencia, Semana } from '@/lib/tipos'
import { cn } from '@/lib/utils'
import { PestanasRuta } from './PestanasRuta'

interface DatosProgreso {
  progreso: number
  matriz: FilaMatriz[]
  competencias: ResumenCompetencia[]
  evolucion: Semana[]
  comparacion: Comparacion
  resumen: Resumen
  historial: Hecho[]
}

const H2 = 'font-heading text-[1.4rem] leading-7 font-extrabold'
const suma = (cs: ResumenCompetencia[], campo: 'logrados' | 'total') => cs.reduce((t, c) => t + c[campo], 0)

function Cifra({ valor, nombre, detalle }: { valor: string; nombre: string; detalle: string }) {
  return (
    <div>
      <p className="font-heading text-[1.4rem] leading-8 font-black whitespace-nowrap [font-stretch:125%]">{valor}</p>
      <p className="font-semibold">{nombre}</p>
      <p className="text-[0.95rem] leading-5">{detalle}</p>
    </div>
  )
}

/** Del diagnóstico (círculo) a hoy (cuadrado). Las dos cifras van escritas debajo, cada una hacia fuera de su marca. */
function Recorrido({ c }: { c: ResumenCompetencia }) {
  const { nombre, color, icono: Icono } = COMPETENCIAS[c.codigo]
  const marcas = [
    { valor: c.inicial, texto: nota(c.inicial), hoy: false },
    { valor: c.dominio, texto: `Hoy ${nota(c.dominio)}`, hoy: true },
  ].flatMap((m) => (m.valor === null ? [] : [{ ...m, valor: m.valor }])).sort((a, b) => a.valor - b.valor)
  const [desde, hasta] = [marcas[0]?.valor ?? 0, marcas.at(-1)?.valor ?? 0]
  return (
    <li className="border-t py-3.5">
      <p className="flex items-center gap-2 font-bold"><Icono className="size-5" strokeWidth={2.4} style={{ color }} aria-hidden />{nombre}</p>
      {marcas.length === 0 ? <p className="mt-1 text-muted-foreground">Sin datos</p> : (
        <div role="img" aria-label={`Diagnóstico ${c.inicial === null ? 'sin datos' : nota(c.inicial)}, hoy ${c.dominio === null ? 'sin datos' : nota(c.dominio)}`}>
          <div className="relative my-1.5 h-6">
            <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-border" />
            <span className="absolute top-1/2 h-1.5 -translate-y-1/2" style={{ left: `${desde}%`, width: `${hasta - desde}%`, background: color }} />
            {marcas.map((m) => (
              <span
                key={m.texto} style={{ left: `${m.valor}%`, borderColor: color, background: m.hoy ? color : undefined }}
                className={cn('absolute top-1/2 -translate-1/2', m.hoy ? 'z-1 size-4' : 'size-5.5 rounded-full border-3 bg-background', !m.hoy && marcas.length > 1 && hasta - desde < 3 && 'size-7.5')}
              />
            ))}
          </div>
          <div className="grid gap-x-2 tabular-nums lg:text-lg" style={{ gridTemplateColumns: `minmax(max-content, ${desde}%) minmax(0, ${hasta - desde}%) minmax(max-content, 1fr)` }}>
            {marcas.map((m, i) => <span key={m.texto} className={cn(i ? 'col-start-3' : 'text-right', m.hoy && 'font-bold')}>{m.texto}</span>)}
          </div>
        </div>
      )}
    </li>
  )
}

/** Las competencias con algún tema cuyo nivel todavía se apoya en pocas respuestas. */
function porConfirmar({ matriz, competencias }: DatosProgreso) {
  const faltan = competencias.filter((c) => matriz.some((f) => f.competencia === c.codigo && f.nivel && !f.evidencia_suficiente))
  if (!faltan.length) return ''
  if (faltan.length === competencias.length) return ' El nivel aún se está confirmando.'
  return ` En ${new Intl.ListFormat('es').format(faltan.map((c) => COMPETENCIAS[c.codigo].nombre))} el nivel aún se está confirmando.`
}

function Vista({ d }: { d: DatosProgreso }) {
  const [todo, setTodo] = useState(false)
  const conAciertos = d.evolucion.filter((s) => s.porcentaje !== null).slice(-4)
  const subida = conAciertos.length > 1 ? (conAciertos.at(-1)!.porcentaje! - conAciertos[0].porcentaje!) / 5 : 0
  const tabla = tablaSemanas(d.evolucion)
  const estudio = d.historial.filter((h) => h.tipo !== 'ingreso' && h.tipo !== 'salida')
  const ultimos = (estudio.length ? estudio : d.historial).slice(0, 4)
  return (
    <>
      <Portada aria-label="Resumen" className="flex flex-wrap items-center gap-x-14 gap-y-6 lg:pb-8">
        <div>
          <p className="font-heading text-[3.9rem] leading-none font-black tracking-[-0.03em] whitespace-nowrap [font-stretch:125%] lg:text-[5.25rem]">{suma(d.competencias, 'logrados')} de {suma(d.competencias, 'total')}</p>
          <p className="mt-1.5 text-lg font-semibold">temas logrados</p>
          <p className="text-[0.95rem]">Llevas {porc(d.progreso)} del camino para lograrlos todos</p>
        </div>
        <div className="grid flex-[1_1_18rem] grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] gap-4.5">
          <Cifra valor={num(d.resumen.ejercicios, 0)} nombre="ejercicios" detalle={`${num(d.resumen.primer_intento, 0)} al primer intento`} />
          <Cifra valor={num(d.resumen.con_ayuda, 0)} nombre="con ayuda" detalle="También es aprender" />
          <Cifra valor={minutos(d.resumen.minutos)} nombre="de estudio" detalle={`en ${plural(d.resumen.dias_activos, 'día')}`} />
          <Cifra valor={num(d.resumen.errores_superados, 0)} nombre="errores superados" detalle={`${num(d.resumen.errores_pendientes, 0)} por recuperar`} />
        </div>
      </Portada>
      <div className="grid gap-y-10 pt-7">
        <div className="grid gap-x-13 gap-y-10 lg:grid-cols-[minmax(0,14fr)_minmax(0,13fr)]">
          <section>
            <h2 className={H2}>De tu diagnóstico a hoy</h2>
            <p className="mt-1.5 mb-3.5 text-muted-foreground">De 0 a 20. El círculo es donde empezaste; el cuadrado, donde estás.{porConfirmar(d)}</p>
            <ul>{d.competencias.map((c) => <Recorrido key={c.codigo} c={c} />)}</ul>
          </section>
          <div className="grid min-w-0 content-start gap-9">
            <Grafico
              className={SIN_CAJA} titulo="Aciertos al primer intento" alto={200} tabla={tabla} vacio={!conAciertos.length}
              descripcion={subida >= 0.1 ? `Subiste ${num(subida)} ${num(subida) === '1' ? 'punto' : 'puntos'} en tus últimas ${conAciertos.length} semanas de práctica.` : 'Tus últimas semanas de práctica, de 0 a 20.'}
            >
              <BarrasSemana datos={conAciertos as never} campo="porcentaje" nombre="Aciertos" />
            </Grafico>
            <section>
              <h2 className={cn(H2, 'mb-3.5')}>Lo último que hiciste</h2>
              <Historial hechos={todo ? d.historial : ultimos} paraEstudiante />
              {d.historial.length > ultimos.length && <Button variant="outline" className="mt-3" aria-expanded={todo} onClick={() => setTodo(!todo)}>{todo ? 'Ver solo lo último' : 'Ver todo el historial'}</Button>}
            </section>
          </div>
        </div>
        <section aria-labelledby="comparacion" className="grid gap-4"><h2 id="comparacion" className={H2}>Del examen inicial al final</h2><Comparar c={d.comparacion} paraEstudiante /></section>
        <Grafico className={SIN_CAJA} titulo="Tiempo de estudio por semana" descripcion="Minutos con actividad en la plataforma" alto={230} tabla={tabla} vacio={!d.evolucion.some((s) => s.minutos)}>
          <Semanal datos={d.evolucion as never} campo="minutos" nombre="Tiempo" unidad="min" />
        </Grafico>
        <Panel className={SIN_CAJA} titulo="Tus 20 temas"><Matriz filas={d.matriz} paraEstudiante /></Panel>
      </div>
    </>
  )
}

export default function Progreso() {
  const consulta = useDatos<DatosProgreso>('/mi/progreso')
  return (
    <>
      <Encabezado titulo="Mi progreso">Solo tú y tus docentes pueden ver esta información.</Encabezado>
      <PestanasRuta />
      <Datos consulta={consulta}>{(d) => <Vista d={d} />}</Datos>
    </>
  )
}
