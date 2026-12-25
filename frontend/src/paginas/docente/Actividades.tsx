import { ClipboardPlus, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { Editor, type CampoDef } from '@/comun/Editor'
import { Barra, Encabezado, Panel, useConfirmar } from '@/comun/bloques'
import { CodigoDesempeno } from '@/comun/competencias'
import { Datos, Vacio } from '@/comun/estados'
import { useUsuario } from '@/comun/sesion'
import { api } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { DIFICULTADES, fecha } from '@/lib/formato'
import type { Pagina } from '@/lib/tipos'
import { opcionesDe } from '@/lib/tiposPersonal'
import { Etiqueta, Paginador, useFiltros, useOpcionesDesempeno, useSecciones } from './comunes'

interface Asignacion {
  id: number; desempeno: string; desempeno_nombre: string; tipo: string; tipo_texto: string; dificultad: number | null; instrucciones: string; vence: string; creada: string; docente: string
  destinatarios: { estudiante: number; nombre: string; completada: string | null }[]; completadas: number
}
const TIPOS = { leccion: 'Lección', practica: 'Práctica', recuperacion: 'Recuperación' }
const DETALLE: CampoDef[] = [
  {
    clave: 'dificultad', etiqueta: 'Nivel', tipo: 'lista', opciones: opcionesDe(DIFICULTADES), opcional: true,
    ayuda: 'Si lo dejas en blanco, se ajusta al avance de cada estudiante.', si: (v) => v.tipo !== 'leccion',
  },
  { clave: 'instrucciones', etiqueta: 'Instrucciones', tipo: 'area', opcional: true },
  { clave: 'vence', etiqueta: 'Fecha límite', tipo: 'fechahora' },
]

export function NuevaActividad({ estudiante, inicial = { tipo: 'practica' }, alCerrar }: { estudiante?: { id: number; nombre: string }; inicial?: { tipo: keyof typeof TIPOS; desempeno?: string | null }; alCerrar: () => void }) {
  const secciones = useSecciones()
  const desempenos = useOpcionesDesempeno()
  return (
    <Editor
      titulo="Asignar actividad" descripcion={estudiante ? `Para ${estudiante.nombre}.` : 'La recibirán todos los estudiantes activos de la sección.'}
      ruta="/asignaciones" fijo={estudiante ? { estudiantes: [estudiante.id] } : undefined} inicial={inicial}
      refresca={['/asignaciones', '/panel']} exito="Actividad asignada" boton="Asignar" alCerrar={alCerrar}
      campos={[
        ...(estudiante ? [] : [{ clave: 'seccion', etiqueta: 'Sección', tipo: 'lista' as const, opciones: secciones.map((s) => ({ valor: s.id, texto: s.texto })) }]),
        { clave: 'tipo', etiqueta: 'Actividad', tipo: 'lista', opciones: opcionesDe(TIPOS) },
        { clave: 'desempeno', etiqueta: 'Desempeño', tipo: 'lista', opciones: desempenos },
        ...DETALLE,
      ]}
    />
  )
}

function Tarjeta({ a, conDocente, editar, borrar }: { a: Asignacion; conDocente: boolean; editar: () => void; borrar: () => void }) {
  return (
    <Panel className="h-full">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="flex flex-wrap items-center gap-2 font-medium"><CodigoDesempeno codigo={a.desempeno} />{a.tipo_texto}: {a.desempeno_nombre}</h2>
          <p className="mt-1 text-sm text-muted-foreground">Vence el {fecha(a.vence, 'hora')} {new Date(a.vence) < new Date() && <Etiqueta>Vencida</Etiqueta>}{conDocente && ` · ${a.docente}`}</p>
        </div>
        <Button size="icon" variant="ghost" aria-label="Editar" onClick={editar}><Pencil /></Button>
        <Button size="icon" variant="ghost" aria-label="Eliminar" onClick={borrar}><Trash2 /></Button>
      </div>
      {a.instrucciones && <p className="mt-3 text-sm">{a.instrucciones}</p>}
      <div className="mt-4 flex items-center gap-3 text-sm"><Barra valor={(100 * a.completadas) / a.destinatarios.length} etiqueta="Completadas" className="flex-1" />{a.completadas} de {a.destinatarios.length}</div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer">Ver estudiantes</summary>
        <ul className="mt-2 grid gap-1.5">
          {a.destinatarios.map((e) => <li key={e.estudiante} className="flex justify-between gap-3"><Link to={`/estudiantes/${e.estudiante}`} className="hover:underline">{e.nombre}</Link><span className="text-muted-foreground">{e.completada ? `Completó el ${fecha(e.completada)}` : 'Pendiente'}</span></li>)}
        </ul>
      </details>
    </Panel>
  )
}

export default function Actividades() {
  const docente = useUsuario().rol === 'docente'
  const f = useFiltros({ tamano: '20' })
  const consulta = useDatos<Pagina<Asignacion>>(`/asignaciones${f.query}`, { conservar: true })
  const [crear, setCrear] = useState(false)
  const [editar, setEditar] = useState<Asignacion | null>(null)
  const { confirmar, dialogo } = useConfirmar()
  const borrar = useAccion((id: number) => api.borrar(`/asignaciones/${id}`), { exito: 'Actividad eliminada', refresca: ['/asignaciones'] })
  const pedirBorrar = (id: number) => confirmar({
    titulo: 'Eliminar actividad', texto: 'Dejará de aparecer a los estudiantes. Sus prácticas ya resueltas se conservan.', aceptar: 'Eliminar', peligro: true, alAceptar: () => borrar.mutate(id),
  })
  return (
    <>
      <Encabezado titulo="Actividades" acciones={<Button onClick={() => setCrear(true)}><ClipboardPlus /> Asignar actividad</Button>}>
        {docente ? 'Lecciones, prácticas y recuperaciones que asignaste.' : 'Lecciones, prácticas y recuperaciones asignadas.'}
      </Encabezado>
      <Datos consulta={consulta}>
        {({ results, count }) => results.length
          ? (
            <>
              <ul className="grid gap-4 lg:grid-cols-2">{results.map((a) => <li key={a.id}><Tarjeta a={a} conDocente={!docente} editar={() => setEditar(a)} borrar={() => pedirBorrar(a.id)} /></li>)}</ul>
              <Paginador f={f} total={count} tamano={20} />
            </>
          )
          : <Vacio titulo="Todavía no hay actividades">Asigna una lección o práctica a una sección, o a un estudiante desde su ficha.</Vacio>}
      </Datos>
      {crear && <NuevaActividad alCerrar={() => setCrear(false)} />}
      {editar && <Editor titulo="Editar actividad" ruta="/asignaciones" id={editar.id} inicial={editar} refresca={['/asignaciones']} campos={editar.tipo === 'leccion' ? DETALLE.slice(1) : DETALLE} alCerrar={() => setEditar(null)} />}
      {dialogo}
    </>
  )
}
