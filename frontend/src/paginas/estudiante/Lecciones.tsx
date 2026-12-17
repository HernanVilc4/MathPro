import { Check, Shuffle } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'

import { Barra, Encabezado } from '@/comun/bloques'
import { CODIGOS, CodigoDesempeno, COMPETENCIAS, competenciaDe } from '@/comun/competencias'
import { Datos, Vacio } from '@/comun/estados'
import { Opciones } from '@/laboratorio/controles'
import { useDatos } from '@/lib/datos'
import type { LeccionResumen } from './datos'

export default function Lecciones() {
  const [parametros, setParametros] = useSearchParams()
  const desempeno = parametros.get('desempeno')
  const competencia = parametros.get('competencia') ?? 'todas'
  const consulta = useDatos<LeccionResumen[]>('/mi/lecciones')
  return (
    <>
      <Encabezado titulo="Mis lecciones">Cada tema tiene una lección principal y otra que lo explica de una manera distinta.</Encabezado>
      <div className="mb-5">
        <Opciones
          etiqueta={desempeno ? `Mostrando ${desempeno}. Elige una competencia para ver más` : 'Competencia'} valor={desempeno ? '' : competencia}
          opciones={[{ valor: 'todas', texto: 'Todas' }, ...CODIGOS.map((c) => ({ valor: c as string, texto: COMPETENCIAS[c].nombre }))]}
          alCambiar={(v) => setParametros(v === 'todas' ? {} : { competencia: v })}
        />
      </div>
      <Datos consulta={consulta}>
        {(lecciones) => {
          const filas = lecciones.filter((l) => (desempeno ? l.desempeno.codigo === desempeno : competencia === 'todas' || l.desempeno.competencia === competencia))
          if (!filas.length) return <Vacio titulo="No hay lecciones publicadas para este filtro" />
          return (
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {filas.map((l) => (
                <li key={l.id}>
                  <Link to={`/lecciones/${l.id}`} className="grid h-full content-between gap-4 rounded-xl border bg-card p-4 outline-none transition-shadow hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50">
                    <div>
                      <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                        <CodigoDesempeno codigo={l.desempeno.codigo} />{l.desempeno.nombre}
                      </p>
                      <h2 className="mt-2 font-medium">{l.titulo}</h2>
                      {l.es_alternativa && <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-muted-foreground"><Shuffle className="size-4" aria-hidden /> Otra forma de explicarlo</p>}
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <Barra valor={l.porcentaje} color={COMPETENCIAS[competenciaDe(l.desempeno.codigo)].color} etiqueta={`Avance de ${l.titulo}`} className="flex-1" />
                      {l.completada ? <span className="flex items-center gap-1 text-exito"><Check className="size-4" aria-hidden /> Completada</span> : <span className="tabular-nums">{l.porcentaje} %</span>}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )
        }}
      </Datos>
    </>
  )
}
