import { Bell, ChevronLeft, ChevronRight, Copy, KeyRound, SlidersHorizontal, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Ventana, type Opcion } from '@/comun/Editor'
import { Campo, Panel, Selector, useConfirmar } from '@/comun/bloques'
import { COMPETENCIAS } from '@/comun/competencias'
import { useUsuario } from '@/comun/sesion'
import { api, consulta } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { GRUPOS, NIVELES, hace } from '@/lib/formato'
import type { Pagina } from '@/lib/tipos'
import { REVISION, opcionesDe, type DesempenoFila, type EstadoRevision, type Grado, type Institucion, type Periodo, type Seccion } from '@/lib/tiposPersonal'
import { cn } from '@/lib/utils'

const TODO = '?tamano=500'
export const useSecciones = () => useDatos<Pagina<Seccion>>(`/secciones${TODO}`).data?.results ?? []
export const useInstituciones = () => useDatos<Pagina<Institucion>>(`/instituciones${TODO}`).data?.results ?? []
export const usePeriodos = () => useDatos<Pagina<Periodo>>(`/periodos${TODO}`).data?.results ?? []
export const useGrados = () => useDatos<Pagina<Grado>>(`/grados${TODO}`).data?.results ?? []
export const useDesempenos = () => useDatos<DesempenoFila[]>('/desempenos').data ?? []
export const useOpcionesDesempeno = (): Opcion[] => useDesempenos().map((d) => ({ valor: d.codigo, texto: `${d.codigo} · ${d.nombre_corto}` }))

/** Los filtros viven en la URL: se pueden compartir y sobreviven a recargar o volver atrás. */
export function useFiltros(base: Record<string, string> = {}) {
  const [params, setParams] = useSearchParams()
  const valores = { ...base, ...Object.fromEntries(params) }
  const poner = (cambio: Record<string, string>) => setParams((p) => {
    const n = new URLSearchParams(p)
    for (const [c, v] of Object.entries(cambio)) if (v) n.set(c, v); else n.delete(c)
    if (!('pagina' in cambio)) n.delete('pagina')
    return n
  }, { replace: true })
  return { valores, poner, query: consulta(valores), limpiar: () => setParams({}, { replace: true }), activos: [...params.keys()].filter((c) => c !== 'pagina').length }
}
type Filtros = ReturnType<typeof useFiltros>

export function FiltroLista({ f, clave, etiqueta, opciones, todos = 'Todos' }: { f: Filtros; clave: string; etiqueta: string; opciones: Opcion[]; todos?: string }) {
  return (
    <Campo etiqueta={etiqueta} className="min-w-36 flex-1">
      {(p) => <Selector {...p} value={f.valores[clave] ?? ''} onChange={(e) => f.poner({ [clave]: e.target.value })}><option value="">{todos}</option>{opciones.map((o) => <option key={o.valor} value={o.valor}>{o.texto}</option>)}</Selector>}
    </Campo>
  )
}

const delColegio = (f: Filtros) => (x: { institucion: number }) => !f.valores.institucion || String(x.institucion) === f.valores.institucion

export function FiltrosPrincipales({ f }: { f: Filtros }) {
  const secciones = useSecciones()
  return (
    <>
      <FiltroLista f={f} clave="seccion" etiqueta="Sección" todos="Todas" opciones={secciones.filter(delColegio(f)).map((s) => ({ valor: s.id, texto: s.texto }))} />
      <FiltroLista f={f} clave="competencia" etiqueta="Competencia" todos="Todas" opciones={Object.entries(COMPETENCIAS).map(([c, x]) => ({ valor: c, texto: `${c} · ${x.nombre}` }))} />
    </>
  )
}

