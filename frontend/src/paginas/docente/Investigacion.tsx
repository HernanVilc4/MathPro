import { FileSpreadsheet, FileText, Sigma } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Campo, Encabezado, Indicador, Panel, Selector } from '@/comun/bloques'
import { CodigoDesempeno, COMPETENCIAS } from '@/comun/competencias'
import { Datos, Vacio } from '@/comun/estados'
import { Columnas, Dispersion, Grafico, SERIES, TablaSimple } from '@/comun/graficos'
import { Opciones } from '@/laboratorio/controles'
import { descargar } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { GRUPOS, conSigno, num, porc } from '@/lib/formato'
import type { CodigoC } from '@/lib/tipos'
import { BarraFiltros, Tabla, useFiltros } from './comunes'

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
  pre_nota: 'Nota del pretest', pos_nota: 'Nota del postest', ret_nota: 'Nota de retención', dif_nota: 'Diferencia (puntos)', dif_pp: 'Diferencia (puntos porcentuales)', minutos: 'Minutos de estudio', ejercicios: 'Ejercicios resueltos',
}
const EJES: Record<string, string> = {
  minutos: 'Minutos de estudio', practicas: 'Prácticas', ejercicios: 'Ejercicios', errores: 'Respuestas incorrectas', dias_activos: 'Días activos', pre_nota: 'Nota del pretest', pos_nota: 'Nota del postest', dif_nota: 'Diferencia en puntos',
}
const COLOR_GRUPO: Record<string, string> = { experimental: 'var(--serie-pos)', control: 'var(--serie-actual)', sin_asignar: 'var(--serie-pre)' }

