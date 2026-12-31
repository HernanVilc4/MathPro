import { Download, Search, ShieldOff } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Editor, Ventana, type CampoDef, type Opcion } from '@/comun/Editor'
import { Campo, Encabezado, Panel, useConfirmar } from '@/comun/bloques'
import { Datos, Vacio } from '@/comun/estados'
import { HojaClaves } from '@/comun/HojaClaves'
import { TablaSimple } from '@/comun/graficos'
import { useUsuario } from '@/comun/sesion'
import { api, consulta as url, descargar } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { GRUPOS, hace, plural } from '@/lib/formato'
import type { Pagina, Rol } from '@/lib/tipos'
import { opcionesDe } from '@/lib/tiposPersonal'
import { Etiqueta, FiltroLista, MostrarClave, Paginador, Solicitudes, Tabla, useFiltros, useInstituciones, useRestablecer, useSecciones, type Clave } from '../docente/comunes'

interface Cuenta {
  id: number; username: string; first_name: string; last_name: string; nombre: string; rol: Rol; institucion: number | null; institucion_nombre: string | null; is_active: boolean; last_login: string | null
  estudiante?: number; seccion?: number | null; seccion_texto?: string | null; grupo?: string; autorizacion_familiar?: boolean
}
interface Importacion { creados: { codigo: string; nombre: string; clave_temporal: string }[]; errores: { fila: number; codigo: string; error: string }[] }
const ROLES = { estudiante: 'Estudiante', docente: 'Docente', administrador: 'Administrador' }
const SITUACIONES = { activa: 'Activa', inactiva: 'Inactiva', sin_autorizacion: 'Sin autorización' }
const TAMANO = 25

function ResultadoImportacion({ r, alCerrar }: { r: Importacion; alCerrar: () => void }) {
  return (
    <Ventana ancha titulo="Resultado de la importación" descripcion="Las claves temporales se muestran una sola vez. Imprime o guarda esta lista antes de cerrar." alCerrar={alCerrar}>
      <p><strong>{plural(r.creados.length, 'cuenta creada', 'cuentas creadas')}</strong>{r.errores.length > 0 && ` y ${plural(r.errores.length, 'fila con error', 'filas con error')}`}.</p>
      {r.creados.length > 0 && <HojaClaves creados={r.creados} />}
      {r.creados.length > 0 && <TablaSimple columnas={['Código', 'Nombre', 'Clave temporal']} filas={r.creados.map((c) => [<span key="u" className="whitespace-nowrap">{c.codigo}</span>, c.nombre, <code key="c" className="whitespace-nowrap select-all">{c.clave_temporal}</code>])} />}
      {r.errores.length > 0 && (
        <ul className="grid max-h-56 gap-2 overflow-y-auto bg-aviso-suave px-4 py-3" tabIndex={0} aria-label="Filas con error">
          {r.errores.map((e, i) => <li key={i}><strong className="text-aviso">Fila {e.fila}{e.codigo && `, código ${e.codigo}`}:</strong> {e.error}</li>)}
        </ul>
      )}
      <DialogFooter>{r.creados.length > 0 && <Button variant="outline" onClick={() => window.print()}>Imprimir</Button>}<Button onClick={alCerrar}>Listo</Button></DialogFooter>
    </Ventana>
  )
}

