import { Table2 } from 'lucide-react'
import { isValidElement, useId, useState, type ReactNode } from 'react'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, LabelList, Legend, Line, LineChart, ResponsiveContainer,
  Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis,
} from 'recharts'

import { Button } from '@/components/ui/button'
import { fecha, nota, num } from '@/lib/formato'
import { cn } from '@/lib/utils'
import { Panel } from './bloques'

export interface Serie { clave: string; nombre: string; color: string }
export const SERIES = {
  pre: { clave: 'pre', nombre: 'Pretest', color: 'var(--serie-pre)' },
  actual: { clave: 'actual', nombre: 'Dominio actual', color: 'var(--serie-actual)' },
  pos: { clave: 'pos', nombre: 'Postest', color: 'var(--serie-pos)' },
} satisfies Record<string, Serie>
/** Las mismas series con los nombres que entiende un estudiante. */
export const SERIES_ESTUDIANTE = {
  pre: { ...SERIES.pre, nombre: 'Examen inicial' },
  actual: { ...SERIES.actual, nombre: 'Avance de hoy' },
  pos: { ...SERIES.pos, nombre: 'Examen final' },
}

const EJE = { stroke: 'var(--muted-foreground)', fontSize: 13, tickLine: false, axisLine: { stroke: 'var(--foreground)', strokeWidth: 2 } }
const REJILLA = <CartesianGrid vertical={false} stroke="var(--rejilla)" strokeOpacity={0.55} />

/** Los datos llegan de 0 a 100 y se leen como nota: el eje va de 0 a 20. */
const DE_20 = 'de 20'
const EJE_NOTA = { ticks: [0, 25, 50, 75, 100], tickFormatter: (v: number) => nota(v) }

type Fila = Record<string, string | number | null | undefined>

function Globo({ active, payload, label, unidad, titulo }: {
  active?: boolean
  payload?: { name?: string; value?: number | string | null; color?: string; fill?: string; payload?: Fila }[]
  label?: ReactNode
  unidad?: string
  titulo?: (f: Fila) => ReactNode
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="border-2 border-foreground bg-popover px-3 py-2 text-sm text-popover-foreground">
      <p className="mb-1 font-bold">{titulo && payload[0].payload ? titulo(payload[0].payload) : label}</p>
      {payload.map((p, i) => (
        <p key={i} className="flex items-center gap-2">
          <span className="size-2.5" style={{ background: p.color ?? p.fill }} aria-hidden />
          {p.name}: <span className="font-medium tabular-nums">{typeof p.value === 'number' ? (unidad === DE_20 ? nota(p.value) : num(p.value)) : '—'}{unidad && ` ${unidad}`}</span>
        </p>
      ))}
    </div>
  )
}

/** Muestra de una serie: con hilos si es el punto de partida (pretest), sólida en las demás. */
function Muestra({ serie, className, ancho }: { serie: Serie; className?: string; ancho?: number }) {
  return (
    <span
      aria-hidden className={cn('inline-block size-3.5 shrink-0 border-2', className)}
      style={{ width: ancho === undefined ? undefined : `${ancho}%`, borderColor: serie.color, background: serie.clave === 'pre' ? `repeating-linear-gradient(0deg, ${serie.color} 0 1.5px, transparent 1.5px 4px)` : serie.color }}
    />
  )
}

function Leyenda({ series }: { series: Serie[] }) {
  return <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">{series.map((s) => <li key={s.clave} className="flex items-center gap-2"><Muestra serie={s} />{s.nombre}</li>)}</ul>
}

/** Tarjeta de gráfico con su tabla equivalente: los datos no dependen de ver ni de pasar el puntero. */
export function Grafico({ titulo, descripcion, tabla, children, alto = 280, className, vacio }: {
  titulo: string
  descripcion?: ReactNode
  tabla: { columnas: string[]; filas: (string | number)[][] }
  children: ReactNode
  alto?: number
  className?: string
  vacio?: boolean
}) {
  const [verTabla, setVerTabla] = useState(false)
  return (
    <Panel
      enmarcado titulo={titulo} descripcion={descripcion} className={className}
      accion={!vacio && <Button variant="ghost" size="sm" className="-mx-3" aria-pressed={verTabla} onClick={() => setVerTabla(!verTabla)}><Table2 /> {verTabla ? 'Ver gráfico' : 'Ver tabla'}</Button>}
    >
      {vacio
        ? <p className="grid place-items-center border-2 border-dashed bg-muted p-6 text-center text-sm text-muted-foreground" style={{ minHeight: alto / 2 }}>Aún no hay datos para este gráfico.</p>
        : verTabla
          ? <TablaSimple {...tabla} />
          : <div className="-mx-1" style={{ height: alto }} role="img" aria-label={`${titulo}. Los valores están en «Ver tabla».`}>{isValidElement(children) && children.type === MomentosCompetencias ? children : <ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer>}</div>}
    </Panel>
  )
}