/** Barra de filtros común del panel, los estudiantes y la investigación. `sinPrincipales`: la página ya los puso en su cabecera. */
export function BarraFiltros({ f, estudiantes = [], sinPrincipales }: { f: Filtros; estudiantes?: { id: number; nombre: string }[]; sinPrincipales?: boolean }) {
  const usuario = useUsuario()
  const periodos = usePeriodos()
  const grados = useGrados()
  const instituciones = useInstituciones()
  const desempenos = useDesempenos()
  const avanzados = ['institucion', 'periodo', 'grado', 'estudiante', 'grupo', 'desde', 'hasta']
  const [masElegido, setMas] = useState(() => avanzados.some((c) => f.valores[c]))
  const mas = sinPrincipales || masElegido
  const { competencia } = f.valores
  const propia = delColegio(f)
  return (
    <Panel className="mb-6 grid gap-4 p-4" aria-label="Filtros">
      <div className="flex flex-wrap items-end gap-3">
        {!sinPrincipales && <FiltrosPrincipales f={f} />}
        <FiltroLista f={f} clave="desempeno" etiqueta="Desempeño" opciones={desempenos.filter((d) => !competencia || d.competencia === competencia).map((d) => ({ valor: d.codigo, texto: `${d.codigo} · ${d.nombre_corto}` }))} />
        <FiltroLista f={f} clave="nivel" etiqueta="Estado" opciones={opcionesDe(NIVELES)} />
        <div className="flex gap-2">
          {!sinPrincipales && <Button variant="outline" aria-expanded={mas} onClick={() => setMas(!mas)}><SlidersHorizontal /> {mas ? 'Menos filtros' : 'Más filtros'}</Button>}
          {f.activos > 0 && <Button variant="ghost" onClick={f.limpiar}><X /> Quitar filtros</Button>}
        </div>
      </div>
      {mas && (
        <div className="flex flex-wrap items-end gap-3 border-t pt-4">
          {usuario.institucion === null && <FiltroLista f={f} clave="institucion" etiqueta="Institución" todos="Todas" opciones={instituciones.map((i) => ({ valor: i.id, texto: i.nombre }))} />}
          <FiltroLista f={f} clave="periodo" etiqueta="Periodo" todos="Actual" opciones={periodos.filter(propia).map((p) => ({ valor: p.id, texto: p.nombre }))} />
          <FiltroLista f={f} clave="grado" etiqueta="Grado" opciones={grados.filter(propia).map((g) => ({ valor: g.id, texto: g.nombre }))} />
          {estudiantes.length > 0 && <FiltroLista f={f} clave="estudiante" etiqueta="Estudiante" opciones={estudiantes.map((e) => ({ valor: e.id, texto: e.nombre }))} />}
          <FiltroLista f={f} clave="grupo" etiqueta="Grupo de estudio" opciones={opcionesDe(GRUPOS)} />
          {(['desde', 'hasta'] as const).map((c) => (
            <Campo key={c} etiqueta={c === 'desde' ? 'Desde' : 'Hasta'} className="min-w-36 flex-1">{(p) => <Input {...p} type="date" className="bg-card" value={f.valores[c] ?? ''} onChange={(e) => f.poner({ [c]: e.target.value })} />}</Campo>
          ))}
        </div>
      )}
    </Panel>
  )
}

export function Paginador({ f, total, tamano }: { f: Filtros; total: number; tamano: number }) {
  const pagina = Number(f.valores.pagina ?? 1)
  const paginas = Math.ceil(total / tamano)
  if (paginas <= 1) return null
  return (
    <nav aria-label="Páginas" className="mt-4 flex items-center justify-center gap-3 text-sm">
      <Button variant="outline" size="sm" disabled={pagina <= 1} onClick={() => f.poner({ pagina: String(pagina - 1) })}><ChevronLeft /> Anterior</Button>
      <span>Página {pagina} de {paginas}</span>
      <Button variant="outline" size="sm" disabled={pagina >= paginas} onClick={() => f.poner({ pagina: String(pagina + 1) })}>Siguiente <ChevronRight /></Button>
    </nav>
  )
}

const TONO: Record<string, string> = {
  pendiente: 'bg-aviso-suave text-aviso', observado: 'bg-peligro-suave text-destructive', aprobado: 'bg-exito-suave text-exito',
}
export function Etiqueta({ tono = 'neutro', children }: { tono?: 'exito' | 'aviso' | 'peligro' | 'neutro'; children: ReactNode }) {
  const clase = { exito: TONO.aprobado, aviso: TONO.pendiente, peligro: TONO.observado, neutro: 'bg-muted text-foreground' }[tono]
  return <span className={cn('inline-flex items-center px-2.5 py-0.5 text-xs font-medium whitespace-nowrap', clase)}>{children}</span>
}
export function Prioridad({ valor, texto }: { valor: number; texto: string }) {
  const clase = valor === 1 ? 'bg-cochinilla text-white' : valor === 2 ? TONO.pendiente : 'bg-muted text-foreground'
  return <span className={cn('inline-flex items-center gap-1.5 px-2 py-0.5 text-sm font-bold whitespace-nowrap', clase)}><Bell className="size-3.5" strokeWidth={2.4} aria-hidden />Prioridad {texto.toLowerCase()}</span>
}
export function Revision({ estado }: { estado: EstadoRevision }) {
  return <span className={cn('inline-flex px-2.5 py-0.5 text-xs font-medium whitespace-nowrap', TONO[estado])}>{REVISION[estado]}</span>
}

