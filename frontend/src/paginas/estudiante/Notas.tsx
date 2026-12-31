import { Encabezado } from '@/comun/bloques'
import { Datos, Vacio } from '@/comun/estados'
import { useDatos } from '@/lib/datos'
import { fecha, num, plural } from '@/lib/formato'

interface NotaClase { id: number; fecha: string; desempeno: string; titulo: string; equipo: number | null; presente: boolean; nota: number | null }
interface NotaExamen { id: number; titulo: string; nota: number | null; rendida: string | null; estado: string }

function Fila({ titulo, detalle, nota, sin }: { titulo: string; detalle: string; nota: number | null; sin?: string }) {
  return (
    <li className="flex items-center gap-4 border-t-2 border-foreground py-3.5">
      <div className="min-w-0 flex-1"><p className="text-lg font-bold break-words">{titulo}</p><p className="text-muted-foreground">{detalle}</p></div>
      {nota === null
        ? <span className="bg-muted px-2.5 py-1 font-semibold">{sin}</span>
        : <span className="font-heading text-2xl font-black whitespace-nowrap tabular-nums [font-stretch:125%]">{num(nota)} <span className="text-base font-semibold">de 20</span></span>}
    </li>
  )
}

export default function Notas() {
  const clases = useDatos<NotaClase[]>('/mi/notas', { efimera: true })
  const examenes = useDatos<NotaExamen[]>('/mi/evaluaciones')
  const H2 = 'mb-3 text-2xl font-extrabold tracking-tight'
  return (
    <>
      <Encabezado titulo="Mis notas">Todas van de 0 a 20. Solo tú y tu docente las ven.</Encabezado>
      <div className="grid items-start gap-10 lg:grid-cols-2">
        <section>
          <h2 className={H2}>Clases</h2>
          <Datos consulta={clases}>
            {(filas) => {
              const notas = filas.flatMap((f) => (f.nota === null ? [] : [f.nota]))
              return filas.length
                ? (
                  <>
                    {notas.length > 0 && <p className="mb-3 text-lg">Tu promedio en {plural(notas.length, 'clase')}: <strong>{num(notas.reduce((a, b) => a + b) / notas.length)} de 20</strong></p>}
                    <ul>{filas.map((f) => <Fila key={f.id} titulo={f.titulo} detalle={`${fecha(f.fecha)}${f.equipo ? `, equipo ${f.equipo}` : ''}`} nota={f.nota} sin={f.presente ? 'Sin nota' : 'Faltaste: sin nota'} />)}</ul>
                  </>
                )
                : <Vacio titulo="Todavía no hay notas de clase">Aparecen cuando tu docente termina una clase en vivo.</Vacio>
            }}
          </Datos>
        </section>
        <section>
          <h2 className={H2}>Exámenes</h2>
          <Datos consulta={examenes}>
            {(filas) => {
              const rendidos = filas.filter((e) => e.nota !== null && e.estado !== 'en_curso')
              return rendidos.length
                ? <ul>{rendidos.map((e) => <Fila key={e.id} titulo={e.titulo} detalle={fecha(e.rendida)} nota={e.nota} />)}</ul>
                : <Vacio titulo="Todavía no rindes exámenes" />
            }}
          </Datos>
        </section>
      </div>
    </>
  )
}
