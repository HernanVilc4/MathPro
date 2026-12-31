import { useState } from 'react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Editor, Ventana, type CampoDef, type Opcion } from '@/comun/Editor'
import { Barra, Campo, Encabezado, Panel, Selector, useConfirmar } from '@/comun/bloques'
import { CodigoDesempeno } from '@/comun/competencias'
import { Datos, Girando, Vacio } from '@/comun/estados'
import { useUsuario } from '@/comun/sesion'
import { api } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { DIFICULTADES, fecha, plural } from '@/lib/formato'
import type { Pagina } from '@/lib/tipos'
import { TIPOS_ACTIVIDAD, opcionesDe, type Asignacion } from '@/lib/tiposPersonal'
import { Etiqueta, Paginador, useFiltros, useOpcionesDesempeno, useSecciones } from './comunes'

const DETALLE: CampoDef[] = [
  { clave: 'dificultad', etiqueta: 'Nivel', tipo: 'lista', opciones: opcionesDe(DIFICULTADES) },
  { clave: 'vence', etiqueta: 'Fecha límite', tipo: 'fechahora' },
  { clave: 'instrucciones', etiqueta: 'Instrucciones', tipo: 'area', opcional: true },
]

interface Destino { estudiante?: { id: number; nombre: string }; inicial?: { tipo: keyof typeof TIPOS_ACTIVIDAD; desempeno?: string | null; seccion?: number } }

/** Sin `estudiante` se asigna a una sección. `alCerrar` solo existe dentro de una ventana. */
function Formulario({ estudiante, inicial, alCerrar }: Destino & { alCerrar?: () => void }) {
  const secciones = useSecciones()
  const desempenos = useOpcionesDesempeno()
  const vacio = { seccion: String(inicial?.seccion ?? ''), tipo: inicial?.tipo ?? 'practica', desempeno: inicial?.desempeno ?? '', dificultad: '1', vence: '', instrucciones: '' }
  const [v, setV] = useState(vacio)
  const asignar = useAccion(
    () => api.post('/asignaciones', {
      ...(estudiante ? { estudiantes: [estudiante.id] } : { seccion: v.seccion }),
      tipo: v.tipo, desempeno: v.desempeno, instrucciones: v.instrucciones, vence: new Date(v.vence).toISOString(),
      ...(v.tipo !== 'leccion' && { dificultad: v.dificultad }),
    }),
    { exito: 'Actividad asignada', refresca: ['/asignaciones', '/panel'], silenciarValidacion: true, alTerminar: () => { setV(vacio); alCerrar?.() } },
  )
  const errores = asignar.error?.campos ?? {}
  const sueltos = Object.entries(errores).filter(([c]) => !(c in vacio)).map(([, m]) => m)
  const seccion = secciones.find((s) => String(s.id) === v.seccion)
  const lista = (clave: keyof typeof vacio, etiqueta: string, opciones: Opcion[]) => (
    <Campo etiqueta={etiqueta} error={errores[clave]}>
      {(p) => <Selector {...p} required value={v[clave]} onChange={(e) => setV({ ...v, [clave]: e.target.value })}><option value="">Elige…</option>{opciones.map((o) => <option key={o.valor} value={o.valor}>{o.texto}</option>)}</Selector>}
    </Campo>
  )
  const enviar = (clase?: string) => <Button type="submit" className={clase} disabled={asignar.isPending}>{asignar.isPending && <Girando />} {seccion ? `Asignar a ${plural(seccion.estudiantes, 'estudiante')}` : 'Asignar'}</Button>
  return (
    <form onSubmit={(e) => { e.preventDefault(); asignar.mutate() }} className="grid gap-3.5">
      {!estudiante && lista('seccion', 'Para', secciones.map((s) => ({ valor: s.id, texto: `Toda la sección ${s.texto}` })))}
      {lista('tipo', 'Actividad', opcionesDe(TIPOS_ACTIVIDAD))}
      {lista('desempeno', 'Desempeño', desempenos)}
      {v.tipo !== 'leccion' && lista('dificultad', 'Nivel', opcionesDe(DIFICULTADES))}
      <Campo etiqueta="Fecha límite" error={errores.vence}>{(p) => <Input {...p} type="datetime-local" required value={v.vence} onChange={(e) => setV({ ...v, vence: e.target.value })} />}</Campo>
      <Campo etiqueta="Instrucciones (opcional)" error={errores.instrucciones}>{(p) => <Textarea {...p} rows={3} value={v.instrucciones} onChange={(e) => setV({ ...v, instrucciones: e.target.value })} />}</Campo>
      {sueltos.length > 0 && <p role="alert" className="bg-peligro-suave p-3 text-sm text-destructive">{sueltos.join(' ')}</p>}
      {alCerrar
        ? <DialogFooter><Button type="button" variant="outline" onClick={alCerrar}>Cancelar</Button>{enviar()}</DialogFooter>
        : enviar('h-13 text-base')}
    </form>
  )
}

export function NuevaActividad({ estudiante, inicial, alCerrar }: Destino & { estudiante: { id: number; nombre: string }; alCerrar: () => void }) {
  return <Ventana titulo="Asignar actividad" descripcion={`Para ${estudiante.nombre}.`} alCerrar={alCerrar}><Formulario estudiante={estudiante} inicial={inicial} alCerrar={alCerrar} /></Ventana>
}

