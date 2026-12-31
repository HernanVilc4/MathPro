import { Link, useLocation, useNavigate } from 'react-router'

import { Button } from '@/components/ui/button'
import { Encabezado, Portada } from '@/comun/bloques'
import { CODIGOS, COMPETENCIAS, LeyendaNiveles, TEMAS } from '@/comun/competencias'
import { Datos } from '@/comun/estados'
import { Tejido } from '@/comun/Tejido'
import { Opciones } from '@/laboratorio/controles'
import { useDatos } from '@/lib/datos'
import { NIVELES, nota, plural } from '@/lib/formato'
import type { FilaMatriz, ResumenCompetencia } from '@/lib/tipos'
import { PestanasRuta } from './PestanasRuta'
import { EmpezarPractica } from './acciones'

export default function Competencias() {
  const { hash } = useLocation()
  const navegar = useNavigate()
  const consulta = useDatos<{ matriz: FilaMatriz[]; competencias: ResumenCompetencia[] }>('/mi/progreso')
  const elegida = CODIGOS.find((c) => hash === `#${c}`) ?? 'C1'
  return (
    <>
      <Encabezado titulo="Mis competencias">Cómo vas en cada tema, según tu diagnóstico y tus respuestas más recientes.</Encabezado>
      <PestanasRuta />
      <Opciones
        etiqueta="Competencia" sinTitulo className="mb-5" valor={elegida} alCambiar={(c) => navegar({ hash: c }, { replace: true })}
        opciones={CODIGOS.map((c) => ({ valor: c, texto: COMPETENCIAS[c].nombre, corto: c, color: COMPETENCIAS[c].color }))}
      />
      <Datos consulta={consulta}>
        {({ matriz, competencias }) => {
          const resumen = competencias.find((c) => c.codigo === elegida)
          return (
            <>
              <Portada className="flex items-end justify-between gap-6 lg:py-7">
                <div className="min-w-0">
                  <h2 className="text-[1.6rem] leading-[1.15] font-black tracking-tight lg:text-4xl">{COMPETENCIAS[elegida].nombre}</h2>
                  {resumen && <p className="mt-1 text-[1.05rem]">{resumen.logrados} de {plural(resumen.total, 'tema')} logrados</p>}
                </div>
                {resumen?.dominio != null && <p className="shrink-0 font-heading text-[2.5rem] leading-none font-black [font-stretch:125%] lg:text-[3.5rem]"><span className="sr-only">Dominio: </span>{nota(resumen.dominio)}<span className="text-lg font-bold"> de 20</span></p>}
              </Portada>
              <ul>
                {matriz.filter((f) => f.competencia === elegida).map((f) => (
                  <li key={f.codigo} className="grid grid-cols-[4.875rem_minmax(0,1fr)] items-center gap-x-4.5 gap-y-2.5 border-b py-4.5 sm:grid-cols-[6.875rem_minmax(0,1fr)_auto]">
                    <div className="border-2" style={{ borderColor: COMPETENCIAS[elegida].color }}><Tejido codigo={elegida} valor={f.dominio} /></div>
                    <div>
                      <h3 className="text-lg leading-6 font-bold [font-stretch:100%]">{f.nombre}</h3>
                      <p className="text-[0.95rem] font-semibold">{[f.codigo, ...(f.nivel ? [`${nota(f.dominio)} de 20`, NIVELES[f.nivel]] : ['Sin datos']), ...(f.evidencia_suficiente ? [plural(f.ejercicios, 'ejercicio')] : [])].join(', ')}</p>
                      <p className="mt-0.5 text-muted-foreground">{TEMAS[f.codigo]?.idea ?? f.descripcion}</p>
                      {!f.evidencia_suficiente && <p className="mt-0.5 text-sm text-muted-foreground">Aún es pronto: resuelve más ejercicios para confirmar tu nivel.</p>}
                    </div>
                    <div className="flex gap-2 max-sm:col-span-full max-sm:*:flex-1">
                      <Button asChild variant="outline" className="px-5 text-base"><Link to={`/lecciones?desempeno=${f.codigo}`}>Lección<span className="sr-only"> de {f.nombre}</span></Link></Button>
                      <EmpezarPractica className="px-5 text-base" cuerpo={{ desempeno: f.codigo }}>Practicar<span className="sr-only"> {f.nombre}</span></EmpezarPractica>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="mt-6"><LeyendaNiveles /></div>
            </>
          )
        }}
      </Datos>
    </>
  )
}
