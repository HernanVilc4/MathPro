import { ArrowRight, Check } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'

import { Button } from '@/components/ui/button'
import { Barra, BOTON_PORTADA, Encabezado, Toca } from '@/comun/bloques'
import { CODIGOS, COMPETENCIAS, competenciaDe } from '@/comun/competencias'
import { Datos, Vacio } from '@/comun/estados'
import { Opciones } from '@/laboratorio/controles'
import { useDatos } from '@/lib/datos'
import type { Inicio, LeccionResumen } from './datos'

const falta = (l: LeccionResumen) => (l.minutos ? `, ${l.porcentaje ? 'te faltan ' : ''}unos ${l.minutos}\u00a0min` : '')
const vaEn = (l: LeccionResumen) => (l.completada ? 'Completada' : l.porcentaje ? `Vas en ${l.porcentaje}\u00a0%` : 'Sin empezar')
const verbo = (l: LeccionResumen) => (l.completada ? 'Repasar' : l.porcentaje ? 'Continuar' : 'Empezar')

export default function Lecciones() {
  const [parametros, setParametros] = useSearchParams()
  const desempeno = parametros.get('desempeno')
  const competencia = parametros.get('competencia') ?? 'todas'
  const consulta = useDatos<LeccionResumen[]>('/mi/lecciones')
  const { data: inicio } = useDatos<Inicio>('/mi/inicio')
  return (
    <>
      <Encabezado titulo="Mis lecciones">Cada tema tiene una lección y otra que lo explica de una manera distinta.</Encabezado>
      <Opciones
        className="mb-5" sinTitulo={!desempeno}
        etiqueta={desempeno ? `Mostrando ${desempeno}. Elige una competencia para ver más` : 'Competencia'} valor={desempeno ? '' : competencia}
        opciones={[{ valor: 'todas', texto: 'Todas', corto: 'Todas' }, ...CODIGOS.map((c) => ({ valor: c as string, texto: COMPETENCIAS[c].nombre, corto: c, color: COMPETENCIAS[c].color }))]}
        alCambiar={(v) => setParametros(v === 'todas' ? {} : { competencia: v })}
      />
      <Datos consulta={consulta}>
        {(lecciones) => {
          const empezada = lecciones.find((l) => l.porcentaje > 0 && !l.completada)
          const toca = empezada ?? lecciones.find((l) => inicio?.siguiente?.tipo === 'leccion' && l.id === inicio.siguiente.id)
          const visibles = lecciones.filter((l) => (desempeno ? l.desempeno.codigo === desempeno : competencia === 'todas' || l.desempeno.competencia === competencia))
          const principales = visibles.filter((l) => !l.es_alternativa)
          const mismoTema = (a: LeccionResumen) => (b: LeccionResumen) => a.desempeno.codigo === b.desempeno.codigo && a.unidad === b.unidad
          // Una alternativa cuya lección principal no está publicada ocupa su propia fila.
          const filas = visibles.filter((l) => !l.es_alternativa || !principales.some(mismoTema(l)))
          return (
            <>
              {toca && (
                <Toca sobre={empezada ? 'Sigue donde lo dejaste' : 'Lo que toca en tu ruta'} titulo={toca.titulo}>
                  <Button asChild size="lg" className={BOTON_PORTADA}><Link to={`/lecciones/${toca.id}`}>{verbo(toca)} lección <ArrowRight /></Link></Button>
                </Toca>
              )}
              {!filas.length && <div className="mt-6"><Vacio titulo="No hay lecciones publicadas para este filtro" /></div>}
              <ul>
                {filas.map((l) => {
                  const { color } = COMPETENCIAS[competenciaDe(l.desempeno.codigo)]
                  return (
                    <li key={l.id} className="flex flex-wrap items-center gap-x-7 gap-y-3 border-b py-5">
                      <div className="min-w-0 flex-[3_1_18rem] max-md:basis-full">
                        <p className="text-[0.95rem] font-bold" style={{ color }}>{l.desempeno.codigo} {l.desempeno.nombre}</p>
                        <h2 className="mt-0.5 text-xl leading-[1.3] font-bold [font-stretch:100%]">{l.titulo}</h2>
                        {l.es_alternativa && <p className="mt-1 text-muted-foreground">Otra forma de explicarlo</p>}
                        {!l.es_alternativa && visibles.filter((a) => a.es_alternativa && mismoTema(l)(a)).map((a) => (
                          <Link key={a.id} to={`/lecciones/${a.id}`} className="flex min-h-11 items-center underline underline-offset-4 hover:decoration-2">
                            <span>Otra forma de verlo: {a.titulo}{(a.completada || a.porcentaje > 0) && ` (${vaEn(a).toLowerCase()})`}</span>
                          </Link>
                        ))}
                      </div>
                      <div className="grid flex-[1_1_9.5rem] gap-1.5">
                        <p className="flex items-center gap-1.5 text-[0.95rem] font-semibold">{l.completada && <Check className="size-4 text-exito" strokeWidth={3} aria-hidden />}{vaEn(l)}{falta(l)}</p>
                        <Barra valor={l.porcentaje} color={color} etiqueta={`Avance de ${l.titulo}`} className="h-3.5" />
                      </div>
                      <Button asChild variant="outline" className="w-32.5 text-base"><Link to={`/lecciones/${l.id}`}>{verbo(l)}<span className="sr-only"> {l.titulo}</span></Link></Button>
                    </li>
                  )
                })}
              </ul>
            </>
          )
        }}
      </Datos>
    </>
  )
}
