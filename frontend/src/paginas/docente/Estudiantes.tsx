import { ArrowDown, ArrowUp } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { Input } from '@/components/ui/input'
import { Campo, Encabezado, Panel } from '@/comun/bloques'
import { Nivel } from '@/comun/competencias'
import { Datos, Vacio } from '@/comun/estados'
import { consulta as url } from '@/lib/api'
import { useDatos } from '@/lib/datos'
import { conSigno, hace, minutos, num, plural, porc } from '@/lib/formato'
import type { DatosPanel, FilaEstudiante } from '@/lib/tiposPersonal'
import {
  AVANZADOS, BotonesFiltros, Etiqueta, FiltroCompetencia, FiltroDesempeno, FiltroLista, FiltroNivel, FiltroSeccion, FiltrosAvanzados, Paginador, Solicitudes, Tabla, temasIniciales, useFiltros,
} from './comunes'

type Orden = 'nombre' | 'pre_nota' | 'pos_nota' | 'dif_nota' | 'dominio_promedio' | 'iniciales' | 'minutos' | 'ultima_conexion'
type Fila = FilaEstudiante & { iniciales: number }
const COLUMNAS: [Orden, string][] = [
  ['nombre', 'Estudiante'], ['dominio_promedio', 'Dominio'], ['iniciales', 'Temas en nivel inicial'], ['ultima_conexion', 'Último ingreso'],
  ['pre_nota', 'Pretest'], ['pos_nota', 'Postest'], ['dif_nota', 'Diferencia'], ['minutos', 'Tiempo'],
]
const TAMANO = 12

/** Quien no tiene dato va siempre al final: no es lo mismo que un cero. */
function ordenar(filas: Fila[], clave: Orden, baja: boolean) {
  return [...filas].sort((a, b) => {
    const [x, y] = [a[clave], b[clave]]
    if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1
    return (typeof x === 'string' ? x.localeCompare(String(y), 'es') : x - Number(y)) * (baja ? -1 : 1)
  })
}

function Situacion({ e }: { e: Fila }) {
  return (
    <span className="flex flex-wrap gap-1">
      {e.necesita_apoyo ? <Etiqueta tono="maiz">Necesita apoyo</Etiqueta> : e.iniciales > 0 ? <Etiqueta>Acompañar</Etiqueta> : e.dominio_promedio !== null && <Etiqueta tono="exito">Va bien</Etiqueta>}
      {!e.activo && <Etiqueta>Inactivo</Etiqueta>}
    </span>
  )
}

export default function Estudiantes() {
  const f = useFiltros()
  const { apoyo, pagina = '1', ...filtros } = f.valores
  const consulta = useDatos<DatosPanel>(`/panel${url(filtros)}`, { conservar: true })
  const [buscar, setBuscar] = useState('')
  const [mas, setMas] = useState(() => ['competencia', 'desempeno', ...AVANZADOS].some((c) => filtros[c]))
  const [orden, setOrden] = useState<{ clave: Orden; baja: boolean }>({ clave: 'iniciales', baja: true })
  const encabezado = ([c, t]: [Orden, string]) => (
    <button
      key={c} type="button" className="-my-2.5 flex min-h-11 items-end gap-1 pb-2.5 text-left hover:underline max-lg:whitespace-nowrap"
      aria-label={`Ordenar por ${t}${orden.clave === c ? `: ahora de ${orden.baja ? 'más a menos' : 'menos a más'}` : ''}`}
      onClick={() => { setOrden({ clave: c, baja: orden.clave === c ? !orden.baja : c !== 'nombre' }); f.poner({ pagina: '' }) }}
    >
      {t}{orden.clave === c && (orden.baja ? <ArrowDown className="size-4 shrink-0" aria-hidden /> : <ArrowUp className="size-4 shrink-0" aria-hidden />)}
    </button>
  )
  const [estudiante, dominio, iniciales, ingreso, ...examenes] = COLUMNAS.map(encabezado)
  return (
    <>
      <Encabezado titulo="Estudiantes">Abre una ficha para ver sus 20 temas y dejar observaciones.</Encabezado>
      <Solicitudes />
      <Panel>
        <div className="mb-5.5 flex flex-wrap items-end gap-3">
          <FiltroSeccion f={f} />
          <FiltroNivel f={f} />
          <FiltroLista f={f} clave="apoyo" etiqueta="Mostrar" opciones={[{ valor: '1', texto: 'Necesitan apoyo' }]} />
          <Campo etiqueta="Buscar" className="flex-[1_1_14rem]">
            {(p) => <Input {...p} type="search" placeholder="Nombre o código" value={buscar} onChange={(e) => { setBuscar(e.target.value); f.poner({ pagina: '' }) }} />}
          </Campo>
          <BotonesFiltros f={f} mas={mas} setMas={setMas} />
          {mas && <div className="flex w-full flex-wrap items-end gap-3 border-t pt-4"><FiltroCompetencia f={f} /><FiltroDesempeno f={f} /><FiltrosAvanzados f={f} /></div>}
        </div>
        <Datos consulta={consulta}>
          {(d) => {
            const texto = buscar.trim().toLowerCase()
            const filas = ordenar(
              d.estudiantes.filter((e) => (!apoyo || e.necesita_apoyo) && `${e.nombre} ${e.codigo}`.toLowerCase().includes(texto))
                .map((e) => ({ ...e, iniciales: temasIniciales(e.dominio, d.umbrales.en_proceso) })),
              orden.clave, orden.baja,
            )
            const visibles = filas.slice(TAMANO * (Number(pagina) - 1), TAMANO * Number(pagina))
            return (
              <>
                {filas.length
                  ? (
                    <Tabla etiqueta="Lista de estudiantes" columnas={[estudiante, dominio, 'Nivel', iniciales, ingreso, 'Situación', ...examenes]}>
                      {visibles.map((e) => (
                        <tr key={e.id} className="hover:bg-muted/60">
                          <th scope="row" className="min-w-44 text-left font-normal"><Link to={`/estudiantes/${e.id}`} className="font-bold underline underline-offset-2">{e.nombre}</Link><span className="block text-sm text-muted-foreground">{e.codigo} · {e.seccion_texto}</span></th>
                          <td className="whitespace-nowrap tabular-nums">{porc(e.dominio_promedio)}</td>
                          <td><Nivel nivel={e.nivel} /></td>
                          <td className="tabular-nums">{e.dominio_promedio === null ? '—' : e.iniciales || 'Ninguno'}</td>
                          <td className="whitespace-nowrap">{hace(e.ultima_conexion)}</td>
                          <td><Situacion e={e} /></td>
                          <td className="tabular-nums">{num(e.pre_nota, 2)}</td>
                          <td className="tabular-nums">{num(e.pos_nota, 2)}</td>
                          <td className="tabular-nums">{conSigno(e.dif_nota, 2)}</td>
                          <td className="whitespace-nowrap">{minutos(e.minutos)}</td>
                        </tr>
                      ))}
                    </Tabla>
                  )
                  : <Vacio titulo="Nadie coincide con la búsqueda" />}
                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 [&_nav]:mt-0">
                  <p className="text-[0.95rem]" role="status">{filas.length > TAMANO ? `${visibles.length} de ` : ''}{plural(filas.length, 'estudiante')}</p>
                  <Paginador f={f} total={filas.length} tamano={TAMANO} />
                </div>
              </>
            )
          }}
        </Datos>
      </Panel>
    </>
  )
}
