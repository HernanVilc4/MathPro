import { CheckCheck, ExternalLink, FilePlus2, MessageSquareWarning, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { Editor, type CampoDef } from '@/comun/Editor'
import { Encabezado, Panel, useConfirmar } from '@/comun/bloques'
import { CODIGOS, CodigoDesempeno, COMPETENCIAS, competenciaDe } from '@/comun/competencias'
import { Datos, Vacio } from '@/comun/estados'
import { useUsuario } from '@/comun/sesion'
import { api } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { opcionesDe, type EstadoRevision } from '@/lib/tiposPersonal'
import { Etiqueta, Revision, useOpcionesDesempeno } from './comunes'

export interface LeccionFila { id: number; desempeno: string; titulo: string; es_alternativa: boolean; publicada: boolean; estado_revision: EstadoRevision }
interface Recurso {
  id: number; desempeno: string; tipo: string; titulo: string; descripcion: string; fuente: string; url: string; tiene_archivo: boolean
  creado: string; creado_por_nombre: string | null; estado_revision: EstadoRevision; nota_revision: string
}
const TIPOS = { video_enlace: 'Video por enlace', video_archivo: 'Video alojado', documento: 'Documento PDF', enlace: 'Enlace educativo' }
const esEnlace = (t: unknown) => t === 'video_enlace' || t === 'enlace'

function Recursos() {
  const usuario = useUsuario()
  const consulta = useDatos<Recurso[]>('/recursos')
  const desempenos = useOpcionesDesempeno()
  const [editar, setEditar] = useState<Recurso | 'nuevo' | null>(null)
  const [observar, setObservar] = useState<Recurso | null>(null)
  const { confirmar, dialogo } = useConfirmar()
  const refresca = ['/recursos']
  const borrar = useAccion((id: number) => api.borrar(`/recursos/${id}`), { exito: 'Material eliminado', refresca })
  const aprobar = useAccion((id: number) => api.post(`/recursos/${id}/revisar`, { estado: 'aprobado' }), { exito: 'Material aprobado: los estudiantes ya pueden verlo', refresca })
  const nuevo = editar === 'nuevo'
  const campos: CampoDef[] = [
    { clave: 'desempeno', etiqueta: 'Desempeño', tipo: 'lista', opciones: desempenos },
    ...(nuevo ? [{ clave: 'tipo', etiqueta: 'Tipo de material', tipo: 'lista' as const, opciones: opcionesDe(TIPOS) }] : []),
    { clave: 'titulo', etiqueta: 'Título' },
    { clave: 'descripcion', etiqueta: 'Descripción', tipo: 'area', opcional: true },
    { clave: 'fuente', etiqueta: 'Fuente o autor', opcional: true },
    { clave: 'url', etiqueta: 'Enlace', tipo: 'url', ayuda: 'Debe empezar con https://. Comprueba que el video existe y que puedes usarlo.', si: (v) => esEnlace(nuevo ? v.tipo : editar && editar.tipo) },
    ...(nuevo ? [{ clave: 'archivo', etiqueta: 'Archivo', tipo: 'archivo' as const, acepta: '.pdf,.mp4,.webm', ayuda: 'PDF, MP4 o WebM.', si: (v: Record<string, unknown>) => Boolean(v.tipo) && !esEnlace(v.tipo) }] : []),
  ]
  return (
    <Panel
      titulo="Videos y materiales" descripcion="Agrega solo recursos propios o autorizados. Los estudiantes ven los que están aprobados."
      accion={usuario.institucion !== null && <Button onClick={() => setEditar('nuevo')}><FilePlus2 /> Agregar material</Button>}
    >
      <Datos consulta={consulta} filas={1}>
        {(filas) => filas.length
          ? (
            <ul className="grid gap-3 md:grid-cols-2">
              {filas.map((r) => (
                <li key={r.id} className="grid content-between gap-3 rounded-lg border p-4">
                  <div>
                    <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"><CodigoDesempeno codigo={r.desempeno} />{TIPOS[r.tipo as keyof typeof TIPOS]}<Revision estado={r.estado_revision} /></p>
                    <h3 className="mt-2 font-medium">{r.titulo}</h3>
                    {r.descripcion && <p className="text-sm text-muted-foreground">{r.descripcion}</p>}
                    <p className="mt-1 text-xs text-muted-foreground">{r.fuente && `Fuente: ${r.fuente} · `}{r.creado_por_nombre}</p>
                    {r.nota_revision && <p className="mt-2 rounded-lg bg-muted p-2 text-sm">{r.nota_revision}</p>}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Button asChild size="sm" variant="outline"><a href={r.tiene_archivo ? `/api/recursos/${r.id}/archivo` : r.url} target="_blank" rel="noreferrer noopener"><ExternalLink /> Abrir</a></Button>
                    {r.estado_revision !== 'aprobado' && <Button size="sm" variant="outline" onClick={() => aprobar.mutate(r.id)}><CheckCheck /> Aprobar</Button>}
                    <Button size="sm" variant="ghost" onClick={() => setObservar(r)}><MessageSquareWarning /> Observar</Button>
                    <Button size="icon-sm" variant="ghost" aria-label={`Editar ${r.titulo}`} onClick={() => setEditar(r)}><Pencil /></Button>
                    <Button size="icon-sm" variant="ghost" aria-label={`Eliminar ${r.titulo}`} onClick={() => confirmar({ titulo: 'Eliminar material', texto: `«${r.titulo}» dejará de estar disponible en la lección.`, aceptar: 'Eliminar', peligro: true, alAceptar: () => borrar.mutate(r.id) })}><Trash2 /></Button>
                  </div>
                </li>
              ))}
            </ul>
          )
          : <Vacio titulo="Aún no hay materiales">{usuario.institucion === null ? 'Los agrega el personal de cada institución.' : 'Agrega un video autorizado, un PDF o un enlace para cada desempeño.'}</Vacio>}
      </Datos>
      {editar && (
        <Editor
          titulo={nuevo ? 'Agregar material' : 'Editar material'} ruta="/recursos" id={nuevo ? undefined : (editar as Recurso).id} inicial={nuevo ? {} : (editar as Recurso)} campos={campos}
          refresca={refresca} exito="Material guardado" alCerrar={() => setEditar(null)}
        />
      )}
      {observar && <Editor titulo="Observar material" descripcion="Mientras esté observado, los estudiantes no lo verán." ruta={`/recursos/${observar.id}/revisar`} fijo={{ estado: 'observado' }} campos={[{ clave: 'nota', etiqueta: 'Observación', tipo: 'area' }]} refresca={refresca} alCerrar={() => setObservar(null)} />}
      {dialogo}
    </Panel>
  )
}

export default function Contenidos() {
  const lecciones = useDatos<LeccionFila[]>('/lecciones')
  return (
    <>
      <Encabezado titulo="Lecciones y materiales">Revisa cada lección antes de usarla en clase: el contenido inicial todavía no tiene validación docente.</Encabezado>
      <Panel titulo="Lecciones" className="mb-6">
        <Datos consulta={lecciones} filas={2}>
          {(filas) => (
            <div className="grid gap-6 lg:grid-cols-2">
              {CODIGOS.map((c) => (
                <section key={c} aria-label={COMPETENCIAS[c].nombre}>
                  <h3 className="mb-2 font-medium">{COMPETENCIAS[c].completo}</h3>
                  <ul className="grid divide-y">
                    {filas.filter((l) => competenciaDe(l.desempeno) === c).map((l) => (
                      <li key={l.id} className="flex flex-wrap items-center gap-2 py-2 text-sm">
                        <CodigoDesempeno codigo={l.desempeno} /><Link to={`/contenidos/${l.id}`} className="min-w-40 flex-1 font-medium hover:underline">{l.titulo}{l.es_alternativa && <span className="font-normal text-muted-foreground"> (alternativa)</span>}</Link>
                        {!l.publicada && <Etiqueta>No publicada</Etiqueta>}<Revision estado={l.estado_revision} />
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </Datos>
      </Panel>
      <Recursos />
    </>
  )
}
