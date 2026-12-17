import { CheckCheck, Plus, Search } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Texto } from '@/comun/Texto'
import { Campo, Encabezado, Panel } from '@/comun/bloques'
import { CodigoDesempeno } from '@/comun/competencias'
import { Datos, Vacio } from '@/comun/estados'
import { api, consulta as url } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { DIFICULTADES, plural } from '@/lib/formato'
import type { Pagina } from '@/lib/tipos'
import { BANCOS, ORIGENES, REVISION, TIPOS_PREGUNTA, opcionesDe, type EstadoRevision, type Pregunta } from '@/lib/tiposPersonal'
import { Visual } from '@/visuales/Visual'
import { Etiqueta, FiltroLista, Paginador, Revision, useFiltros, useOpcionesDesempeno } from './comunes'
import { PreguntaResuelta } from './PreguntaResuelta'

const TAMANO = 20

export default function Preguntas() {
  const f = useFiltros()
  const consulta = useDatos<Pagina<Pregunta>>(`/preguntas${url({ ...f.valores, tamano: TAMANO })}`, { conservar: true })
  const { data: resumen = {} } = useDatos<Record<string, Partial<Record<EstadoRevision, number>>>>('/preguntas/resumen')
  const desempenos = useOpcionesDesempeno()
  const [elegidas, setElegidas] = useState<number[]>([])
  const [texto, setTexto] = useState(f.valores.buscar ?? '')
  const aprobar = useAccion((ids: number[]) => api.post<{ aprobadas: number }>('/preguntas/revisar-lote', { ids }), {
    exito: (r) => `${plural(r.aprobadas, 'pregunta aprobada', 'preguntas aprobadas')}`, refresca: ['/preguntas', '/evaluaciones'], alTerminar: () => setElegidas([]),
  })
  const suma = (e: EstadoRevision) => Object.values(resumen).reduce((t, b) => t + (b[e] ?? 0), 0)
  return (
    <>
      <Encabezado titulo="Banco de preguntas" acciones={<Button asChild><Link to="/preguntas/nueva"><Plus /> Crear pregunta</Link></Button>}>
        Las preguntas iniciales se generaron con plantillas y comprobación matemática automática. No son instrumentos validados hasta que un docente las apruebe.
      </Encabezado>
      <ul className="mb-4 flex flex-wrap gap-2">
        {(Object.keys(REVISION) as EstadoRevision[]).map((e) => (
          <li key={e}><button type="button" aria-pressed={f.valores.estado === e} onClick={() => f.poner({ estado: f.valores.estado === e ? '' : e })} className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2 text-sm outline-none hover:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:border-primary aria-pressed:bg-accent">{REVISION[e]}<span className="font-heading font-medium tabular-nums">{suma(e)}</span></button></li>
        ))}
      </ul>
      <Panel className="mb-6 flex flex-wrap items-end gap-3 p-4">
        <FiltroLista f={f} clave="banco" etiqueta="Banco" opciones={opcionesDe(BANCOS)} />
        <FiltroLista f={f} clave="desempeno" etiqueta="Desempeño" opciones={desempenos} />
        <FiltroLista f={f} clave="tipo" etiqueta="Tipo" opciones={opcionesDe(TIPOS_PREGUNTA)} />
        <FiltroLista f={f} clave="dificultad" etiqueta="Dificultad" todos="Todas" opciones={opcionesDe(DIFICULTADES)} />
        <FiltroLista f={f} clave="origen" etiqueta="Origen" opciones={opcionesDe(ORIGENES)} />
        <form className="flex min-w-56 flex-1 items-end gap-2" onSubmit={(e) => { e.preventDefault(); f.poner({ buscar: texto.trim() }) }}>
          <Campo etiqueta="Buscar en el enunciado" className="flex-1">{(p) => <Input {...p} type="search" value={texto} onChange={(e) => setTexto(e.target.value)} />}</Campo>
          <Button type="submit" variant="outline" size="icon" aria-label="Buscar"><Search /></Button>
        </form>
      </Panel>
      <Datos consulta={consulta}>
        {({ results, count }) => {
          const pendientes = results.filter((p) => p.estado_revision !== 'aprobado').map((p) => p.id)
          const todas = pendientes.length > 0 && pendientes.every((id) => elegidas.includes(id))
          return results.length
            ? (
              <>
                <div className="mb-3 flex flex-wrap items-center gap-4 text-sm">
                  <span className="text-muted-foreground" role="status">{plural(count, 'pregunta')}</span>
                  {pendientes.length > 0 && <label className="flex items-center gap-2"><Checkbox checked={todas} onCheckedChange={(v) => setElegidas(v === true ? pendientes : [])} /> Elegir las de esta página</label>}
                  {elegidas.length > 0 && <Button size="sm" disabled={aprobar.isPending} onClick={() => aprobar.mutate(elegidas)}><CheckCheck /> Aprobar {elegidas.length} que ya leí</Button>}
                </div>
                <ul className="grid gap-3">
                  {results.map((p) => (
                    <li key={p.id} className="flex items-start gap-3 rounded-xl border bg-card p-4">
                      <Checkbox className="mt-1" disabled={p.estado_revision === 'aprobado'} checked={elegidas.includes(p.id)} aria-label={`Elegir la pregunta ${p.id}`} onCheckedChange={(v) => setElegidas(v === true ? [...elegidas, p.id] : elegidas.filter((x) => x !== p.id))} />
                      <div className="min-w-0 flex-1">
                        <p className="mb-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                          <CodigoDesempeno codigo={p.desempeno} />{BANCOS[p.banco]} · {TIPOS_PREGUNTA[p.tipo]} · {DIFICULTADES[p.dificultad]}<Revision estado={p.estado_revision} />{!p.activa && <Etiqueta>Inactiva</Etiqueta>}
                          <Link to={`/preguntas/${p.id}`} className="ml-auto font-medium text-primary hover:underline">Revisar y editar</Link>
                        </p>
                        <Texto>{p.contenido.enunciado}</Texto>
                        {p.nota_revision && p.estado_revision === 'observado' && <p className="mt-2 rounded-lg bg-peligro-suave p-2.5 text-sm">Observación: {p.nota_revision}</p>}
                        <details className="mt-2 text-sm">
                          <summary className="cursor-pointer rounded text-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/50">{p.contenido.visual ? 'Ver figura, alternativas y solución' : 'Ver alternativas y solución'}</summary>
                          <div className="mt-3 grid gap-4">{p.contenido.visual && <Visual datos={p.contenido.visual} />}<PreguntaResuelta c={p.contenido} /></div>
                        </details>
                      </div>
                    </li>
                  ))}
                </ul>
                <Paginador f={f} total={count} tamano={TAMANO} />
              </>
            )
            : <Vacio titulo="No hay preguntas con estos filtros" />
        }}
      </Datos>
    </>
  )
}
