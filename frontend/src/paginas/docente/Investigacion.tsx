import { Download } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Campo, Encabezado, Panel, Selector } from '@/comun/bloques'
import { CodigoDesempeno, COMPETENCIAS } from '@/comun/competencias'
import { Datos, Vacio } from '@/comun/estados'
import { Columnas, Dispersion, Grafico, SERIES, TablaSimple } from '@/comun/graficos'
import { useUsuario } from '@/comun/sesion'
import { Opciones } from '@/laboratorio/controles'
import { descargar } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { conSigno, GRUPOS, nota, num, porc } from '@/lib/formato'
import type { CodigoC } from '@/lib/tipos'
import { opcionesDe } from '@/lib/tiposPersonal'
import { BotonesFiltros, FiltroCompetencia, FiltroDesempeno, FiltroLista, FiltroNivel, FiltroSeccion, Tabla, useFiltros, useGrados, useInstituciones, usePeriodos } from './comunes'

interface Estadisticos { n: number; media: number | null; mediana: number | null; moda: number[]; desviacion: number | null; varianza: number | null; minimo: number | null; maximo: number | null }
interface Analisis {
  total: number; completos: number; incompletos: number
  descriptivos: Record<string, Estadisticos>
  pareados: Record<'pre_nota' | 'pos_nota', Estadisticos>
  frecuencias: Record<'pre_nota' | 'pos_nota', { intervalo: string; frecuencia: number; acumulada: number; porcentaje: number }[]>
  mejora: { mejoraron: number; igual: number; bajaron: number; porcentaje_mejoraron: number | null; incremento_relativo: number | null }
}
interface FilaGrupo { codigo: string; n: number; pre: number | null; pos: number | null; diferencia: number | null; desviacion_pre: number | null; desviacion_pos: number | null }
type Punto = { codigo: string; grupo: string } & Record<string, number | string | null>
interface DatosInvestigacion extends Analisis {
  grupos: ({ grupo: string; nombre: string } & Analisis)[]
  competencias: FilaGrupo[]
  desempenos: FilaGrupo[]
  correlaciones: { variables: { clave: string; nombre: string }[]; valores: { r: number | null; n: number }[][] }
  puntos: Punto[]
  notas: string[]
}

const VARIABLES: Record<string, string> = {
  pre_nota: 'Nota del pretest', pos_nota: 'Nota del postest', ret_nota: 'Nota de retención', dif_nota: 'Diferencia (puntos)', minutos: 'Minutos de estudio', ejercicios: 'Ejercicios resueltos',
}
const EJES: Record<string, string> = {
  minutos: 'Minutos de estudio', practicas: 'Prácticas', ejercicios: 'Ejercicios', errores: 'Respuestas incorrectas', dias_activos: 'Días activos', pre_nota: 'Nota del pretest', pos_nota: 'Nota del postest', dif_nota: 'Diferencia en puntos',
}
const COLOR_GRUPO: Record<string, string> = { experimental: 'var(--serie-pos)', control: 'var(--serie-actual)', sin_asignar: 'var(--serie-pre)' }

const SECUNDARIOS = ['institucion', 'competencia', 'desempeno', 'nivel', 'grado', 'desde', 'hasta']

