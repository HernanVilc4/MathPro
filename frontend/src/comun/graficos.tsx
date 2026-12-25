import { Table2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, LabelList, Legend, Line, LineChart, PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart,
  ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis,
} from 'recharts'

import { Button } from '@/components/ui/button'
import { fecha, num, porc } from '@/lib/formato'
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

const EJE = { stroke: 'var(--muted-foreground)', fontSize: 12, tickLine: false, axisLine: { stroke: 'var(--border)' } }
const REJILLA = <CartesianGrid vertical={false} stroke="var(--rejilla)" />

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
      <p className="mb-1 font-medium">{titulo && payload[0].payload ? titulo(payload[0].payload) : label}</p>
      {payload.map((p, i) => (
        <p key={i} className="flex items-center gap-2">
          <span className="size-2.5" style={{ background: p.color ?? p.fill }} aria-hidden />
          {p.name}: <span className="font-medium tabular-nums">{typeof p.value === 'number' ? num(p.value) : '—'}{unidad && ` ${unidad}`}</span>
        </p>
      ))}
    </div>
  )
}
const leyenda = <Legend itemSorter={null} iconType="square" iconSize={9} formatter={(v: string) => <span className="text-sm text-foreground">{v}</span>} />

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
      titulo={titulo} descripcion={descripcion} className={className}
      accion={!vacio && <Button variant="ghost" size="sm" className="-mx-3" aria-pressed={verTabla} onClick={() => setVerTabla(!verTabla)}><Table2 /> {verTabla ? 'Ver gráfico' : 'Ver tabla'}</Button>}
    >
      {vacio
        ? <p className="grid place-items-center bg-muted p-6 text-center text-sm text-muted-foreground" style={{ minHeight: alto / 2 }}>Aún no hay datos para este gráfico.</p>
        : verTabla
          ? <TablaSimple {...tabla} />
          : <div style={{ height: alto }} role="img" aria-label={`${titulo}. Los valores están en «Ver tabla».`}><ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer></div>}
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

export function Columnas({ datos, series, categoria = 'nombre', maximo = 100, unidad = '%', etiquetas = true }: {
  datos: Fila[]; series: Serie[]; categoria?: string; maximo?: number | 'auto'; unidad?: string; etiquetas?: boolean
}) {
  return (
    <BarChart data={datos} margin={{ top: 18, right: 4, left: -18, bottom: 0 }} barGap={2} barCategoryGap="26%">
      {REJILLA}
      <XAxis dataKey={categoria} {...EJE} interval={0} />
      <YAxis domain={[0, maximo]} {...EJE} axisLine={false} allowDecimals={false} />
      <Tooltip cursor={{ fill: 'var(--muted)', opacity: 0.6 }} content={<Globo unidad={unidad} />} />
      {series.length > 1 && leyenda}
      {series.map((s) => (
        <Bar key={s.clave} dataKey={s.clave} name={s.nombre} fill={s.color} maxBarSize={24} minPointSize={(v) => (v === 0 ? 2 : 0)}>
          {etiquetas && <LabelList dataKey={s.clave} position="top" fontSize={11} fill="var(--foreground)" formatter={(v: unknown) => (typeof v === 'number' ? num(v, 0) : '')} />}
        </Bar>
      ))}
    </BarChart>
  )
}

export function RadarCompetencias({ datos, series }: { datos: Fila[]; series: Serie[] }) {
  return (
    <RadarChart data={datos} outerRadius="76%" cy="44%">
      <PolarGrid stroke="var(--rejilla)" />
      <PolarAngleAxis dataKey="nombre" tick={{ fill: 'var(--foreground)', fontSize: 12 }} />
      {/* Sin números en los anillos: se encimaban con las series. Los valores están en el globo y en «Ver tabla». */}
      <PolarRadiusAxis domain={[0, 100]} tickCount={5} tick={false} axisLine={false} />
      <Tooltip content={<Globo unidad="%" />} />
      {leyenda}
      {series.map((s) => <Radar key={s.clave} dataKey={s.clave} name={s.nombre} stroke={s.color} fill={s.color} fillOpacity={0.08} strokeWidth={2} dot={{ r: 3, fill: s.color, fillOpacity: 1 }} />)}
    </RadarChart>
  )
}