export function TareaDeClase({ seccion, desempeno, alCerrar }: { seccion: number; desempeno: string; alCerrar: () => void }) {
  return <Ventana titulo="Dejar tarea" descripcion="Para toda la sección, también para quien faltó." alCerrar={alCerrar}><Formulario inicial={{ tipo: 'practica', desempeno, seccion }} alCerrar={alCerrar} /></Ventana>
}

function Fila({ a, conDocente, editar, borrar }: { a: Asignacion; conDocente: boolean; editar: () => void; borrar: () => void }) {
  const vencio = new Date(a.vence) < new Date()
  return (
    <li className="border-t-[1.5px] py-4.5 last:pb-0">
      <div className="flex flex-wrap items-start justify-between gap-x-5 gap-y-3">
        <div className="min-w-0 flex-[1_1_16rem]">
          <p className="flex flex-wrap items-center gap-2.5"><CodigoDesempeno codigo={a.desempeno} /><Etiqueta tono={vencio ? 'aviso' : 'exito'}>{vencio ? 'Venció' : 'Abierta'}</Etiqueta></p>
          <h3 className="mt-1.5 text-lg leading-6 font-bold tracking-normal [font-stretch:100%]">{a.tipo_texto}: {a.desempeno_nombre}</h3>
          <p className="text-[0.95rem] text-muted-foreground">{plural(a.destinatarios.length, 'estudiante')}, {vencio ? 'venció el' : 'hasta el'} {fecha(a.vence, 'hora')}{conDocente && ` · ${a.docente}`}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="px-3.5" onClick={editar}>Editar</Button>
          <Button variant="outline" className="px-3.5" onClick={borrar}>Eliminar</Button>
        </div>
      </div>
      {a.instrucciones && <p className="mt-2 text-[0.95rem] break-words">{a.instrucciones}</p>}
      <div className="mt-3 flex items-center gap-3.5 font-semibold"><Barra valor={(100 * a.completadas) / a.destinatarios.length} etiqueta="Completadas" className="flex-1" />{a.completadas} de {a.destinatarios.length}</div>
      <details className="mt-1 text-[0.95rem]">
        <summary className="w-fit cursor-pointer py-2.5 font-semibold">Ver estudiantes</summary>
        <ul>
          {a.destinatarios.map((e) => <li key={e.estudiante} className="flex items-center justify-between gap-3 border-t"><Link to={`/estudiantes/${e.estudiante}`} className="py-2.5 underline">{e.nombre}</Link><span className="text-right text-muted-foreground">{e.completada ? `Completó el ${fecha(e.completada)}` : 'Pendiente'}</span></li>)}
        </ul>
      </details>
    </li>
  )
}

export default function Actividades() {
  const docente = useUsuario().rol === 'docente'
  const f = useFiltros({ tamano: '20' })
  const consulta = useDatos<Pagina<Asignacion>>(`/asignaciones${f.query}`, { conservar: true })
  const [editar, setEditar] = useState<Asignacion | null>(null)
  const { confirmar, dialogo } = useConfirmar()
  const borrar = useAccion((id: number) => api.borrar(`/asignaciones/${id}`), { exito: 'Actividad eliminada', refresca: ['/asignaciones'] })
  const pedirBorrar = (id: number) => confirmar({
    titulo: 'Eliminar actividad', texto: 'Dejará de aparecer a los estudiantes. Sus prácticas ya resueltas se conservan.', aceptar: 'Eliminar', peligro: true, alAceptar: () => borrar.mutate(id),
  })
  return (
    <>
      <Encabezado titulo="Actividades" acciones={<><Button asChild className="xl:hidden"><a href="#asignar">Asignar actividad</a></Button><Button variant="outline" asChild><Link to="/actividades/grupos">Formar grupos de apoyo</Link></Button></>}>
        {docente ? 'Lo que asignaste y cuántos lo completaron.' : 'Lo que asignaron los docentes y cuántos lo completaron.'}
      </Encabezado>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Panel titulo="Asignadas">
          <Datos consulta={consulta}>
            {({ results, count }) => results.length
              ? (
                <>
                  <ul>{results.map((a) => <Fila key={a.id} a={a} conDocente={!docente} editar={() => setEditar(a)} borrar={() => pedirBorrar(a.id)} />)}</ul>
                  <Paginador f={f} total={count} tamano={20} />
                </>
              )
              : <Vacio titulo="Todavía no hay actividades">Asigna una lección o práctica a una sección, o a un estudiante desde su ficha.</Vacio>}
          </Datos>
        </Panel>
        <Panel titulo="Asignar actividad" id="asignar" className="scroll-mt-20"><Formulario /></Panel>
      </div>
      {editar && <Editor titulo="Editar actividad" ruta="/asignaciones" id={editar.id} inicial={editar} refresca={['/asignaciones']} campos={editar.tipo === 'leccion' ? DETALLE.slice(1) : DETALLE} alCerrar={() => setEditar(null)} />}
      {dialogo}
    </>
  )
}
