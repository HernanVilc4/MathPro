import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { BOTON_PORTADA, Encabezado, Toca } from '@/comun/bloques'
import { CODIGOS, COMPETENCIAS, TEMAS } from '@/comun/competencias'
import { Datos } from '@/comun/estados'
import { Opciones } from '@/laboratorio/controles'
import { useDatos } from '@/lib/datos'
import { DIFICULTADES, fecha, nota } from '@/lib/formato'
import type { CodigoC, Desempeno } from '@/lib/tipos'
import { EmpezarPractica } from './acciones'
import type { Inicio } from './datos'

interface Reciente { id: number; tipo_texto: string; desempeno: Desempeno; dificultad: number; inicio: string; fin: string | null; porcentaje: number | null; hechos: number; total: number; minutos: number }

function AMedias({ id, desempeno, hechos, total, minutos }: Reciente) {
  return (
    <Toca sobre="Tienes una práctica a medias" titulo={`${desempeno.nombre}: vas en el ${hechos + 1} de ${total}`} detalle={`Te faltan unos ${minutos} min.`}>
      <Button asChild size="lg" className={BOTON_PORTADA}><Link to={`/practicas/${id}`}>Seguir práctica <ArrowRight /></Link></Button>
    </Toca>
  )
}

export default function Practicas() {
  const [competencia, setCompetencia] = useState<CodigoC>('C1')
  const [dificultad, setDificultad] = useState(0)
  const desempenos = useDatos<{ codigo: string; nombre_corto: string; descripcion: string; competencia: CodigoC }[]>('/desempenos')
  const recientes = useDatos<Reciente[]>('/mi/practicas', { efimera: true })
  const minutos = useDatos<Inicio>('/mi/inicio').data?.minutos_practica
  const aMedias = recientes.data?.find((p) => !p.fin)
  return (
    <>
      <Encabezado titulo="Practiquemos">Elige un tema y un nivel. Pedir pistas no te quita puntos.</Encabezado>
      {aMedias && <AMedias key={aMedias.id} {...aMedias} />}
      <div className="grid items-start gap-x-12 gap-y-10 pt-7 [header+&]:pt-0 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section>
          <h2 className="mb-3.5 text-2xl font-extrabold tracking-tight">Empieza una nueva</h2>
          <div className="grid gap-2.5">
            <Opciones sinTitulo etiqueta="Competencia" valor={competencia} alCambiar={setCompetencia} opciones={CODIGOS.map((c) => ({ valor: c, texto: COMPETENCIAS[c].nombre, corto: c, color: COMPETENCIAS[c].color }))} />
            <Opciones
              sinTitulo etiqueta="Nivel" valor={dificultad} alCambiar={setDificultad} className="max-sm:[&>div]:grid max-sm:[&>div]:grid-cols-2"
              opciones={[{ valor: 0, texto: 'Según mi avance' }, ...[1, 2, 3].map((n) => ({ valor: n, texto: DIFICULTADES[n] }))]}
            />
            <p className="text-muted-foreground">{!dificultad && 'La app elige la dificultad por ti. '}{minutos && `Cada práctica toma unos ${minutos} min. `}Tu avance se mide con tu primera respuesta en cada ejercicio.</p>
            <Datos consulta={desempenos}>
              {(filas) => (
                <ul>
                  {filas.filter((d) => d.competencia === competencia).map((d) => (
                    <li key={d.codigo} className="flex items-center gap-4 border-t py-3.5">
                      <div className="min-w-0 flex-1">
                        <h3 className="text-[1.05rem] leading-6 font-bold [font-stretch:100%]">{d.nombre_corto}</h3>
                        <p className="text-[0.95rem] text-muted-foreground">{TEMAS[d.codigo]?.idea ?? d.descripcion}</p>
                      </div>
                      <EmpezarPractica variant="outline" aria-label={`Empezar ${d.nombre_corto}`} cuerpo={{ desempeno: d.codigo, dificultad: dificultad || null }}>Empezar</EmpezarPractica>
                    </li>
                  ))}
                </ul>
              )}
            </Datos>
          </div>
        </section>
        <section>
          <h2 className="mb-3.5 text-2xl font-extrabold tracking-tight">Recientes</h2>
          <Datos consulta={recientes} filas={1}>
            {(filas) => filas.length
              ? (
                <ul>
                  {filas.slice(0, 10).map((p) => (
                    <li key={p.id} className="flex items-center gap-4 border-t py-2.5">
                      <div className="min-w-0 flex-1">
                        <p className="font-bold">{p.desempeno.nombre}</p>
                        <p className="text-[0.95rem] text-muted-foreground">{p.tipo_texto}, {fecha(p.inicio)}, {DIFICULTADES[p.dificultad].toLowerCase()}</p>
                      </div>
                      {p.fin
                        ? <span className="font-heading text-xl font-extrabold whitespace-nowrap tabular-nums [font-stretch:125%]">{nota(p.porcentaje)}<span className="text-sm font-semibold"> de 20</span></span>
                        : <Button asChild size="sm" variant="outline"><Link to={`/practicas/${p.id}`} aria-label={`Seguir ${p.desempeno.nombre}`}>Seguir</Link></Button>}
                    </li>
                  ))}
                </ul>
              )
              : <p className="border-t pt-3 text-muted-foreground">Tus prácticas aparecerán aquí.</p>}
          </Datos>
        </section>
      </div>
    </>
  )
}
