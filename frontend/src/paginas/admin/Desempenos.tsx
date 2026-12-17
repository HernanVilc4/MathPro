import { CircleHelp, Pencil } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Editor } from '@/comun/Editor'
import { Encabezado, Panel } from '@/comun/bloques'
import { CODIGOS, CodigoDesempeno, COMPETENCIAS } from '@/comun/competencias'
import { Datos } from '@/comun/estados'
import { useDatos } from '@/lib/datos'
import type { DesempenoFila } from '@/lib/tiposPersonal'
import { Etiqueta } from '../docente/comunes'

export default function Desempenos() {
  const consulta = useDatos<DesempenoFila[]>('/desempenos')
  const [editar, setEditar] = useState<DesempenoFila | null>(null)
  return (
    <>
      <Encabezado titulo="Competencias y desempeños">Las cuatro competencias y los veinte desempeños son fijos. Puedes ajustar el nombre breve y anotar lo que el equipo docente debe aclarar.</Encabezado>
      <Datos consulta={consulta}>
        {(filas) => (
          <div className="grid items-start gap-6 xl:grid-cols-2">
            {CODIGOS.map((c) => (
              <Panel key={c} titulo={COMPETENCIAS[c].completo}>
                <ul className="grid divide-y">
                  {filas.filter((d) => d.competencia === c).map((d) => (
                    <li key={d.codigo} className="flex items-start gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="flex flex-wrap items-center gap-2 font-medium"><CodigoDesempeno codigo={d.codigo} />{d.nombre_corto}{d.requiere_aclaracion && <Etiqueta tono="aviso">Requiere aclaración</Etiqueta>}</p>
                        <p className="mt-1 text-sm">{d.descripcion}</p>
                        {d.nota_pedagogica && <p className="mt-1.5 flex gap-2 text-sm text-muted-foreground"><CircleHelp className="mt-0.5 size-4 shrink-0" aria-hidden />{d.nota_pedagogica}</p>}
                      </div>
                      <Button size="icon" variant="ghost" aria-label={`Editar ${d.codigo}`} onClick={() => setEditar(d)}><Pencil /></Button>
                    </li>
                  ))}
                </ul>
              </Panel>
            ))}
          </div>
        )}
      </Datos>
      {editar && (
        <Editor
          titulo={`Desempeño ${editar.codigo}`} descripcion={editar.descripcion} ruta="/desempenos" id={editar.id} inicial={editar} refresca={['/desempenos', '/panel']} alCerrar={() => setEditar(null)}
          campos={[{ clave: 'nombre_corto', etiqueta: 'Nombre breve' }, { clave: 'requiere_aclaracion', etiqueta: 'Requiere aclaración del equipo docente', tipo: 'casilla' }, { clave: 'nota_pedagogica', etiqueta: 'Nota pedagógica', tipo: 'area', opcional: true }]}
        />
      )}
    </>
  )
}
