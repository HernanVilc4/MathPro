import type { DatosVisual } from '@/lib/tipos'

export type TipoDatos = 'tabla' | 'barras' | 'lineas'

/** Convierte celdas pegadas (tabulador o punto y coma) en una figura. Devuelve un texto si hay un problema. */
export function aFilas(tipo: TipoDatos, texto: string): DatosVisual | string {
  const filas = texto.split(/\r?\n/).filter((f) => f.trim()).map((f) => f.split(/\t|;/).map((c) => c.trim()))
  const [titulos, ...datos] = filas
  if (!titulos || titulos.length < 2 || !datos.length) return 'Escribe una fila de títulos, al menos dos columnas y una fila de datos.'
  if (datos.some((f) => f.length !== titulos.length)) return 'Todas las filas deben tener la misma cantidad de columnas.'
  if (tipo === 'tabla') return { tipo, columnas: titulos, filas: datos }
  const valores = datos.map((f) => f.slice(1).map((c) => (c === '' ? NaN : Number(c.replace(',', '.')))))
  if (valores.flat().some((v) => !Number.isFinite(v) || v < 0)) return 'Los valores del gráfico deben ser números mayores o iguales a cero.'
  if (titulos.length > 4 || datos.length > 12) return 'El gráfico admite hasta 3 series y 12 categorías.'
  return { tipo, x: datos.map((f) => f[0]), ejeX: titulos[0], series: titulos.slice(1).map((nombre, i) => ({ nombre, valores: valores.map((v) => v[i]) })) }
}

export function deFilas(v: DatosVisual): string {
  if (v.tipo === 'tabla') return [v.columnas, ...v.filas].map((f) => f.join('\t')).join('\n')
  if (v.tipo === 'barras' || v.tipo === 'lineas') {
    return [[v.ejeX || 'Categoría', ...v.series.map((s) => s.nombre)], ...v.x.map((x, i) => [x, ...v.series.map((s) => s.valores[i])])].map((f) => f.join('\t')).join('\n')
  }
  return ''
}
