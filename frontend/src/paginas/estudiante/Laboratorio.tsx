import { ArrowLeft, Check } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { Button } from '@/components/ui/button'
import { Encabezado } from '@/comun/bloques'
import { CODIGOS, CodigoDesempeno, COMPETENCIAS, IconoCompetencia, competenciaDe } from '@/comun/competencias'
import { Vacio } from '@/comun/estados'
import { Simular } from '@/laboratorio/MarcoSimulador'
import { CATALOGO } from '@/laboratorio/catalogo'
import { useDatos } from '@/lib/datos'

export default function Laboratorio() {
  const { id } = useParams()
  const { data: hechos = {} } = useDatos<Record<string, string[]>>('/mi/laboratorio')
  const elegido = CATALOGO.find((s) => s.id === id)
  if (id && !elegido) return <Vacio titulo="Ese simulador no existe"><Link to="/laboratorio" className="text-primary underline">Ver todos los simuladores</Link></Vacio>
  if (elegido) {
    return (
      <>
        <Button asChild variant="link" className="mb-2 px-0"><Link to="/laboratorio"><ArrowLeft /> Laboratorio</Link></Button>
        <Encabezado titulo={elegido.titulo}><p className="flex items-center gap-2"><CodigoDesempeno codigo={elegido.desempeno} />{elegido.resumen}</p></Encabezado>
        <Simular id={elegido.id} />
      </>
    )
  }
  return (
    <>
      <Encabezado titulo="Laboratorio matemático">Manipula, observa y comprueba. Cada simulador tiene tres actividades guiadas.</Encabezado>
      <div className="grid gap-8">
        {CODIGOS.map((c) => (
          <section key={c} aria-labelledby={`lab-${c}`}>
            <h2 id={`lab-${c}`} className="mb-3 flex items-center gap-3 text-lg font-medium"><IconoCompetencia codigo={c} className="size-9" />{COMPETENCIAS[c].nombre}</h2>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {CATALOGO.filter((s) => competenciaDe(s.desempeno) === c).map((s) => {
                const n = hechos[s.id]?.length ?? 0
                return (
                  <li key={s.id}>
                    <Link to={`/laboratorio/${s.id}`} className="grid h-full content-between gap-4 rounded-xl border bg-card p-4 outline-none transition-shadow hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50">
                      <div><h3 className="font-medium">{s.titulo}</h3><p className="mt-1 text-sm text-muted-foreground">{s.resumen}</p></div>
                      <p className="flex items-center justify-between text-sm"><CodigoDesempeno codigo={s.desempeno} /><span className="flex items-center gap-1 text-muted-foreground">{n === 3 && <Check className="size-4 text-exito" aria-hidden />}{n} de 3</span></p>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}
