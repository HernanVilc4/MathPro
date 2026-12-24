import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { Encabezado, Panel } from '@/comun/bloques'
import { CODIGOS, CodigoDesempeno, COMPETENCIAS, IconoCompetencia, TEMAS } from '@/comun/competencias'
import { Datos } from '@/comun/estados'
import { Opciones } from '@/laboratorio/controles'
import { useDatos } from '@/lib/datos'
import { DIFICULTADES, fecha, porc } from '@/lib/formato'
import type { CodigoC, Desempeno } from '@/lib/tipos'
import { EmpezarPractica } from './acciones'

interface Reciente { id: number; tipo_texto: string; desempeno: Desempeno; dificultad: number; inicio: string; fin: string | null; porcentaje: number | null }

export default function Practicas() {
  const [competencia, setCompetencia] = useState<CodigoC>('C1')
  const [dificultad, setDificultad] = useState(0)
  const desempenos = useDatos<{ codigo: string; nombre_corto: string; descripcion: string; competencia: CodigoC }[]>('/desempenos')
  const recientes = useDatos<Reciente[]>('/mi/practicas')
  return (
    <>
      <Encabezado titulo="Practiquemos">Elige un tema y un nivel. Tu avance se mide con tu primera respuesta en cada ejercicio. Pedir pistas no te quita puntos.</Encabezado>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Panel>
          <div className="grid gap-5">
            <Opciones etiqueta="Competencia" valor={competencia} alCambiar={setCompetencia} opciones={CODIGOS.map((c) => ({ valor: c, texto: COMPETENCIAS[c].nombre }))} />
            <Opciones etiqueta="Nivel" valor={dificultad} alCambiar={setDificultad} opciones={[{ valor: 0, texto: 'Según mi avance' }, ...[1, 2, 3].map((n) => ({ valor: n, texto: DIFICULTADES[n] }))]} />
            <Datos consulta={desempenos}>
              {(filas) => (
                <ul className="grid divide-y border-t">
                  {filas.filter((d) => d.competencia === competencia).map((d) => (
                    <li key={d.codigo} className="flex flex-wrap items-center gap-3 py-4">
                      <IconoCompetencia codigo={d.competencia} className="size-9" />
                      <div className="min-w-48 flex-1">
                        <p className="flex items-center gap-2 font-medium"><CodigoDesempeno codigo={d.codigo} />{d.nombre_corto}</p>
                        <p className="mt-0.5 text-sm text-muted-foreground">{TEMAS[d.codigo]?.idea ?? d.descripcion}</p>
                      </div>
                      <EmpezarPractica cuerpo={{ desempeno: d.codigo, dificultad: dificultad || null }}>Empezar</EmpezarPractica>
                    </li>
                  ))}
                </ul>
              )}
            </Datos>
          </div>
        </Panel>
        <Panel titulo="Recientes">
          <Datos consulta={recientes} filas={1}>
            {(filas) => filas.length
              ? (
                <ul className="grid gap-3">
                  {filas.slice(0, 10).map((p) => (
                    <li key={p.id} className="flex items-center gap-3 text-sm">
                      <CodigoDesempeno codigo={p.desempeno.codigo} />
                      <span className="min-w-0 flex-1">{p.desempeno.nombre}<span className="block text-muted-foreground">{p.tipo_texto} · {fecha(p.inicio)} · {DIFICULTADES[p.dificultad]}</span></span>
                      {p.fin ? <span className="font-heading font-medium tabular-nums">{porc(p.porcentaje)}</span> : <Button asChild size="sm" variant="outline"><Link to={`/practicas/${p.id}`}>Seguir <ArrowRight /></Link></Button>}
                    </li>
                  ))}
                </ul>
              )
              : <p className="text-sm text-muted-foreground">Tus prácticas aparecerán aquí.</p>}
          </Datos>
        </Panel>
      </div>
    </>
  )
}
