import { ExternalLink, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { Editor, type CampoDef } from '@/comun/Editor'
import { Campo, Encabezado, Panel, Selector, useConfirmar } from '@/comun/bloques'
import { CODIGOS, CodigoDesempeno, COMPETENCIAS, competenciaDe } from '@/comun/competencias'
import { Datos, Vacio } from '@/comun/estados'
import { useUsuario } from '@/comun/sesion'
import { api } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { opcionesDe, type EstadoRevision } from '@/lib/tiposPersonal'
import { Etiqueta, Revision, useFiltros, useOpcionesDesempeno } from './comunes'

export interface LeccionFila { id: number; desempeno: string; titulo: string; es_alternativa: boolean; publicada: boolean; estado_revision: EstadoRevision }
interface Recurso {
  id: number; desempeno: string; tipo: string; titulo: string; descripcion: string; fuente: string; url: string; tiene_archivo: boolean
  creado: string; creado_por_nombre: string | null; estado_revision: EstadoRevision; nota_revision: string
}
const TIPOS = { video_enlace: 'Video por enlace', video_archivo: 'Video alojado', documento: 'Documento PDF', enlace: 'Enlace educativo' }
const esEnlace = (t: unknown) => t === 'video_enlace' || t === 'enlace'

type EnEdicion = Recurso | 'nuevo' | null

function Recursos({ editar, setEditar }: { editar: EnEdicion; setEditar: (r: EnEdicion) => void }) {
  const usuario = useUsuario()
  const consulta = useDatos<Recurso[]>('/recursos')
  const desempenos = useOpcionesDesempeno()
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
    <Panel titulo="Videos y materiales" descripcion="Solo recursos propios o autorizados. Los estudiantes ven los que están aprobados.">
      <Datos consulta={consulta} filas={1}>
        {(filas) => filas.length
          ? (
            <ul>
              {filas.map((r) => (
                <li key={r.id} className="grid gap-3 border-t py-4 last:pb-0">
                  <div className="min-w-0 break-words">
                    <h3 className="font-sans text-[1.05rem] leading-6 font-bold [font-stretch:100%]">{r.titulo}</h3>
                    <p className="mt-1 mb-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[0.95rem] text-muted-foreground"><CodigoDesempeno codigo={r.desempeno} />{TIPOS[r.tipo as keyof typeof TIPOS]}<Revision estado={r.estado_revision} /></p>
                    {r.descripcion && <p className="text-[0.95rem]">{r.descripcion}</p>}
                    <p className="mt-1 text-sm text-muted-foreground">{r.fuente && `Fuente: ${r.fuente} · `}{r.creado_por_nombre}</p>
                    {r.nota_revision && <p className="mt-2 bg-muted p-3 text-[0.95rem]">{r.nota_revision}</p>}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    <Button asChild size="sm" variant="outline"><a href={r.tiene_archivo ? `/api/recursos/${r.id}/archivo` : r.url} target="_blank" rel="noreferrer noopener"><ExternalLink /> Abrir</a></Button>
                    {r.estado_revision !== 'aprobado' && <Button size="sm" variant="outline" onClick={() => aprobar.mutate(r.id)}>Aprobar</Button>}
                    <Button size="sm" variant="ghost" className="px-2" onClick={() => setObservar(r)}>Observar</Button>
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
  const usuario = useUsuario()
  const f = useFiltros()
  const lecciones = useDatos<LeccionFila[]>('/lecciones')
  const [editar, setEditar] = useState<EnEdicion>(null)
  const competencia = f.valores.competencia ?? 'C1'
  return (
    <>
      <Encabezado titulo="Lecciones y materiales" acciones={usuario.institucion !== null && <Button onClick={() => setEditar('nuevo')}>Agregar material</Button>}>
        Revisa cada lección antes de usarla: el contenido inicial todavía no tiene validación docente.
      </Encabezado>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Panel aria-label="Lecciones">
          <Datos consulta={lecciones} filas={2}>
            {(filas) => (
              <>
                <div className="mb-3.5 flex flex-wrap items-end justify-between gap-3">
                  <h2 className="text-xl leading-7 font-extrabold tracking-tight">Lecciones: {filas.filter((l) => l.estado_revision === 'aprobado').length} de {filas.length} aprobadas</h2>
                  <Campo etiqueta="Competencia" className="min-w-52 max-sm:w-full">
                    {(p) => <Selector {...p} value={competencia} onChange={(e) => f.poner({ competencia: e.target.value })}>{CODIGOS.map((c) => <option key={c} value={c}>{c} {COMPETENCIAS[c].nombre}</option>)}<option value="todas">Todas</option></Selector>}
                  </Campo>
                </div>
                <ul>
                  {filas.filter((l) => competencia === 'todas' || competenciaDe(l.desempeno) === competencia).map((l) => (
                    <li key={l.id} className="flex flex-wrap items-center gap-x-5 gap-y-2.5 border-t py-3.5">
                      <div className="min-w-0 flex-[1_1_20rem] max-sm:basis-full"><p className="flex items-center gap-3"><CodigoDesempeno codigo={l.desempeno} />{l.es_alternativa && <span className="text-sm text-muted-foreground">Alternativa</span>}</p><p className="text-[1.05rem] leading-6 font-bold">{l.titulo}</p></div>
                      {!l.publicada && <Etiqueta>No publicada</Etiqueta>}<Revision estado={l.estado_revision} />
                      <Button asChild variant="outline" className="max-sm:ml-auto"><Link to={`/contenidos/${l.id}`} aria-label={`Revisar «${l.titulo}»`}>Revisar</Link></Button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Datos>
        </Panel>
        <Recursos editar={editar} setEditar={setEditar} />
      </div>
    </>
  )
}