export interface Clave { usuario: string; nombre: string; clave_temporal: string }

/** La clave temporal se muestra una sola vez: el servidor solo conserva su huella. */
export function MostrarClave({ clave, alCerrar }: { clave: Clave; alCerrar: () => void }) {
  return (
    <Ventana titulo="Clave temporal" descripcion={`Entrégala a ${clave.nombre} en persona. No volverá a mostrarse y se cambia en el primer ingreso.`} alCerrar={alCerrar}>
      <dl className="grid gap-3 rounded-lg bg-muted p-4">
        <div><dt className="text-sm text-muted-foreground">Usuario</dt><dd className="font-medium">{clave.usuario}</dd></div>
        <div><dt className="text-sm text-muted-foreground">Clave temporal</dt><dd className="font-mono text-xl font-semibold select-all">{clave.clave_temporal}</dd></div>
      </dl>
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => void navigator.clipboard.writeText(clave.clave_temporal).then(() => toast.success('Clave copiada'), () => toast.error('Cópiala a mano: el navegador no dio permiso.'))}><Copy /> Copiar</Button>
        <Button onClick={alCerrar}>Listo</Button>
      </div>
    </Ventana>
  )
}

/** Pide confirmación, restablece y muestra la clave. Devuelve la función y los diálogos que debe montar la página. */
export function useRestablecer() {
  const [clave, setClave] = useState<Clave | null>(null)
  const { confirmar, dialogo } = useConfirmar()
  const accion = useAccion((id: number) => api.post<Clave>(`/usuarios/${id}/restablecer-clave`), { refresca: ['/solicitudes-acceso', '/usuarios'], alTerminar: setClave })
  const restablecer = (id: number, nombre: string) => confirmar({
    titulo: 'Restablecer contraseña', texto: `Se creará una clave temporal para ${nombre} y la actual dejará de funcionar.`, aceptar: 'Restablecer', alAceptar: () => accion.mutate(id),
  })
  return { restablecer, dialogos: <>{dialogo}{clave && <MostrarClave clave={clave} alCerrar={() => setClave(null)} />}</> }
}

export function Solicitudes() {
  const { data = [] } = useDatos<{ id: number; usuario: number; nombre: string; username: string; fecha: string }[]>('/solicitudes-acceso')
  const { restablecer, dialogos } = useRestablecer()
  return (
    <>
      {data.length > 0 && (
        <Panel titulo="Pidieron recuperar su acceso" descripcion="Confirma su identidad en persona antes de entregar la clave." className="mb-6">
          <ul className="grid gap-2">
            {data.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center gap-3">
                <span className="min-w-48 flex-1">{s.nombre}<span className="block text-sm text-muted-foreground">{s.username} · {hace(s.fecha)}</span></span>
                <Button size="sm" variant="outline" onClick={() => restablecer(s.usuario, s.nombre)}><KeyRound /> Restablecer</Button>
              </li>
            ))}
          </ul>
        </Panel>
      )}
      {dialogos}
    </>
  )
}

/** Tabla que se desplaza en pantallas pequeñas sin romper la página. */
export function Tabla({ etiqueta, columnas, children }: { etiqueta: string; columnas: ReactNode[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={etiqueta}>
      <table className="w-full text-sm [&_td]:px-2.5 [&_td]:py-2.5 [&_th]:px-2.5 [&_th]:py-2 [&_tbody_tr]:border-t">
        <thead className="text-left text-muted-foreground"><tr>{columnas.map((c, i) => <th key={i} scope="col" className="font-medium whitespace-nowrap">{c}</th>)}</tr></thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}
