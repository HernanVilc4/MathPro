import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Editor } from '@/comun/Editor'
import { Encabezado, Panel } from '@/comun/bloques'
import { CODIGOS, COMPETENCIAS } from '@/comun/competencias'
import { Datos } from '@/comun/estados'
import { useDatos } from '@/lib/datos'
import type { DesempenoFila } from '@/lib/tiposPersonal'
import { cn } from '@/lib/utils'

export default function Desempenos() {
  const consulta = useDatos<DesempenoFila[]>('/desempenos')
  const [editar, setEditar] = useState<DesempenoFila | null>(null)
  return (
    <>
      <Encabezado titulo="Competencias y desempeños">Las 4 competencias y los 20 desempeños son fijos. Puedes ajustar el nombre breve y anotar lo que falta aclarar.</Encabezado>
      <Datos consulta={consulta}>
        {(filas) => (
          <div className="grid gap-5 xl:grid-cols-2">
            {CODIGOS.map((c) => {
              const { nombre, completo, icono: Icono, color } = COMPETENCIAS[c]
              return (
                <Panel key={c} titulo={<span className="flex items-center gap-2.5"><Icono className="size-6 shrink-0" style={{ color }} aria-hidden />{c} {nombre}</span>} descripcion={completo}>
                  <ul>
                    {filas.filter((d) => d.competencia === c).map((d) => (
                      <li key={d.codigo} className="flex items-center gap-3.5 border-t py-2.5">
                        <div className="min-w-0 flex-1 break-words">
                          <p><strong>{d.codigo}</strong> {d.nombre_corto}</p>
                          <p className="text-[0.95rem] text-muted-foreground">{d.descripcion}</p>
                          {(d.requiere_aclaracion || d.nota_pedagogica) && (
                            <p className={cn('mt-1.5 text-[0.95rem]', d.requiere_aclaracion && 'bg-aviso-suave px-3 py-2 font-semibold text-aviso')}>
                              {d.requiere_aclaracion ? d.nota_pedagogica ? 'Por aclarar: ' : 'Requiere aclaración' : 'Nota: '}{d.nota_pedagogica}
                            </p>
                          )}
                        </div>
                        <Button size="sm" variant="outline" aria-label={`Editar ${d.codigo}`} onClick={() => setEditar(d)}>Editar</Button>
                      </li>
                    ))}
                  </ul>
                </Panel>
              )
            })}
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
