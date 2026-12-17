import { useEffect } from 'react'
import { Link, useLocation } from 'react-router'

import { Barra, Encabezado, Panel } from '@/comun/bloques'
import { CODIGOS, CodigoDesempeno, COMPETENCIAS, IconoCompetencia, Nivel } from '@/comun/competencias'
import { Datos } from '@/comun/estados'
import { useDatos } from '@/lib/datos'
import { plural, porc } from '@/lib/formato'
import type { FilaMatriz } from '@/lib/tipos'
import { EmpezarPractica } from './acciones'

export default function Competencias() {
  const { hash } = useLocation()
  const consulta = useDatos<{ matriz: FilaMatriz[] }>('/mi/progreso')
  const listo = Boolean(consulta.data)
  useEffect(() => { if (listo && hash) document.querySelector(hash)?.scrollIntoView() }, [listo, hash])
  return (
    <>
      <Encabezado titulo="Mis competencias">Tu nivel en cada uno de los 20 desempeños, calculado con el diagnóstico y tus respuestas más recientes.</Encabezado>
      <Datos consulta={consulta}>
        {({ matriz }) => (
          <div className="grid gap-6">
            {CODIGOS.map((c) => (
              <Panel key={c} id={c} className="scroll-mt-20" titulo={<span className="flex items-center gap-3"><IconoCompetencia codigo={c} />{COMPETENCIAS[c].completo}</span>}>
                <ul className="grid divide-y">
                  {matriz.filter((f) => f.competencia === c).map((f) => (
                    <li key={f.codigo} className="grid gap-3 py-4 first:pt-0 last:pb-0 md:grid-cols-[1fr_14rem_auto] md:items-center">
                      <div>
                        <p className="flex flex-wrap items-center gap-2"><CodigoDesempeno codigo={f.codigo} /><span className="font-medium">{f.nombre}</span></p>
                        <p className="mt-1 text-sm text-muted-foreground">{f.descripcion}</p>
                      </div>
                      <div className="grid gap-1.5">
                        <p className="flex items-center justify-between text-sm"><Nivel nivel={f.nivel} /><span className="tabular-nums">{porc(f.dominio)}</span></p>
                        <Barra valor={f.dominio ?? 0} color={COMPETENCIAS[c].color} etiqueta={`Dominio de ${f.nombre}`} />
                        <p className="text-xs text-muted-foreground">{f.evidencia_suficiente ? plural(f.ejercicios, 'ejercicio') : 'Nivel preliminar: aún hay poca evidencia'}</p>
                      </div>
                      <div className="flex gap-2">
                        <EmpezarPractica size="sm" variant="outline" cuerpo={{ desempeno: f.codigo }}>Practicar</EmpezarPractica>
                        <Link to={`/lecciones?desempeno=${f.codigo}`} className="self-center rounded px-2 text-sm text-primary underline-offset-4 hover:underline">Lecciones</Link>
                      </div>
                    </li>
                  ))}
                </ul>
              </Panel>
            ))}
          </div>
        )}
      </Datos>
    </>
  )
}
