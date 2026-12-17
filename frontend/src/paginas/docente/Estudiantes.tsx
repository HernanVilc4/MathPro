import { ArrowDown, ArrowUp, Search } from 'lucide-react'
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
import { BarraFiltros, Etiqueta, Solicitudes, Tabla, useFiltros } from './comunes'

type Orden = 'nombre' | 'pre_nota' | 'pos_nota' | 'dif_nota' | 'dominio_promedio' | 'minutos' | 'ultima_conexion'
const COLUMNAS: [Orden, string][] = [
  ['nombre', 'Estudiante'], ['pre_nota', 'Pretest'], ['dominio_promedio', 'Dominio'], ['pos_nota', 'Postest'], ['dif_nota', 'Diferencia'], ['minutos', 'Tiempo'], ['ultima_conexion', 'Último ingreso'],
]

/** Quien no tiene dato va siempre al final: no es lo mismo que un cero. */
function ordenar(filas: FilaEstudiante[], clave: Orden, baja: boolean) {
  return [...filas].sort((a, b) => {
    const [x, y] = [a[clave], b[clave]]
    if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1
    return (typeof x === 'string' ? x.localeCompare(String(y), 'es') : x - Number(y)) * (baja ? -1 : 1)
  })
}

export default function Estudiantes() {
  const f = useFiltros()
  const { apoyo, ...filtros } = f.valores
  const consulta = useDatos<DatosPanel>(`/panel${url(filtros)}`, { conservar: true })
  const [buscar, setBuscar] = useState('')
  const [orden, setOrden] = useState<{ clave: Orden; baja: boolean }>({ clave: 'nombre', baja: false })
  return (
    <>
      <Encabezado titulo="Estudiantes">Abre una ficha para ver el detalle de los veinte desempeños y dejar observaciones.</Encabezado>
      <Solicitudes />
      <BarraFiltros f={f} />
      <Datos consulta={consulta}>
        {(d) => {
          const texto = buscar.trim().toLowerCase()
          const filas = ordenar(d.estudiantes.filter((e) => (!apoyo || e.necesita_apoyo) && `${e.nombre} ${e.codigo}`.toLowerCase().includes(texto)), orden.clave, orden.baja)
          return (
            <Panel>
              <div className="mb-4 flex flex-wrap items-end gap-4">
                <Campo etiqueta="Buscar" className="w-full max-w-xs">
                  {(p) => <div className="relative"><Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden /><Input {...p} type="search" className="pl-8" placeholder="Nombre o código" value={buscar} onChange={(e) => setBuscar(e.target.value)} /></div>}
                </Campo>
                <label className="flex h-9 items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-primary" checked={Boolean(apoyo)} onChange={(e) => f.poner({ apoyo: e.target.checked ? '1' : '' })} /> Solo quienes necesitan apoyo</label>
                <p className="ml-auto text-sm text-muted-foreground" role="status">{plural(filas.length, 'estudiante')}</p>
              </div>
              {filas.length
                ? (
                  <Tabla
                    etiqueta="Lista de estudiantes"
                    columnas={[
                      ...COLUMNAS.map(([c, t]) => (
                        <button key={c} type="button" aria-label={`Ordenar por ${t}`} className="flex items-center gap-1 rounded outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50" onClick={() => setOrden({ clave: c, baja: orden.clave === c ? !orden.baja : c !== 'nombre' })}>
                          {t}{orden.clave === c && (orden.baja ? <ArrowDown className="size-3.5" aria-hidden /> : <ArrowUp className="size-3.5" aria-hidden />)}
                        </button>
                      )),
                      'Situación',
                    ]}
                  >
                    {filas.map((e) => (
                      <tr key={e.id} className="hover:bg-muted/60">
                        <th scope="row" className="text-left font-normal"><Link to={`/estudiantes/${e.id}`} className="font-medium hover:underline">{e.nombre}</Link><span className="block text-muted-foreground">{e.codigo} · {e.seccion_texto}</span></th>
                        <td className="tabular-nums">{num(e.pre_nota, 2)}</td>
                        <td><span className="flex items-center gap-2 tabular-nums"><span className="whitespace-nowrap">{porc(e.dominio_promedio)}</span> <Nivel nivel={e.nivel} /></span></td>
                        <td className="tabular-nums">{num(e.pos_nota, 2)}</td>
                        <td className="tabular-nums">{conSigno(e.dif_nota, 2)}</td>
                        <td className="whitespace-nowrap">{minutos(e.minutos)}</td>
                        <td className="whitespace-nowrap">{hace(e.ultima_conexion)}</td>
                        <td><span className="flex flex-wrap gap-1">{e.necesita_apoyo && <Etiqueta tono="aviso">Necesita apoyo</Etiqueta>}{!e.activo && <Etiqueta>Inactivo</Etiqueta>}</span></td>
                      </tr>
                    ))}
                  </Tabla>
                )
                : <Vacio titulo="Nadie coincide con la búsqueda" />}
            </Panel>
          )
        }}
      </Datos>
    </>
  )
}