/** Los mismos filtros del panel, pero con el grupo y el periodo a la vista: aquí son los que más se usan. */
function Filtros({ f }: { f: ReturnType<typeof useFiltros> }) {
  const general = useUsuario().institucion === null
  const instituciones = useInstituciones()
  const [mas, setMas] = useState(() => SECUNDARIOS.some((c) => f.valores[c]))
  const deInstitucion = (filas: { id: number; nombre: string; institucion: number }[]) => filas.filter((x) => !f.valores.institucion || String(x.institucion) === f.valores.institucion).map((x) => ({ valor: x.id, texto: x.nombre }))
  const periodos = deInstitucion(usePeriodos())
  const grados = deInstitucion(useGrados())
  return (
    <Panel className="mb-5 grid gap-4" aria-label="Filtros">
      <div className="flex flex-wrap items-end gap-3">
        <FiltroLista f={f} clave="grupo" etiqueta="Grupo" opciones={opcionesDe(GRUPOS)} />
        <FiltroSeccion f={f} />
        <FiltroLista f={f} clave="periodo" etiqueta="Periodo" todos="Actual" opciones={periodos} />
        <BotonesFiltros f={f} mas={mas} setMas={setMas} />
      </div>
      {mas && (
        <div className="flex flex-wrap items-end gap-3 border-t pt-4">
          {general && <FiltroLista f={f} clave="institucion" etiqueta="Institución" todos="Todas" opciones={instituciones.map((i) => ({ valor: i.id, texto: i.nombre }))} />}
          <FiltroCompetencia f={f} /><FiltroDesempeno f={f} /><FiltroNivel f={f} />
          <FiltroLista f={f} clave="grado" etiqueta="Grado" opciones={grados} />
          {(['desde', 'hasta'] as const).map((c) => (
            <Campo key={c} etiqueta={c === 'desde' ? 'Desde' : 'Hasta'} className="w-full sm:w-44">{(p) => <Input {...p} type="date" value={f.valores[c] ?? ''} onChange={(e) => f.poner({ [c]: e.target.value })} />}</Campo>
          ))}
        </div>
      )}
    </Panel>
  )
}

/** Tabla de cifras: se comparan mejor alineadas a la derecha. */
function Cifras(p: { etiqueta: string; columnas: string[]; children: ReactNode; fija?: boolean }) {
  return <div className="[&_:is(td,th+th)]:text-right"><Tabla {...p} /></div>
}

function Descriptivos({ d }: { d: DatosInvestigacion }) {
  const [grupo, setGrupo] = useState('todos')
  const a: Analisis = d.grupos.find((g) => g.grupo === grupo) ?? d
  const frecuencias = a.frecuencias.pre_nota.map((f, i) => ({ nombre: f.intervalo, pre: f.frecuencia, pos: a.frecuencias.pos_nota[i].frecuencia }))
  return (
    <div className="grid gap-5">
      {d.grupos.length > 1 && <Opciones etiqueta="Grupo analizado" valor={grupo} alCambiar={setGrupo} opciones={[{ valor: 'todos', texto: 'Todos' }, ...d.grupos.map((g) => ({ valor: g.grupo, texto: `${g.nombre} (${g.total})` }))]} />}
      <Panel enmarcado titulo="Estadística descriptiva">
        <Cifras fija etiqueta="Estadística descriptiva" columnas={['Variable', 'n', 'Media', 'Mediana', 'Moda', 'Desviación', 'Varianza', 'Mínimo', 'Máximo']}>
          {Object.entries(a.descriptivos).filter(([c]) => c in VARIABLES).map(([c, e]) => (
            <tr key={c}>
              <th scope="row" className="text-left font-normal">{VARIABLES[c]}</th>
              {[e.n, e.media, e.mediana].map((v, i) => <td key={i} className="tabular-nums">{num(v, 2)}</td>)}
              <td className="tabular-nums">{e.moda.length ? e.moda.map((m) => num(m, 2)).join(', ') : 'Sin moda'}</td>
              {[e.desviacion, e.varianza, e.minimo, e.maximo].map((v, i) => <td key={i} className="tabular-nums">{num(v, 2)}</td>)}
            </tr>
          ))}
        </Cifras>
      </Panel>
      <Grafico
        titulo="Distribución de notas" descripcion="Cantidad de estudiantes por intervalo de nota"
        tabla={{ columnas: ['Intervalo', 'Pretest', '% pretest', 'Acumulada', 'Postest', '% postest', 'Acumulada (post)'], filas: a.frecuencias.pre_nota.map((f, i) => { const p = a.frecuencias.pos_nota[i]; return [f.intervalo, f.frecuencia, porc(f.porcentaje, 1), f.acumulada, p.frecuencia, porc(p.porcentaje, 1), p.acumulada] }) }}
      >
        <Columnas datos={frecuencias} series={[SERIES.pre, SERIES.pos]} maximo="auto" unidad="" etiquetas={false} />
      </Grafico>
    </div>
  )
}