function Descriptivos({ d }: { d: DatosInvestigacion }) {
  const [grupo, setGrupo] = useState('todos')
  const a: Analisis = d.grupos.find((g) => g.grupo === grupo) ?? d
  const frecuencias = a.frecuencias.pre_nota.map((f, i) => ({ nombre: f.intervalo, pre: f.frecuencia, pos: a.frecuencias.pos_nota[i].frecuencia }))
  return (
    <div className="grid gap-6">
      {d.grupos.length > 1 && <Opciones etiqueta="Grupo analizado" valor={grupo} alCambiar={setGrupo} opciones={[{ valor: 'todos', texto: 'Todos' }, ...d.grupos.map((g) => ({ valor: g.grupo, texto: `${g.nombre} (${g.total})` }))]} />}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Indicador etiqueta="Datos completos" valor={`${a.completos} de ${a.total}`} detalle={`${a.incompletos} sin alguno de los exámenes`} />
        <Indicador etiqueta="Media inicial y final" valor={`${num(a.pareados.pre_nota.media, 2)} → ${num(a.pareados.pos_nota.media, 2)}`} detalle="mismas personas" />
        <Indicador etiqueta="Mejoraron" valor={porc(a.mejora.porcentaje_mejoraron)} detalle={`${a.mejora.mejoraron} subieron · ${a.mejora.igual} igual · ${a.mejora.bajaron} bajaron`} />
        <Indicador etiqueta="Incremento relativo medio" valor={a.mejora.incremento_relativo === null ? '—' : `${conSigno(a.mejora.incremento_relativo)} %`} detalle="respecto de la nota inicial" />
      </div>
      <Panel titulo="Estadística descriptiva">
        <Tabla etiqueta="Estadística descriptiva" columnas={['Variable', 'n', 'Media', 'Mediana', 'Moda', 'Desviación', 'Varianza', 'Mínimo', 'Máximo']}>
          {Object.entries(a.descriptivos).map(([c, e]) => (
            <tr key={c}>
              <th scope="row" className="text-left font-normal">{VARIABLES[c]}</th>
              {[e.n, e.media, e.mediana].map((v, i) => <td key={i} className="tabular-nums">{num(v, 2)}</td>)}
              <td className="tabular-nums">{e.moda.length ? e.moda.map((m) => num(m, 2)).join(', ') : 'Sin moda'}</td>
              {[e.desviacion, e.varianza, e.minimo, e.maximo].map((v, i) => <td key={i} className="tabular-nums">{num(v, 2)}</td>)}
            </tr>
          ))}
        </Tabla>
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
      <Panel titulo="Matriz de correlaciones" descripcion="Coeficiente r de Pearson. Índigo: crecen juntas; ámbar: una sube cuando la otra baja. Una correlación no demuestra causa.">
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Matriz de correlaciones">
          <table className="border-separate border-spacing-0.5 text-sm">
            <thead><tr><th />{variables.map((v) => <th key={v.clave} scope="col" className="max-w-24 px-1 py-2 text-xs font-medium">{v.nombre}</th>)}</tr></thead>
            <tbody>
              {variables.map((v, i) => (
                <tr key={v.clave}>
                  <th scope="row" className="pr-3 text-left font-normal whitespace-nowrap">{v.nombre}</th>
                  {valores[i].map((c, j) => (
                    <td
                      key={j} title={`${v.nombre} y ${variables[j].nombre}: n = ${c.n}`} className="h-9 min-w-16 rounded text-center tabular-nums"
                      style={c.r === null ? undefined : { background: `color-mix(in srgb, ${c.r < 0 ? 'var(--serie-actual)' : 'var(--serie-pos)'} ${Math.round(Math.abs(c.r) * 45)}%, var(--card))` }}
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

function Contenido({ d }: { d: DatosInvestigacion }) {
  if (!d.total) return <Vacio titulo="No hay estudiantes con estos filtros" />
  const grupos = d.grupos.map((g) => ({ nombre: g.nombre, pre: g.pareados.pre_nota.media, pos: g.pareados.pos_nota.media }))
  return (
    <div className="grid gap-6">
      <Descriptivos d={d} />
      <div className="grid gap-6 xl:grid-cols-2">
        <Grafico
          titulo="Entrada y salida por grupo" descripcion="Nota media, de 0 a 20, de quienes rindieron ambos exámenes"
          tabla={{ columnas: ['Grupo', 'n', 'Pretest', 'Postest', 'Desv. pre', 'Desv. post'], filas: d.grupos.map((g) => [g.nombre, g.completos, num(g.pareados.pre_nota.media, 2), num(g.pareados.pos_nota.media, 2), num(g.pareados.pre_nota.desviacion, 2), num(g.pareados.pos_nota.desviacion, 2)]) }}
        >
          <Columnas datos={grupos} series={[SERIES.pre, SERIES.pos]} maximo={20} unidad="puntos" />
        </Grafico>
        <Grafico
          titulo="Mejora por competencia" descripcion="Porcentaje medio de acierto en cada examen"
          tabla={{ columnas: ['Competencia', 'n', 'Pretest', 'Postest', 'Diferencia (p. p.)'], filas: d.competencias.map((c) => [COMPETENCIAS[c.codigo as CodigoC].nombre, c.n, porc(c.pre, 1), porc(c.pos, 1), conSigno(c.diferencia)]) }}
        >
          <Columnas datos={d.competencias.map((c) => ({ nombre: COMPETENCIAS[c.codigo as CodigoC].nombre.split(' ')[0], pre: c.pre, pos: c.pos }))} series={[SERIES.pre, SERIES.pos]} />
        </Grafico>
      </div>
      <Panel titulo="Mejora por desempeño">
        <Tabla etiqueta="Mejora por desempeño" columnas={['Desempeño', 'n', 'Pretest', 'Desv.', 'Postest', 'Desv.', 'Diferencia (p. p.)']}>
          {d.desempenos.map((f) => (
            <tr key={f.codigo}>
              <th scope="row" className="text-left"><CodigoDesempeno codigo={f.codigo} /></th>
              <td>{f.n}</td><td className="tabular-nums">{porc(f.pre, 1)}</td><td className="tabular-nums">{num(f.desviacion_pre)}</td><td className="tabular-nums">{porc(f.pos, 1)}</td><td className="tabular-nums">{num(f.desviacion_pos)}</td><td className="tabular-nums">{conSigno(f.diferencia)}</td>
            </tr>
          ))}
        </Tabla>
      </Panel>
      <Correlaciones d={d} />
      <Panel titulo="Cómo leer estos datos"><ul className="grid list-disc gap-1.5 pl-5 text-sm">{d.notas.map((n) => <li key={n}>{n}</li>)}</ul></Panel>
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
            <Button disabled={bajar.isPending} onClick={() => bajar.mutate('xlsx')}><FileSpreadsheet /> Excel</Button>
            <Button variant="outline" disabled={bajar.isPending} onClick={() => bajar.mutate('csv')}><FileText /> CSV</Button>
            <Button variant="outline" disabled={bajar.isPending} onClick={() => bajar.mutate('spss')}><Sigma /> SPSS</Button>
          </>
        )}
      >
        Análisis y exportación con códigos anónimos, un estudiante por fila. El CSV se abre directamente en Python y R.
      </Encabezado>
      <BarraFiltros f={f} />
      <Datos consulta={consulta} filas={4}>{(d) => <Contenido d={d} />}</Datos>
      <Panel titulo="Diccionario de datos" descripcion="Significado de cada columna de la exportación" className="mt-6" accion={<Button size="sm" variant="outline" aria-expanded={verDiccionario} onClick={() => setVerDiccionario(!verDiccionario)}>{verDiccionario ? 'Ocultar' : 'Mostrar'}</Button>}>
        {verDiccionario && <Datos consulta={diccionario} filas={1}>{(filas) => <TablaSimple columnas={['Variable', 'Descripción', 'Tipo', 'Valores']} filas={filas.map((x) => [<code key="v">{x.variable}</code>, x.descripcion, x.tipo, x.valores])} />}</Datos>}
      </Panel>
    </>
  )
}
