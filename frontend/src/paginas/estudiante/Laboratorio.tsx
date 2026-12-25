import { ArrowRight } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router'

import { Button } from '@/components/ui/button'
import { BOTON_PORTADA, Encabezado, Toca, Volver } from '@/comun/bloques'
import { CODIGOS, CodigoDesempeno, COMPETENCIAS, competenciaDe } from '@/comun/competencias'
import { ErrorCarga, Vacio } from '@/comun/estados'
import { Tejido } from '@/comun/Tejido'
import { Simular } from '@/laboratorio/MarcoSimulador'
import { CATALOGO } from '@/laboratorio/catalogo'
import { Opciones } from '@/laboratorio/controles'
import { useDatos } from '@/lib/datos'
import type { CodigoC } from '@/lib/tipos'
import type { Inicio } from './datos'

function Catalogo() {
  const [parametros, setParametros] = useSearchParams()
  const { data: hechos, error, refetch } = useDatos<Record<string, string[]>>('/mi/laboratorio')
  const { data: inicio } = useDatos<Inicio>('/mi/inicio')
  const hoy = CATALOGO.find((s) => s.desempeno === inicio?.siguiente?.desempeno.codigo)
  const elegida = CODIGOS.find((c) => c === parametros.get('competencia')) ?? (hoy ? competenciaDe(hoy.desempeno) : 'C1')
  return (
    <>
      <Encabezado titulo="Laboratorio">Mueve, prueba y comprueba. Cada simulador tiene tres actividades.</Encabezado>
      {hoy && (
        <Toca sobre="Va con tu tema de hoy" titulo={hoy.titulo} detalle={hoy.resumen}>
          <Button asChild size="lg" className={BOTON_PORTADA}><Link to={`/laboratorio/${hoy.id}`}>Entrar <ArrowRight /></Link></Button>
        </Toca>
      )}
      {error && <ErrorCarga error={error} reintentar={refetch} />}
      <Opciones
        etiqueta="Competencia" sinTitulo className="mt-6 mb-4.5" valor={elegida}
        opciones={CODIGOS.map((c) => ({ valor: c, texto: COMPETENCIAS[c].nombre, corto: c, color: COMPETENCIAS[c].color }))}
        alCambiar={(competencia: CodigoC) => setParametros({ competencia }, { replace: true })}
      />
      <h2 className="sr-only">Simuladores de {COMPETENCIAS[elegida].nombre}</h2>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(9.4rem,100%),1fr))] gap-3.5 lg:grid-cols-[repeat(auto-fit,minmax(12.5rem,1fr))] lg:gap-5">
        {CATALOGO.filter((s) => competenciaDe(s.desempeno) === elegida).map((s) => {
          const n = hechos && (hechos[s.id]?.length ?? 0)
          return (
            <li key={s.id}>
              <Link to={`/laboratorio/${s.id}`} className="group flex h-full flex-col border-2 bg-card" style={{ borderColor: COMPETENCIAS[elegida].color }}>
                <Tejido codigo={elegida} valor={n === undefined ? null : (100 * n) / 3} />
                <span className="grid gap-1 px-3.5 pt-3 pb-3.5">
                  <strong className="min-w-0 text-lg leading-5.5 break-words hyphens-auto group-hover:underline [hyphenate-limit-chars:14]">{s.titulo}</strong>
                  <span className="text-[0.95rem] leading-5.5">{s.resumen}</span>
                  <span className="flex flex-wrap items-center justify-between gap-x-3 text-sm font-bold">
                    {n !== undefined && <span>{n >= 3 ? `Completo: ${n} de 3` : `${n} de 3 actividades`}</span>}
                    <CodigoDesempeno codigo={s.desempeno} />
                  </span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </>
  )
}

export default function Laboratorio() {
  const { id } = useParams()
  if (!id) return <Catalogo />
  const elegido = CATALOGO.find((s) => s.id === id)
  if (!elegido) return <Vacio titulo="Ese simulador no existe"><Link to="/laboratorio" className="text-primary underline">Ver todos los simuladores</Link></Vacio>
  return (
    <>
      {/* Un nombre largo se parte con guion solo si no cabe: con las líneas equilibradas se partía siempre. */}
      <div className="hyphens-auto [&_h1]:text-wrap max-sm:[&_h1]:tracking-[-0.035em]! [hyphenate-limit-chars:14]">
        <Volver a={`/laboratorio?competencia=${competenciaDe(elegido.desempeno)}`}>Laboratorio</Volver>
        <Encabezado titulo={elegido.titulo}><p><CodigoDesempeno codigo={elegido.desempeno} className="mr-2 align-[-0.15em]" />{elegido.descripcion}</p></Encabezado>
      </div>
      <div className="sangre px-0 max-lg:-mt-6 lg:-mb-10"><Simular id={elegido.id} /></div>
    </>
  )
}