export default function Usuarios() {
  const yo = useUsuario()
  const f = useFiltros()
  const consulta = useDatos<Pagina<Cuenta>>(`/usuarios${url({ ...f.valores, tamano: TAMANO })}`, { conservar: true })
  const instituciones = useInstituciones()
  const secciones = useSecciones()
  const [texto, setTexto] = useState(f.valores.buscar ?? '')
  const [editar, setEditar] = useState<Cuenta | 'nuevo' | null>(null)
  const [importar, setImportar] = useState(false)
  const [importacion, setImportacion] = useState<Importacion | null>(null)
  const [clave, setClave] = useState<Clave | null>(null)
  const { restablecer, dialogos } = useRestablecer()
  const { confirmar, dialogo } = useConfirmar()
  const anonimizar = useAccion((id: number) => api.post(`/usuarios/${id}/anonimizar`), { exito: 'Datos personales retirados', refresca: ['/usuarios', '/panel'] })
  const bajar = useAccion((ruta: string) => descargar(ruta))
  const nuevo = editar === 'nuevo'
  const cuenta = nuevo || !editar ? null : editar
  const opcionesSeccion = (institucion?: unknown): Opcion[] => secciones.filter((s) => !institucion || s.institucion === Number(institucion)).map((s) => ({ valor: s.id, texto: `${s.texto} · ${s.periodo_nombre}` }))
  const rolDe = (v: Record<string, unknown>) => (cuenta ? cuenta.rol : v.rol)
  const campos: CampoDef[] = [
    ...(nuevo ? [{ clave: 'rol', etiqueta: 'Rol', tipo: 'lista' as const, mitad: true, opciones: opcionesDe(ROLES) }] : []),
    { clave: 'username', etiqueta: 'Usuario o código', mitad: nuevo, ayuda: 'Usa el código de la institución, no el DNI.' },
    { clave: 'first_name', etiqueta: 'Nombres', mitad: true },
    { clave: 'last_name', etiqueta: 'Apellidos', mitad: true },
    { clave: 'institucion', etiqueta: 'Institución', tipo: 'lista', opciones: instituciones.map((i) => ({ valor: i.id, texto: i.nombre })), opcional: true, ayuda: 'Solo la administración general queda sin institución.' },
    { clave: 'seccion', etiqueta: 'Sección', tipo: 'lista', mitad: true, opciones: (v) => opcionesSeccion(v.institucion), opcional: true, si: (v) => rolDe(v) === 'estudiante' },
    { clave: 'grupo', etiqueta: 'Grupo de estudio', tipo: 'lista', mitad: true, opciones: opcionesDe(GRUPOS), si: (v) => rolDe(v) === 'estudiante' },
    { clave: 'autorizacion_familiar', etiqueta: 'Tiene autorización familiar firmada', tipo: 'casilla', si: (v) => rolDe(v) === 'estudiante' },
    { clave: 'is_active', etiqueta: 'Cuenta activa', tipo: 'casilla' },
  ]
  return (
    <>
      <Encabezado
        titulo="Usuarios"
        acciones={(
          <>
            <Button variant="outline" onClick={() => bajar.mutate('/usuarios/plantilla')}><Download /> Plantilla</Button>
            <Button variant="outline" onClick={() => setImportar(true)}>Importar</Button>
            <Button variant="outline" onClick={() => bajar.mutate(`/usuarios/exportar${f.query}`)}><Download /> Exportar</Button>
            <Button onClick={() => setEditar('nuevo')}>Crear usuario</Button>
          </>
        )}
      >
        Crea cuentas, importa una sección completa o restablece una clave.
      </Encabezado>
      <Solicitudes />
      <Panel>
        <div className="mb-5 flex flex-wrap items-end gap-3">
          <FiltroLista f={f} clave="rol" etiqueta="Rol" opciones={opcionesDe(ROLES)} />
          {yo.institucion === null && <FiltroLista f={f} clave="institucion" etiqueta="Institución" todos="Todas" opciones={instituciones.map((i) => ({ valor: i.id, texto: i.nombre }))} />}
          <FiltroLista f={f} clave="seccion" etiqueta="Sección" todos="Todas" opciones={opcionesSeccion(f.valores.institucion)} />
          <FiltroLista f={f} clave="situacion" etiqueta="Situación" todos="Todas" opciones={opcionesDe(SITUACIONES)} />
          <form className="flex min-w-56 flex-[3] items-end gap-2" onSubmit={(e) => { e.preventDefault(); f.poner({ buscar: texto.trim() }) }}>
            <Campo etiqueta="Buscar" className="flex-1">{(p) => <Input {...p} type="search" placeholder="Nombre o código" value={texto} onChange={(e) => setTexto(e.target.value)} />}</Campo>
            <Button type="submit" variant="outline" size="icon" aria-label="Buscar"><Search /></Button>
          </form>
        </div>
        <Datos consulta={consulta}>
          {({ results, count }) => results.length
            ? (
              <>
                <Tabla etiqueta="Usuarios" columnas={['Nombre', 'Rol', 'Sección', 'Último ingreso', 'Situación', '']}>
                  {results.map((u) => (
                    <tr key={u.id}>
                      <th scope="row" className="min-w-52 text-left font-bold">{u.estudiante ? <Link to={`/estudiantes/${u.estudiante}`} className="underline underline-offset-4 hover:decoration-2">{u.nombre}</Link> : u.nombre}<span className="block text-sm font-normal text-muted-foreground">{u.username}{yo.institucion === null && u.institucion_nombre && ` · ${u.institucion_nombre}`}</span></th>
                      <td>{ROLES[u.rol]}</td>
                      <td>{u.seccion_texto ?? '—'}</td>
                      <td className="whitespace-nowrap">{hace(u.last_login)}</td>
                      <td><span className="flex flex-wrap gap-1 max-sm:inline-flex">{u.is_active ? <Etiqueta tono="exito">Activa</Etiqueta> : <Etiqueta>Inactiva</Etiqueta>}{u.rol === 'estudiante' && !u.autorizacion_familiar && <Etiqueta tono="aviso">Sin autorización</Etiqueta>}</span></td>
                      <td>
                        <span className="flex gap-2">
                          <Button size="sm" variant="outline" aria-label={`Editar a ${u.nombre}`} onClick={() => setEditar(u)}>Editar</Button>
                          <Button size="sm" variant="outline" aria-label={`Nueva clave. Restablecer la clave de ${u.nombre}`} onClick={() => restablecer(u.id, u.nombre)}>Nueva clave</Button>
                          {u.rol === 'estudiante' && (
                            <Button
                              size="icon" variant="ghost" aria-label={`Anonimizar a ${u.nombre}`} title="Retirar datos personales"
                              onClick={() => confirmar({ titulo: 'Retirar datos personales', texto: `Se borrarán el nombre, el usuario, el WhatsApp del apoderado, las observaciones y los mensajes de ${u.nombre}. Sus resultados quedarán con un código anónimo. No se puede deshacer.`, aceptar: 'Retirar datos', peligro: true, alAceptar: () => anonimizar.mutate(u.id) })}
                            >
                              <ShieldOff />
                            </Button>
                          )}
                        </span>
                      </td>
                    </tr>
                  ))}
                </Tabla>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 [&>nav]:mt-0">
                  <p role="status">{results.length} de {plural(count, 'cuenta')}</p>
                  <Paginador f={f} total={count} tamano={TAMANO} />
                </div>
              </>
            )
            : <Vacio titulo="No hay usuarios con estos filtros" />}
        </Datos>
      </Panel>
      {editar && (
        <Editor<Cuenta & { clave_temporal?: string }>
          titulo={nuevo ? 'Crear usuario' : `Editar a ${cuenta!.nombre}`} descripcion={nuevo ? 'Recibirás una clave temporal para entregarla en persona.' : undefined}
          ruta="/usuarios" id={cuenta?.id} inicial={cuenta ?? { rol: 'estudiante', institucion: yo.institucion ?? (instituciones.length === 1 ? instituciones[0].id : null), grupo: 'sin_asignar', is_active: true }} campos={campos} refresca={['/usuarios', '/secciones', '/panel']}
          exito={nuevo ? 'Usuario creado' : undefined} alCerrar={() => setEditar(null)} alGuardar={(r) => { if (r.clave_temporal) setClave({ usuario: r.username, nombre: r.nombre, clave_temporal: r.clave_temporal }) }}
        />
      )}
      {importar && (
        <Editor<Importacion>
          titulo="Importar estudiantes" descripcion="Usa la plantilla de Excel: código, nombres y apellidos. No pide DNI ni correo." ruta="/usuarios/importar" refresca={['/usuarios', '/secciones', '/panel']} exito="Archivo procesado" boton="Importar"
          campos={[{ clave: 'seccion', etiqueta: 'Sección', tipo: 'lista', opciones: opcionesSeccion() }, { clave: 'archivo', etiqueta: 'Archivo .xlsx', tipo: 'archivo', acepta: '.xlsx', ayuda: <Button type="button" variant="link" className="px-0" onClick={() => bajar.mutate('/usuarios/plantilla')}><Download /> Descargar plantilla</Button> }]}
          alGuardar={setImportacion} alCerrar={() => setImportar(false)}
        />
      )}
      {importacion && <ResultadoImportacion r={importacion} alCerrar={() => setImportacion(null)} />}
      {clave && <MostrarClave clave={clave} alCerrar={() => setClave(null)} />}
      {dialogos}{dialogo}
    </>
  )
}