function Correlaciones({ d }: { d: DatosInvestigacion }) {
  const { variables, valores } = d.correlaciones
  const [x, setX] = useState('minutos')
  const [y, setY] = useState('pos_nota')
  const eje = (etiqueta: string, valor: string, poner: (v: string) => void) => (
    <Campo etiqueta={etiqueta} className="min-w-44 flex-1">{(p) => <Selector {...p} value={valor} onChange={(e) => poner(e.target.value)}>{Object.entries(EJES).map(([c, t]) => <option key={c} value={c}>{t}</option>)}</Selector>}</Campo>
  )
  const puntos = d.puntos.filter((p) => p[x] !== null && p[y] !== null)
  return (
    <>
      <Panel enmarcado titulo="Matriz de correlaciones" descripcion="Coeficiente r de Pearson. Petróleo: crecen juntas; naranja: una sube cuando la otra baja. Una correlación no demuestra causa.">
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Matriz de correlaciones">
          <table className="border-separate border-spacing-0.5 text-sm">
            <thead><tr><th />{variables.map((v) => <th key={v.clave} scope="col" className="max-w-24 px-1 py-2 text-xs font-medium">{v.nombre}</th>)}</tr></thead>
            <tbody>
              {variables.map((v, i) => (
                <tr key={v.clave}>
                  <th scope="row" className="pr-3 text-left font-normal whitespace-nowrap">{v.nombre}</th>
                  {valores[i].map((c, j) => (
                    <td
                      key={j} title={`${v.nombre} y ${variables[j].nombre}: n = ${c.n}`} className="h-9 min-w-16 text-center tabular-nums"
                      style={c.r === null ? undefined : { background: `color-mix(in srgb, ${c.r < 0 ? 'var(--serie-pre)' : 'var(--serie-actual)'} ${Math.round(Math.abs(c.r) * 45)}%, var(--card))` }}
                    >
                      {c.r === null ? '—' : num(c.r, 2)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <div>
        <div className="mb-3 flex flex-wrap gap-3">{eje('Eje horizontal', x, setX)}{eje('Eje vertical', y, setY)}</div>
        <Grafico titulo={`${EJES[x]} y ${EJES[y].toLowerCase()}`} descripcion="Cada punto es un estudiante, identificado con su código anónimo" alto={340} vacio={!puntos.length} tabla={{ columnas: ['Código', 'Grupo', EJES[x], EJES[y]], filas: puntos.map((p) => [p.codigo, GRUPOS[p.grupo], num(p[x] as number, 2), num(p[y] as number, 2)]) }}>
          <Dispersion
            datos={puntos} x={{ clave: x, nombre: EJES[x] }} y={{ clave: y, nombre: EJES[y] }}
            series={Object.keys(GRUPOS).filter((g) => puntos.some((p) => p.grupo === g)).map((g) => ({ clave: g, nombre: GRUPOS[g], color: COLOR_GRUPO[g], filtro: (f) => f.grupo === g }))}
          />
        </Grafico>
      </div>
    </>
  )
}

function Cifra({ valor, etiqueta, detalle }: { valor: string; etiqueta: string; detalle: string }) {
  return (
    <li className="bg-card px-5 py-4">
      <p className="text-[1.65rem] leading-9 font-extrabold tracking-tight [font-stretch:125%]">{valor}</p>
      <p className="text-[0.95rem] font-semibold">{etiqueta}</p>
      <p className="text-sm text-muted-foreground">{detalle}</p>
    </li>
  )
}

const sobre20 = (v: number | null) => (v === null ? null : v / 5)

/** Del pretest al postest en una sola línea de 0 a 20. Los valores van siempre escritos. */
function Tramo({ pre, pos }: { pre: number | null; pos: number | null }) {
  const marca = (v: number | null, color: string) => v !== null && <rect x={`${v}%`} y="3" width="11" height="18" transform="translate(-5.5)" fill={color} />
  return (
    <svg className="h-6 w-full overflow-visible" aria-hidden>
      <line x1="0" x2="100%" y1="12" y2="12" stroke="var(--border)" strokeWidth="2" />
      {pre !== null && pos !== null && <line x1={`${pre}%`} x2={`${pos}%`} y1="12" y2="12" stroke={SERIES.pos.color} strokeWidth="6" />}
      {marca(pre, SERIES.pre.color)}{marca(pos, SERIES.pos.color)}
    </svg>
  )
}

function Contenido({ d }: { d: DatosInvestigacion }) {
  if (!d.total) return <Panel><Vacio titulo="No hay estudiantes con estos filtros" /></Panel>
  const { mejora, pareados: { pre_nota: pre, pos_nota: pos } } = d
  return (
    <div className="grid gap-5">
      <ul className="grid grid-cols-2 gap-0.5 max-lg:-mx-(--margen) xl:grid-cols-4">
        <Cifra valor={num(d.completos, 0)} etiqueta="con ambos exámenes" detalle={`de ${d.total}; ${d.incompletos} sin alguno de los dos`} />
        <Cifra valor={d.completos ? `${num(pre.media)} a ${num(pos.media)}` : '—'} etiqueta="media inicial y final, de 20" detalle="de las mismas personas" />
        <Cifra valor={d.completos ? `${mejora.mejoraron} de ${d.completos}` : '—'} etiqueta="mejoraron" detalle={d.completos ? `${porc(mejora.porcentaje_mejoraron)}; ${mejora.igual} igual y ${mejora.bajaron} con menos nota` : 'aún nadie rindió ambos exámenes'} />
        <Cifra valor={d.completos ? `${conSigno(d.descriptivos.dif_nota?.media)} puntos` : '—'} etiqueta="mejora media" detalle={mejora.incremento_relativo === null ? 'sin incremento relativo' : `${conSigno(mejora.incremento_relativo)} % respecto de la nota inicial`} />
      </ul>
      <Panel
        titulo="Mejora por competencia" descripcion="Nota media de 0 a 20, del pretest al postest"
        accion={<ul className="flex gap-4 text-sm">{[SERIES.pre, SERIES.pos].map((s) => <li key={s.clave} className="flex items-center gap-2"><span className="h-4 w-2.5" style={{ background: s.color }} aria-hidden />{s.nombre}</li>)}</ul>}
      >
        <ul>
          {d.competencias.map((c) => (
            <li key={c.codigo} className="grid min-h-14 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 border-t py-2 last:pb-0 lg:grid-cols-[11.5rem_minmax(0,1fr)_16rem]">
              <span className="font-semibold">{COMPETENCIAS[c.codigo as CodigoC].nombre}</span>
              <div className="px-1.5 max-lg:order-last max-lg:col-span-full"><Tramo pre={c.pre} pos={c.pos} /></div>
              <span className="tabular-nums max-lg:text-right">{c.n ? <>{nota(c.pre)} a <strong>{nota(c.pos)}</strong><span className="text-sm text-muted-foreground max-lg:block lg:ml-3">{conSigno(sobre20(c.diferencia))} puntos, n = {c.n}</span></> : <span className="text-muted-foreground">Sin datos</span>}</span>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel titulo="Entrada y salida por grupo" descripcion="Nota media, de 0 a 20, de quienes rindieron ambos exámenes">
        <Cifras etiqueta="Entrada y salida por grupo" columnas={['Grupo', 'n', 'Pretest', 'Postest', 'Diferencia', 'Desv. pre', 'Desv. post', 'Mejoraron', 'Incremento relativo']}>
          {d.grupos.map((g) => (
            <tr key={g.grupo}>
              <th scope="row" className="text-left font-semibold">{g.nombre}</th>
              {[g.completos, num(g.pareados.pre_nota.media, 2), num(g.pareados.pos_nota.media, 2), conSigno(g.descriptivos.dif_nota?.media, 2), num(g.pareados.pre_nota.desviacion, 2), num(g.pareados.pos_nota.desviacion, 2), g.completos ? `${g.mejora.mejoraron} de ${g.completos}` : '—', g.mejora.incremento_relativo === null ? '—' : `${conSigno(g.mejora.incremento_relativo)} %`].map((v, i) => <td key={i} className="whitespace-nowrap tabular-nums">{v}</td>)}
            </tr>
          ))}
        </Cifras>
        <div className="mt-4 bg-muted p-4">
          <h3 className="font-sans font-bold [font-stretch:100%]">Cómo leer estos datos</h3>
          <ul className="mt-1.5 grid list-disc gap-1 pl-5">{d.notas.map((n) => <li key={n}>{n}</li>)}</ul>
        </div>
      </Panel>
      <Descriptivos d={d} />
      <div className="grid gap-5 xl:grid-cols-2">
        <Grafico
          titulo="Nota media por grupo" descripcion="De 0 a 20, de quienes rindieron ambos exámenes"
          tabla={{ columnas: ['Grupo', 'n', 'Pretest', 'Postest'], filas: d.grupos.map((g) => [g.nombre, g.completos, num(g.pareados.pre_nota.media, 2), num(g.pareados.pos_nota.media, 2)]) }}
        >
          <Columnas datos={d.grupos.map((g) => ({ nombre: g.nombre, pre: g.pareados.pre_nota.media, pos: g.pareados.pos_nota.media }))} series={[SERIES.pre, SERIES.pos]} maximo={20} unidad="puntos" />
        </Grafico>
        <Grafico
          titulo="Nota por competencia" descripcion="Promedio de 0 a 20 en cada examen"
          tabla={{ columnas: ['Competencia', 'n', 'Pretest', 'Postest', 'Diferencia'], filas: d.competencias.map((c) => [COMPETENCIAS[c.codigo as CodigoC].nombre, c.n, nota(c.pre), nota(c.pos), conSigno(sobre20(c.diferencia))]) }}
        >
          <Columnas datos={d.competencias.map((c) => ({ nombre: COMPETENCIAS[c.codigo as CodigoC].nombre.split(' ')[0], pre: c.pre, pos: c.pos }))} series={[SERIES.pre, SERIES.pos]} />
        </Grafico>
      </div>
      <Panel enmarcado titulo="Mejora por desempeño">
        <Cifras fija etiqueta="Mejora por desempeño" columnas={['Desempeño', 'n', 'Pretest', 'Desv.', 'Postest', 'Desv.', 'Diferencia']}>
          {d.desempenos.map((f) => (
            <tr key={f.codigo}>
              <th scope="row" className="text-left"><CodigoDesempeno codigo={f.codigo} /></th>
              <td className="tabular-nums">{f.n}</td><td className="tabular-nums">{nota(f.pre)}</td><td className="tabular-nums">{nota(f.desviacion_pre)}</td><td className="tabular-nums">{nota(f.pos)}</td><td className="tabular-nums">{nota(f.desviacion_pos)}</td><td className="tabular-nums">{conSigno(sobre20(f.diferencia))}</td>
            </tr>
          ))}
        </Cifras>
      </Panel>
      <Correlaciones d={d} />
    </div>
  )
}

export default function Investigacion() {
  const f = useFiltros()
  const consulta = useDatos<DatosInvestigacion>(`/investigacion${f.query}`, { conservar: true })
  const [verDiccionario, setVerDiccionario] = useState(false)
  const diccionario = useDatos<{ variable: string; descripcion: string; tipo: string; valores: string }[]>(verDiccionario ? '/investigacion/diccionario' : null)
  const bajar = useAccion((formato: string) => descargar(`/investigacion/exportar/${formato}${f.query}`))
  return (
    <>
      <Encabezado
        titulo="Investigación"
        acciones={(
          <>
            <Button disabled={bajar.isPending} onClick={() => bajar.mutate('xlsx')}><Download /> Excel</Button>
            <Button variant="outline" disabled={bajar.isPending} onClick={() => bajar.mutate('csv')}><Download /> CSV</Button>
            <Button variant="outline" disabled={bajar.isPending} onClick={() => bajar.mutate('spss')}><Download /> SPSS</Button>
          </>
        )}
      >
        Compara el pretest y el postest con datos anónimos. Cada fila exportada es un estudiante; el CSV se abre directamente en Python y R.
      </Encabezado>
      <Filtros f={f} />
      <Datos consulta={consulta} filas={4}>{(d) => <Contenido d={d} />}</Datos>
      <Panel enmarcado titulo="Diccionario de datos" descripcion="Significado de cada columna de la exportación" className="mt-5" accion={<Button variant="outline" aria-expanded={verDiccionario} onClick={() => setVerDiccionario(!verDiccionario)}>{verDiccionario ? 'Ocultar' : 'Mostrar'}</Button>}>
        {verDiccionario && <Datos consulta={diccionario} filas={1}>{(filas) => <TablaSimple columnas={['Variable', 'Descripción', 'Tipo', 'Valores']} filas={filas.map((x) => [<code key="v">{x.variable}</code>, x.descripcion, x.tipo, x.valores])} />}</Datos>}
      </Panel>
    </>
  )
}
