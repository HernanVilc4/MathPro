import { ArrowDown, ArrowUp } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { Input } from '@/components/ui/input'
import { Campo, Encabezado, Panel, Selector } from '@/comun/bloques'
import { Nivel } from '@/comun/competencias'
import { Datos, Vacio } from '@/comun/estados'
import { useUsuario } from '@/comun/sesion'
import { consulta as url } from '@/lib/api'
import { useDatos } from '@/lib/datos'
import { conSigno, hace, minutos, num, plural, porc } from '@/lib/formato'
import type { DatosPanel, FilaEstudiante } from '@/lib/tiposPersonal'
import { Altas } from './Altas'
import {
  AVANZADOS, BotonesFiltros, Etiqueta, FiltroCompetencia, FiltroDesempeno, FiltroLista, FiltroNivel, FiltroSeccion, FiltrosAvanzados, Paginador, Solicitudes, Tabla, temasIniciales, useFiltros,
} from './comunes'

type Orden = 'nombre' | 'pre_nota' | 'pos_nota' | 'dif_nota' | 'dominio_promedio' | 'iniciales' | 'minutos' | 'ultima_conexion'
type Fila = FilaEstudiante & { iniciales: number }
const COLUMNAS: [Orden, string][] = [
  ['nombre', 'Estudiante'], ['dominio_promedio', 'Dominio'], ['iniciales', 'Desempeños en nivel inicial'], ['ultima_conexion', 'Último ingreso'],
  ['pre_nota', 'Pretest'], ['pos_nota', 'Postest'], ['dif_nota', 'Diferencia'], ['minutos', 'Tiempo'],
]
const SENTIDOS = COLUMNAS.flatMap(([c, t]) => c === 'nombre'
  ? [[c, `${t}, de la A a la Z`], [`-${c}`, `${t}, de la Z a la A`]]
  : c === 'ultima_conexion'
    ? [[`-${c}`, `${t}, primero el más reciente`], [c, `${t}, primero el más antiguo`]]
    : [[`-${c}`, `${t}, de más a menos`], [c, `${t}, de menos a más`]])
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
    <span className="flex flex-wrap gap-1 max-sm:justify-end">
      {e.necesita_apoyo ? <Etiqueta tono="maiz">Necesita apoyo</Etiqueta> : e.iniciales > 0 ? <Etiqueta>Acompañar</Etiqueta> : e.dominio_promedio !== null && <Etiqueta tono="exito">Va bien</Etiqueta>}
      {!e.activo && <Etiqueta>Inactivo</Etiqueta>}
    </span>
  )
}

export default function Estudiantes() {
  const docente = useUsuario().rol === 'docente' // la administración tiene su propia pantalla de usuarios
  const f = useFiltros()
  const { apoyo, pagina = '1', ...filtros } = f.valores
  const consulta = useDatos<DatosPanel>(`/panel${url(filtros)}`, { conservar: true })
  const [buscar, setBuscar] = useState('')
  const [mas, setMas] = useState(() => ['competencia', 'desempeno', ...AVANZADOS].some((c) => filtros[c]))
  const [orden, setOrden] = useState<{ clave: Orden; baja: boolean }>({ clave: 'iniciales', baja: true })
  const encabezado = ([c, t]: [Orden, string]) => (
    <button
      key={c} type="button" className="-my-2.5 flex min-h-11 items-end gap-1 pb-2.5 text-left hover:underline max-lg:whitespace-nowrap max-sm:invisible"
      aria-label={`Ordenar por ${t}${orden.clave === c ? `: ahora de ${orden.baja ? 'más a menos' : 'menos a más'}` : ''}`}
      onClick={() => { setOrden({ clave: c, baja: orden.clave === c ? !orden.baja : c !== 'nombre' }); f.poner({ pagina: '' }) }}
    >
      {t}{orden.clave === c && (orden.baja ? <ArrowDown className="size-4 shrink-0" aria-hidden /> : <ArrowUp className="size-4 shrink-0" aria-hidden />)}
    </button>
  )
  const [estudiante, dominio, iniciales, ingreso, ...examenes] = COLUMNAS.map(encabezado)
  return (
    <>
      <Encabezado titulo="Estudiantes" acciones={docente && <Altas />}>Abre una ficha para ver sus 20 desempeños y dejar observaciones.</Encabezado>
      <Solicitudes />
      <Panel>
        <div className="mb-5.5 flex flex-wrap items-end gap-3">
          <FiltroSeccion f={f} />
          <FiltroNivel f={f} />
          <FiltroLista f={f} clave="apoyo" etiqueta="Mostrar" opciones={[{ valor: '1', texto: 'Necesitan apoyo' }]} />
          <Campo etiqueta="Buscar" className="flex-[1_1_14rem]">
            {(p) => <Input {...p} type="search" placeholder="Nombre o código" value={buscar} onChange={(e) => { setBuscar(e.target.value); f.poner({ pagina: '' }) }} />}
          </Campo>
          {/* En el teléfono la tabla son fichas y no hay encabezados que tocar para ordenar. */}
          <Campo etiqueta="Ordenar por" className="w-full sm:hidden">
            {(p) => (
              <Selector {...p} value={(orden.baja ? '-' : '') + orden.clave} onChange={(e) => { setOrden({ clave: e.target.value.replace('-', '') as Orden, baja: e.target.value.startsWith('-') }); f.poner({ pagina: '' }) }}>
                {SENTIDOS.map(([valor, t]) => <option key={valor} value={valor}>{t}</option>)}
              </Selector>
            )}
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
                    // `Tabla` titula cada ficha con los encabezados de texto; aquí son botones, así que el título va en la celda.
                    <div className="max-sm:[&_td]:font-semibold max-sm:[&_td]:before:content-[attr(data-titulo)]!">
                      <Tabla etiqueta="Lista de estudiantes" columnas={[estudiante, dominio, 'Nivel', iniciales, ingreso, 'Situación', ...examenes]}>
                        {visibles.map((e) => (
                          <tr key={e.id} className="hover:bg-muted/60">
                            <th scope="row" className="text-left font-normal sm:min-w-50"><Link to={`/estudiantes/${e.id}`} className="font-bold underline underline-offset-2">{e.nombre}</Link><span className="block text-sm text-muted-foreground">{e.codigo} · {e.seccion_texto}</span></th>
                            <td data-titulo="Dominio" className="whitespace-nowrap tabular-nums">{porc(e.dominio_promedio)}</td>
                            <td data-titulo="Nivel"><Nivel nivel={e.nivel} /></td>
                            <td data-titulo="Desempeños en nivel inicial" className="tabular-nums">{e.dominio_promedio === null ? '—' : e.iniciales || 'Ninguno'}</td>
                            <td data-titulo="Último ingreso" className="whitespace-nowrap">{hace(e.ultima_conexion)}</td>
                            <td data-titulo="Situación"><Situacion e={e} /></td>
                            <td data-titulo="Pretest" className="tabular-nums">{num(e.pre_nota, 2)}</td>
                            <td data-titulo="Postest" className="tabular-nums">{num(e.pos_nota, 2)}</td>
                            <td data-titulo="Diferencia" className="tabular-nums">{conSigno(e.dif_nota, 2)}</td>
                            <td data-titulo="Tiempo" className="whitespace-nowrap">{minutos(e.minutos)}</td>
                          </tr>
                        ))}
                      </Tabla>
                    </div>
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
