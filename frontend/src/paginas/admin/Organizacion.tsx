import { Trash2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { Editor, type CampoDef } from '@/comun/Editor'
import { Encabezado, Panel, useConfirmar } from '@/comun/bloques'
import { Datos } from '@/comun/estados'
import { useUsuario } from '@/comun/sesion'
import { api } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { fecha } from '@/lib/formato'
import type { Pagina } from '@/lib/tipos'
import type { Grado, Institucion, Periodo, Seccion } from '@/lib/tiposPersonal'
import { Etiqueta, Tabla, useGrados, useInstituciones, usePeriodos } from '../docente/comunes'

/** Lista con alta, edición y borrado de un recurso de la API. */
function Gestion<T extends { id: number }>({ numero, titulo, ruta, columnas, celdas, nombre, campos, inicial, sinCrear }: {
  numero: number
  titulo: string
  ruta: string
  columnas: string[]
  celdas: (f: T) => ReactNode[]
  nombre: (f: T) => string
  campos: CampoDef[]
  inicial?: object
  sinCrear?: boolean
}) {
  const consulta = useDatos<Pagina<T>>(`${ruta}?tamano=500`)
  const [editar, setEditar] = useState<T | 'nuevo' | null>(null)
  const { confirmar, dialogo } = useConfirmar()
  const refresca = [ruta, '/secciones', '/panel']
  const borrar = useAccion((id: number) => api.borrar(`${ruta}/${id}`), { exito: 'Registro eliminado', refresca })
  return (
    <Panel titulo={`${numero}. ${titulo}`} accion={!sinCrear && <Button variant="outline" onClick={() => setEditar('nuevo')}>Agregar</Button>}>
      <Datos consulta={consulta} filas={1}>
        {({ results }) => (
          <Tabla etiqueta={titulo} columnas={[...columnas, '']}>
            {results.map((f) => (
              <tr key={f.id}>
                {celdas(f).map((c, i) => (i ? <td key={i}>{c}</td> : <th key={i} scope="row" className="min-w-40 text-left font-bold">{c}</th>))}
                <td>
                  <span className="flex gap-1 sm:justify-end">
                    <Button size="sm" variant="outline" aria-label={`Editar ${nombre(f)}`} onClick={() => setEditar(f)}>Editar</Button>
                    {!sinCrear && <Button size="icon" variant="ghost" aria-label={`Eliminar ${nombre(f)}`} onClick={() => confirmar({ titulo: `Eliminar ${nombre(f)}`, texto: 'Solo se puede eliminar si nada depende de este registro.', aceptar: 'Eliminar', peligro: true, alAceptar: () => borrar.mutate(f.id) })}><Trash2 /></Button>}
                  </span>
                </td>
              </tr>
            ))}
            {!results.length && <tr><td colSpan={columnas.length + 1} className="text-center text-muted-foreground">Sin registros.</td></tr>}
          </Tabla>
        )}
      </Datos>
      {editar && <Editor titulo={editar === 'nuevo' ? `Agregar a ${titulo.toLowerCase()}` : `Editar ${nombre(editar)}`} ruta={ruta} id={editar === 'nuevo' ? undefined : editar.id} inicial={editar === 'nuevo' ? inicial : editar} campos={campos} refresca={refresca} alCerrar={() => setEditar(null)} />}
      {dialogo}
    </Panel>
  )
}

export default function Organizacion() {
  const yo = useUsuario()
  const general = yo.institucion === null
  const instituciones = useInstituciones()
  const varias = instituciones.length > 1
  const periodos = usePeriodos()
  const grados = useGrados()
  const docentes = useDatos<Pagina<{ id: number; nombre: string; institucion: number }>>('/usuarios?rol=docente&tamano=500').data?.results ?? []
  const donde = (id: number) => instituciones.find((i) => i.id === id)?.nombre ?? ''
  const segunda = (texto: string) => <span className="block text-sm font-normal text-muted-foreground">{texto}</span>
  const conLugar = (texto: string, id: number) => (varias ? `${texto} · ${donde(id)}` : texto)
  const institucion: CampoDef = { clave: 'institucion', etiqueta: 'Institución', tipo: 'lista', mitad: true, opciones: instituciones.map((i) => ({ valor: i.id, texto: i.nombre })) }
  const propia = { institucion: yo.institucion ?? (instituciones.length === 1 ? instituciones[0].id : '') }
  return (
    <>
      <Encabezado titulo="Instituciones y secciones">Primero la institución, luego su periodo y sus grados, y al final las secciones con sus docentes.</Encabezado>
      <div className="grid gap-5 xl:grid-cols-2">
        <Gestion<Institucion>
          numero={1} titulo="Instituciones" ruta="/instituciones" sinCrear={!general} nombre={(i) => i.nombre} inicial={{ activa: true }}
          columnas={['Nombre', 'Ciudad', 'Situación']} celdas={(i) => [i.nombre, i.ciudad || '—', <span key="s" className="flex flex-wrap max-sm:inline-flex gap-1">{i.activa ? <Etiqueta tono="exito">Activa</Etiqueta> : <Etiqueta>Inactiva</Etiqueta>}{i.es_demo && <Etiqueta tono="aviso">Datos ficticios</Etiqueta>}</span>]}
          campos={[{ clave: 'nombre', etiqueta: 'Nombre' }, { clave: 'ciudad', etiqueta: 'Ciudad', opcional: true }, { clave: 'activa', etiqueta: 'Activa: sus usuarios pueden ingresar', tipo: 'casilla' }]}
        />
        <Gestion<Periodo>
          numero={2} titulo="Periodos" ruta="/periodos" nombre={(p) => p.nombre} inicial={{ ...propia, activo: true }}
          columnas={['Nombre', 'Fechas', 'Situación']} celdas={(p) => [<>{p.nombre}{varias && segunda(donde(p.institucion))}</>, `${fecha(p.inicio)} a ${fecha(p.fin, 'larga')}`, p.activo ? <Etiqueta key="a" tono="exito">Actual</Etiqueta> : <Etiqueta key="a">Cerrado</Etiqueta>]}
          campos={[institucion, { clave: 'nombre', etiqueta: 'Nombre', mitad: true, ayuda: 'Por ejemplo: 2026' }, { clave: 'inicio', etiqueta: 'Inicio', tipo: 'fecha' }, { clave: 'fin', etiqueta: 'Fin', tipo: 'fecha' }, { clave: 'activo', etiqueta: 'Periodo actual', tipo: 'casilla' }]}
        />
        <Gestion<Grado>
          numero={3} titulo="Grados" ruta="/grados" nombre={(g) => g.nombre} inicial={{ ...propia, orden: grados.length + 1 }}
          columnas={['Nombre', 'Orden']} celdas={(g) => [<>{g.nombre}{varias && segunda(donde(g.institucion))}</>, g.orden]}
          campos={[institucion, { clave: 'nombre', etiqueta: 'Nombre', mitad: true, ayuda: 'Por ejemplo: 2.º de secundaria' }, { clave: 'orden', etiqueta: 'Orden', tipo: 'numero' }]}
        />
        <Gestion<Seccion>
          numero={4} titulo="Secciones" ruta="/secciones" nombre={(s) => s.texto}
          columnas={['Sección', 'Docentes', 'Estudiantes']} celdas={(s) => [<>{s.texto}{segunda(conLugar(s.periodo_nombre, s.institucion))}</>, s.docentes.map((id) => docentes.find((d) => d.id === id)?.nombre).filter(Boolean).join(', ') || 'Sin docente', s.estudiantes]}
          campos={[
            { clave: 'grado', etiqueta: 'Grado', tipo: 'lista', mitad: true, opciones: grados.map((g) => ({ valor: g.id, texto: conLugar(g.nombre, g.institucion) })) },
            { clave: 'periodo', etiqueta: 'Periodo', tipo: 'lista', mitad: true, opciones: periodos.map((p) => ({ valor: p.id, texto: conLugar(p.nombre, p.institucion) })) },
            { clave: 'nombre', etiqueta: 'Nombre', mitad: true, ayuda: 'Por ejemplo: A' },
            { clave: 'docentes', etiqueta: 'Docentes asignados', tipo: 'multiple', opciones: docentes.map((d) => ({ valor: d.id, texto: conLugar(d.nombre, d.institucion) })) },
          ]}
        />
      </div>
    </>
  )
}