export function TablaSimple({ columnas, filas, className }: { columnas: string[]; filas: ReactNode[][]; className?: string }) {
  return (
    <div className={cn('max-h-96 overflow-auto', className)} tabIndex={0} role="region" aria-label="Tabla de datos">
      <table className="w-full text-sm">
        <thead className="sticky top-0 bg-card text-left in-data-[rol=estudiante]:bg-background shadow-[inset_0_-2px_0_var(--foreground)]"><tr>{columnas.map((c) => <th key={c} scope="col" className="px-2 py-2 font-bold">{c}</th>)}</tr></thead>
        <tbody>{filas.map((f, i) => <tr key={i} className="border-t">{f.map((c, j) => <td key={j} className="px-2 py-2 tabular-nums">{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  )
}

/** Nombre de cada categoría. Con cinco o más, parte las palabras en dos líneas para que no choquen en celular. */
function Etiqueta({ x, y, payload, partir }: { x?: number; y?: number; payload?: { value: string }; partir?: boolean }) {
  const lineas = partir ? String(payload?.value).split(' ') : [String(payload?.value)]
  return <text x={x} y={(y ?? 0) + 8} textAnchor="middle" fill="var(--foreground)" fontSize={partir ? 11.5 : 13}>{lineas.map((l, i) => <tspan key={l} x={x} dy={i ? 14 : 8}>{l}</tspan>)}</text>
}

export function Columnas({ datos, series, categoria = 'nombre', maximo = 100, unidad = DE_20, etiquetas = true }: {
  datos: Fila[]; series: Serie[]; categoria?: string; maximo?: number | 'auto'; unidad?: string; etiquetas?: boolean
}) {
  const id = useId().replace(/\W/g, '')
  // Una sola medida no compara momentos: usa el color neutro de los datos.
  const color = (s: Serie) => (series.length > 1 ? s.color : 'var(--serie-actual)')
  return (
    <BarChart data={datos} margin={{ top: 18, right: 4, left: -18, bottom: 0 }} barGap={3} barCategoryGap="24%">
      <defs>
        {series.filter((s) => s.clave === 'pre').map((s) => (
          <pattern key={s.clave} id={`${id}hilos`} width="8" height="5" patternUnits="userSpaceOnUse">
            <rect width="8" height="5" fill="var(--card)" /><rect width="8" height="2" fill={s.color} />
          </pattern>
        ))}
      </defs>
      {REJILLA}
      <XAxis dataKey={categoria} {...EJE} tick={<Etiqueta partir={datos.length > 4} />} height={datos.length === 5 ? 40 : 30} interval={datos.length > 6 ? 'preserveStartEnd' : 0} />
      <YAxis domain={[0, maximo]} {...EJE} axisLine={false} allowDecimals={false} {...(unidad === DE_20 && EJE_NOTA)} />
      <Tooltip cursor={{ fill: 'var(--muted)', opacity: 0.6 }} content={<Globo unidad={unidad} />} />
      {series.length > 1 && <Legend verticalAlign="top" align="left" height={34} wrapperStyle={{ left: 6, maxWidth: 'calc(100% - 6px)' }} content={<Leyenda series={series} />} />}
      {series.map((s) => (
        <Bar key={s.clave} dataKey={s.clave} name={s.nombre} fill={s.clave === 'pre' ? `url(#${id}hilos)` : color(s)} stroke={color(s)} strokeWidth={2} maxBarSize={30} minPointSize={(v) => (v === 0 ? 2 : 0)}>
          {etiquetas && <LabelList dataKey={s.clave} position="top" fontSize={13} fontWeight={700} fill="var(--foreground)" formatter={(v: unknown) => (typeof v !== 'number' ? '' : unidad === DE_20 ? nota(v) : num(v, 0))} />}
        </Bar>
      ))}
    </BarChart>
  )
}

/**
 * Los tres momentos de cada competencia, uno debajo del otro y en la misma recta de 0 a 20.
 * No es un radar: con cuatro competencias y valores cercanos, las áreas se encimaban y no se podían comparar.
 */
export function MomentosCompetencias({ datos, series }: { datos: Fila[]; series: Serie[] }) {
  return (
    <div className="flex h-full flex-col gap-2 px-1">
      <Leyenda series={series} />
      <ul className="grid flex-1 content-evenly">
        {datos.map((f) => (
          <li key={String(f.nombre)} className="grid grid-cols-[5.75rem_1fr] items-center gap-3">
            <span className="text-sm font-semibold">{f.nombre}</span>
            <span className="grid gap-[3px] border-l-2 border-foreground">
              {series.map((s) => {
                const v = f[s.clave]
                return (
                  <span key={s.clave} className="flex h-3.5 items-center gap-1.5 pr-8" title={`${s.nombre}: ${typeof v === 'number' ? `${nota(v)} de 20` : 'sin dato'}`}>
                    {typeof v === 'number' && <Muestra serie={s} className="h-3 shrink-0 border-l-0" ancho={v} />}
                    <span className="text-xs leading-none font-bold tabular-nums">{typeof v === 'number' ? nota(v) : '—'}</span>
                  </span>
                )
              })}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Una medida por semana. Las semanas sin actividad quedan vacías, no en cero, cuando la medida es una nota (sin `unidad`). */
export function Semanal({ datos, campo, nombre, unidad = DE_20 }: { datos: Fila[]; campo: string; nombre: string; unidad?: string }) {
  const esNota = unidad === DE_20
  const eje = <XAxis dataKey="semana" {...EJE} tickFormatter={(v: string) => fecha(v)} minTickGap={18} />
  const valores = <YAxis domain={[0, esNota ? 100 : 'auto']} {...EJE} axisLine={false} allowDecimals={false} {...(esNota && EJE_NOTA)} />
  const globo = <Tooltip content={<Globo unidad={unidad} titulo={(f) => `Semana del ${fecha(String(f.semana))}`} />} />
  const margen = { top: 10, right: 10, left: -16, bottom: 0 }
  return esNota
    ? (
      <LineChart data={datos} margin={margen}>
        {REJILLA}{eje}{valores}{globo}
        <Line dataKey={campo} name={nombre} stroke="var(--serie-actual)" strokeWidth={3} connectNulls dot={{ r: 5, fill: 'var(--serie-actual)', stroke: 'var(--card)', strokeWidth: 2 }} />
      </LineChart>
    )
    : (
      <AreaChart data={datos} margin={margen}>
        {REJILLA}{eje}{valores}{globo}
        <Area dataKey={campo} name={nombre} type="linear" stroke="var(--serie-actual)" fill="var(--serie-actual)" fillOpacity={0.2} strokeWidth={3} />
      </AreaChart>
    )
}

/** Pocas semanas, con la nota escrita sobre cada barra. */
export function BarrasSemana({ datos, campo, nombre }: { datos: Fila[]; campo: string; nombre: string }) {
  return (
    <BarChart data={datos} margin={{ top: 28, right: 0, left: 0, bottom: 0 }} barCategoryGap={7}>
      <XAxis dataKey="semana" axisLine={false} tickLine={false} interval={0} tick={{ fill: 'var(--foreground)', fontSize: 15 }} tickFormatter={(v: string) => fecha(v)} />
      <YAxis hide domain={[0, 'dataMax']} />
      <Tooltip cursor={{ fill: 'var(--muted)', opacity: 0.6 }} content={<Globo unidad={DE_20} titulo={(f) => `Semana del ${fecha(String(f.semana))}`} />} />
      <Bar dataKey={campo} name={nombre} fill="var(--ring)" maxBarSize={84} minPointSize={2}>
        <LabelList dataKey={campo} position="top" offset={8} fontSize={17} fontWeight={700} fill="var(--foreground)" formatter={(v: unknown) => nota(v as number)} />
      </Bar>
    </BarChart>
  )
}

export function Dispersion({ datos, x, y, series }: {
  datos: Fila[]
  x: { clave: string; nombre: string }
  y: { clave: string; nombre: string }
  series: (Serie & { filtro: (f: Fila) => boolean })[]
}) {
  return (
    <ScatterChart margin={{ top: 10, right: 12, left: -10, bottom: 18 }}>
      <CartesianGrid stroke="var(--rejilla)" strokeOpacity={0.55} />
      <XAxis type="number" dataKey={x.clave} name={x.nombre} {...EJE} label={{ value: x.nombre, position: 'insideBottom', offset: -10, fontSize: 12, fill: 'var(--muted-foreground)' }} />
      <YAxis type="number" dataKey={y.clave} name={y.nombre} {...EJE} axisLine={false} label={{ value: y.nombre, angle: -90, position: 'insideLeft', offset: 18, fontSize: 12, fill: 'var(--muted-foreground)' }} />
      <ZAxis range={[130, 130]} />
      <Tooltip cursor={{ stroke: 'var(--border)' }} content={<Globo titulo={(f) => f.codigo} />} />
      {series.length > 1 && <Legend itemSorter={null} verticalAlign="top" align="left" height={32} wrapperStyle={{ left: 6, maxWidth: 'calc(100% - 6px)' }} iconSize={11} formatter={(v: string) => <span className="text-sm text-foreground">{v}</span>} />}
      {series.map((s, i) => <Scatter key={s.clave} name={s.nombre} data={datos.filter(s.filtro)} fill={s.color} stroke="var(--card)" strokeWidth={1.5} shape={i ? 'diamond' : 'circle'} />)}
    </ScatterChart>
  )
}

/** Un solo tono: más intenso es más dominio. El número va siempre escrito. */
export function CeldaCalor({ valor, className, etiqueta }: { valor: number | null | undefined; className?: string; etiqueta?: string }) {
  const sinDato = valor === null || valor === undefined
  // El tono salta un poco entre ambas mitades para que el número se lea siempre (contraste de 4.5 o más).
  const alto = !sinDato && valor >= 80
  return (
    <td
      className={cn('h-9 min-w-10 text-center text-xs tabular-nums', sinDato && 'text-muted-foreground', className)} aria-label={etiqueta} title={etiqueta}
      style={sinDato ? undefined : { background: `rgb(var(--calor) / ${alto ? 0.2 + valor / 125 : 0.08 + valor * 0.0056})`, color: alto ? 'var(--primary-foreground)' : undefined }}
    >
      {sinDato ? '·' : nota(valor)}
    </td>
  )
}
