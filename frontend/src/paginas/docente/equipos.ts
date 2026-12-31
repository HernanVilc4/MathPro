/** Equipos de 3 o 4, mezclando a quienes van mejor con quienes necesitan apoyo: reparte de mayor a menor dominio, de ida y de vuelta. */
export function mezclar(estudiantes: { id: number; dominio: number | null }[]): number[][] {
  const equipos: number[][] = Array.from({ length: Math.max(1, Math.ceil(estudiantes.length / 4)) }, () => [])
  const orden = [...estudiantes].sort((a, b) => (b.dominio ?? -1) - (a.dominio ?? -1))
  orden.forEach((e, i) => {
    const vuelta = Math.floor(i / equipos.length)
    const k = i % equipos.length
    equipos[vuelta % 2 ? equipos.length - 1 - k : k].push(e.id)
  })
  return equipos
}

/** `equipoDe`: el equipo elegido para cada quien. Devuelve los equipos con integrantes, solo de quienes están presentes, y qué falta corregir. */
export function revisar(presentes: number[], equipoDe: Record<number, number>) {
  const numeros = [...new Set(presentes.flatMap((e) => equipoDe[e] ?? []))].sort((a, b) => a - b)
  const equipos = numeros.map((n) => ({ numero: n, integrantes: presentes.filter((e) => equipoDe[e] === n) }))
  const sinEquipo = presentes.filter((e) => !equipoDe[e]).length
  const mal = equipos.find((e) => e.integrantes.length < 2 || e.integrantes.length > 6)
  const falta = sinEquipo ? (sinEquipo === 1 ? 'Falta 1 estudiante por elegir equipo.' : `Faltan ${sinEquipo} estudiantes por elegir equipo.`)
    : mal ? `El equipo ${mal.numero} tiene ${mal.integrantes.length}: debe tener de 2 a 6 integrantes.` : ''
  return { equipos, falta }
}