/** Una medida por semana. Las semanas sin actividad quedan vacías, no en cero, cuando la medida es un porcentaje. */
export function Semanal({ datos, campo, nombre, unidad, maximo }: { datos: Fila[]; campo: string; nombre: string; unidad: string; maximo?: number }) {
  const eje = <XAxis dataKey="semana" {...EJE} tickFormatter={(v: string) => fecha(v)} minTickGap={18} />
  const valores = <YAxis domain={[0, maximo ?? 'auto']} {...EJE} axisLine={false} allowDecimals={false} />
  const globo = <Tooltip content={<Globo unidad={unidad} titulo={(f) => `Semana del ${fecha(String(f.semana))}`} />} />
  const margen = { top: 10, right: 10, left: -16, bottom: 0 }
  return maximo
    ? (
      <LineChart data={datos} margin={margen}>
        {REJILLA}{eje}{valores}{globo}
        <Line dataKey={campo} name={nombre} stroke="var(--serie-pos)" strokeWidth={2} connectNulls dot={{ r: 4, fill: 'var(--serie-pos)', stroke: 'var(--card)', strokeWidth: 2 }} />
      </LineChart>
    )
    : (
      <AreaChart data={datos} margin={margen}>
        {REJILLA}{eje}{valores}{globo}
        <Area dataKey={campo} name={nombre} stroke="var(--serie-pos)" fill="var(--serie-pos)" fillOpacity={0.1} strokeWidth={2} />
      </AreaChart>
    )
}

/** Pocas semanas, con el porcentaje escrito sobre cada barra. */
export function BarrasSemana({ datos, campo, nombre }: { datos: Fila[]; campo: string; nombre: string }) {
  return (
    <BarChart data={datos} margin={{ top: 28, right: 0, left: 0, bottom: 0 }} barCategoryGap={7}>
      <XAxis dataKey="semana" axisLine={false} tickLine={false} interval={0} tick={{ fill: 'var(--foreground)', fontSize: 15 }} tickFormatter={(v: string) => fecha(v)} />
      <YAxis hide domain={[0, 'dataMax']} />
      <Tooltip cursor={{ fill: 'var(--muted)', opacity: 0.6 }} content={<Globo unidad="%" titulo={(f) => `Semana del ${fecha(String(f.semana))}`} />} />
      <Bar dataKey={campo} name={nombre} fill="var(--ring)" maxBarSize={84} minPointSize={2}>
        <LabelList dataKey={campo} position="top" offset={8} fontSize={17} fontWeight={700} fill="var(--foreground)" formatter={(v: unknown) => porc(v as number)} />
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
      <CartesianGrid stroke="var(--rejilla)" />
      <XAxis type="number" dataKey={x.clave} name={x.nombre} {...EJE} label={{ value: x.nombre, position: 'insideBottom', offset: -10, fontSize: 12, fill: 'var(--muted-foreground)' }} />
      <YAxis type="number" dataKey={y.clave} name={y.nombre} {...EJE} axisLine={false} label={{ value: y.nombre, angle: -90, position: 'insideLeft', offset: 18, fontSize: 12, fill: 'var(--muted-foreground)' }} />
      <ZAxis range={[70, 70]} />
      <Tooltip cursor={{ stroke: 'var(--border)' }} content={<Globo titulo={(f) => f.codigo} />} />
      {series.length > 1 && <Legend itemSorter={null} verticalAlign="top" iconSize={9} formatter={(v: string) => <span className="text-sm text-foreground">{v}</span>} />}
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
      {sinDato ? '·' : Math.round(valor)}
    </td>
  )
}
