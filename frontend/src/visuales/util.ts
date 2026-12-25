export const TONOS: Record<string, string> = {
  roja: '#dc2626', azul: '#2563eb', verde: '#16a34a', amarilla: '#facc15', morada: '#9333ea', naranja: '#ea580c', blanca: '#f8fafc', negra: '#1f2937',
}
export const tonoDe = (nombre: string) => TONOS[nombre] ?? TONOS[`${nombre.slice(0, -1)}a`] ?? 'var(--c1)'
export const textoSobre = (nombre: string) => (['amarilla', 'amarillo', 'blanca', 'blanco'].includes(nombre) ? '#1f2937' : '#ffffff')

export const punto = (cx: number, cy: number, r: number, grados: number) => {
  const a = (grados * Math.PI) / 180
  return [cx + r * Math.cos(a), cy - r * Math.sin(a)] as const
}

/** Sector (o corona) en coordenadas de pantalla; ángulos en grados, antihorarios desde el eje X. */
export function sector(cx: number, cy: number, r: number, desde: number, hasta: number, r0 = 0) {
  const giro = hasta - desde
  if (giro >= 359.99) {
    const aro = (q: number, s: number) => `M${cx + q} ${cy}A${q} ${q} 0 1 ${s} ${cx - q} ${cy}A${q} ${q} 0 1 ${s} ${cx + q} ${cy}Z`
    return aro(r, 0) + (r0 ? aro(r0, 1) : '')
  }
  const [x1, y1] = punto(cx, cy, r, desde)
  const [x2, y2] = punto(cx, cy, r, hasta)
  const largo = giro > 180 ? 1 : 0
  if (!r0) return `M${cx} ${cy}L${x1} ${y1}A${r} ${r} 0 ${largo} 0 ${x2} ${y2}Z`
  const [x3, y3] = punto(cx, cy, r0, hasta)
  const [x4, y4] = punto(cx, cy, r0, desde)
  return `M${x1} ${y1}A${r} ${r} 0 ${largo} 0 ${x2} ${y2}L${x3} ${y3}A${r0} ${r0} 0 ${largo} 1 ${x4} ${y4}Z`
}

/** Marcas de eje redondas (1, 2 o 5 × 10ⁿ) que cubren los valores. */
export function marcas(minimo: number, maximo: number, cantidad = 5) {
  const rango = maximo - minimo || Math.abs(maximo) || 1
  const base = 10 ** Math.floor(Math.log10(rango / cantidad))
  const paso = [1, 2, 5, 10].map((m) => m * base).find((p) => rango / p <= cantidad)!
  const salida: number[] = []
  for (let i = Math.floor(minimo / paso); ; i++) {
    const v = Number((i * paso).toPrecision(12))
    salida.push(v)
    if (v >= maximo) return salida
  }
}

export const corto = (v: number) => Number(v.toFixed(4)).toString().replace('-', '−')
