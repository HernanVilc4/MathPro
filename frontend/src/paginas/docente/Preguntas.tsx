import { Camera, Check, CheckCheck, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Texto } from '@/comun/Texto'
import { Campo, Encabezado, Panel } from '@/comun/bloques'
import { Editor } from '@/comun/Editor'
import { CodigoDesempeno } from '@/comun/competencias'
import { Datos, Vacio } from '@/comun/estados'
import { useUsuario } from '@/comun/sesion'
import { api, consulta as url } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { DIFICULTADES, num, plural } from '@/lib/formato'
import type { Pagina } from '@/lib/tipos'
import { BANCOS, ORIGENES, REVISION, TIPOS_PREGUNTA, opcionesDe, type EstadoRevision, type Pregunta } from '@/lib/tiposPersonal'
import { Visual } from '@/visuales/Visual'
import { Etiqueta, FiltroLista, Paginador, Revision, useFiltros, useOpcionesDesempeno } from './comunes'
import { PreguntaResuelta } from './PreguntaResuelta'

const TAMANO = 20

function Generar({ desempeno = '', alCerrar, alCrear }: { desempeno?: string; alCerrar: () => void; alCrear: (desempeno: string) => void }) {
  const { tutor_ia } = useUsuario()
  const desempenos = useOpcionesDesempeno()
  return (
    <Editor<{ creadas: number; pedidas: number; desempeno: string }>
      titulo="Generar preguntas"
      descripcion="Son para tus evaluaciones y quedan pendientes: revísalas y aprueba las que te sirvan."
      ruta="/preguntas/generar" boton="Generar" refresca={['/preguntas']}
      inicial={{ desempeno, dificultad: 1, modo: 'plantillas', cantidad: 5 }}
      campos={[
        { clave: 'desempeno', etiqueta: 'Desempeño', tipo: 'lista', opciones: desempenos },
        { clave: 'dificultad', etiqueta: 'Dificultad', tipo: 'lista', mitad: true, opciones: opcionesDe(DIFICULTADES) },
        { clave: 'cantidad', etiqueta: 'Cantidad', tipo: 'numero', ayuda: tutor_ia ? 'Hasta 20 con plantillas y 5 con IA.' : 'Hasta 20 por vez.' },
        {
          clave: 'modo', etiqueta: 'Cómo crearlas', tipo: 'lista',
          opciones: [{ valor: 'plantillas', texto: 'Plantillas de MathPro' }, ...(tutor_ia ? [{ valor: 'ia', texto: 'Inteligencia artificial' }] : [])],
          ayuda: tutor_ia ? 'La IA varía más las situaciones, tiene costo y puede tardar hasta dos minutos. Cada pregunta se resuelve dos veces y se descarta si no coincide.' : 'La opción con IA aparece cuando se configura su clave en el servidor.',
        },
      ]}
      exito={(r) => r.creadas < r.pedidas ? `Se crearon ${r.creadas} de ${r.pedidas} preguntas; las demás se repetían o no pasaron la comprobación` : plural(r.creadas, 'pregunta creada', 'preguntas creadas')}
      alGuardar={(r) => alCrear(r.desempeno)}
      alCerrar={alCerrar}
    />
  )
}

export default function Preguntas() {
  const f = useFiltros()
  const consulta = useDatos<Pagina<Pregunta>>(`/preguntas${url({ ...f.valores, tamano: TAMANO })}`, { conservar: true })
  const { data: resumen = {} } = useDatos<Record<string, Partial<Record<EstadoRevision, number>>>>('/preguntas/resumen')
  const desempenos = useOpcionesDesempeno()
  const [elegidas, setElegidas] = useState<number[]>([])
  const [generando, setGenerando] = useState(false)
  const [foto, setFoto] = useState(false)
  const { tutor_ia } = useUsuario()
  const [texto, setTexto] = useState(f.valores.buscar ?? '')
  const aprobar = useAccion((ids: number[]) => api.post<{ aprobadas: number }>('/preguntas/revisar-lote', { ids }), {
    exito: (r) => `${plural(r.aprobadas, 'pregunta aprobada', 'preguntas aprobadas')}`, refresca: ['/preguntas', '/evaluaciones'], alTerminar: (_, ids) => setElegidas((e) => e.filter((id) => !ids.includes(id))),
  })
  const suma = (e: EstadoRevision) => Object.values(resumen).reduce((t, b) => t + (b[e] ?? 0), 0)
  const verNuevas = (desempeno = '') => { setTexto(''); f.poner({ desempeno, estado: 'pendiente', banco: 'evaluacion', origen: 'generada', tipo: '', dificultad: '', buscar: '' }) }
  return (
    <>
      <Encabezado titulo="Banco de preguntas" acciones={<>{tutor_ia && <Button variant="outline" onClick={() => setFoto(true)}><Camera /> Desde una foto</Button>}<Button variant="outline" onClick={() => setGenerando(true)}><Sparkles /> Generar preguntas</Button><Button asChild><Link to="/preguntas/nueva">Crear pregunta</Link></Button></>}>
        Revisa cada pregunta antes de usarla en clase. Las iniciales salen de plantillas con comprobación automática: no son instrumentos validados hasta que un docente las apruebe.
      </Encabezado>
      {generando && (
        <Generar
          desempeno={f.valores.desempeno} alCerrar={() => setGenerando(false)}
          alCrear={verNuevas}
        />
      )}
      {foto && (
        <Editor<{ creadas: number; leidas: number }>
          titulo="Preguntas desde una foto" descripcion="Toma una foto a tu libro o examen y la IA copia hasta 5 preguntas al banco. Quedan pendientes: compáralas con el original antes de aprobarlas. Puede tardar hasta dos minutos."
          ruta="/preguntas/desde-foto" boton="Copiar preguntas" refresca={['/preguntas']} alCerrar={() => setFoto(false)} alGuardar={() => verNuevas()}
          campos={[{ clave: 'foto', etiqueta: 'Foto', tipo: 'archivo', acepta: 'image/jpeg,image/png,image/webp', ayuda: 'De cerca, con buena luz y sin nombres ni caras de estudiantes. No se guarda.' }]}
          exito={(r) => r.creadas < r.leidas ? `Se copiaron ${r.creadas} de ${r.leidas} preguntas; en las demás no se pudo comprobar la respuesta` : plural(r.creadas, 'pregunta copiada', 'preguntas copiadas')}
        />
      )}
      <Panel className="mb-5 flex flex-wrap items-end gap-3" aria-label="Filtros">
        <Campo etiqueta="Buscar" className="basis-full">
          {(p) => <Input {...p} type="search" placeholder="Tema, código o palabras del enunciado" value={texto} onChange={(e) => { setTexto(e.target.value); f.poner({ buscar: e.target.value.trim() }) }} />}
        </Campo>
        <FiltroLista f={f} clave="desempeno" etiqueta="Desempeño" opciones={desempenos} />
        <FiltroLista f={f} clave="tipo" etiqueta="Tipo" opciones={opcionesDe(TIPOS_PREGUNTA)} />
        <FiltroLista f={f} clave="dificultad" etiqueta="Dificultad" todos="Todas" opciones={opcionesDe(DIFICULTADES)} />
        <FiltroLista f={f} clave="estado" etiqueta="Estado" opciones={(Object.keys(REVISION) as EstadoRevision[]).map((e) => ({ valor: e, texto: `${REVISION[e]} (${num(suma(e), 0)})` }))} />
        <FiltroLista f={f} clave="banco" etiqueta="Banco" opciones={opcionesDe(BANCOS)} />
        <FiltroLista f={f} clave="origen" etiqueta="Origen" opciones={opcionesDe(ORIGENES)} />
      </Panel>
      <Panel aria-label="Preguntas">
        <Datos consulta={consulta}>
          {({ results, count }) => {
            const pendientes = results.filter((p) => p.estado_revision !== 'aprobado').map((p) => p.id)
            const todas = pendientes.length > 0 && pendientes.every((id) => elegidas.includes(id))
            return results.length
              ? (
                <>
                  <div className="flex min-h-11 flex-wrap items-center gap-x-5 gap-y-2 pb-3 text-[0.95rem]">
                    {pendientes.length > 0 && <label className="flex min-h-11 items-center gap-3"><Checkbox checked={todas} onCheckedChange={(v) => setElegidas(v === true ? pendientes : [])} /> Elegir las de esta página</label>}
                    <span className="text-muted-foreground" role="status">{plural(count, 'pregunta')}</span>
                    {elegidas.length > 0 && <Button className="sm:ml-auto" disabled={aprobar.isPending} onClick={() => aprobar.mutate(elegidas)}><CheckCheck /> Aprobar {elegidas.length} que ya leí</Button>}
                  </div>
                  <ul>
                    {results.map((p) => (
                      <li key={p.id} className="flex items-start gap-3 border-t py-4 sm:gap-4">
                        <Checkbox className="mt-0.5" disabled={p.estado_revision === 'aprobado'} checked={elegidas.includes(p.id)} aria-label={`Elegir la pregunta ${p.id}`} onCheckedChange={(v) => setElegidas(v === true ? [...elegidas, p.id] : elegidas.filter((x) => x !== p.id))} />
                        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-6 gap-y-3">
                          <div className="min-w-0 flex-[1_1_27rem] max-sm:basis-full">
                            <p className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[0.95rem]">
                              <CodigoDesempeno codigo={p.desempeno} />{DIFICULTADES[p.dificultad]}<Revision estado={p.estado_revision} />{!p.activa && <Etiqueta>Inactiva</Etiqueta>}
                              <span className="text-sm text-muted-foreground">{BANCOS[p.banco]} · {TIPOS_PREGUNTA[p.tipo]}</span>
                            </p>
                            <Texto className="mt-1.5 text-[1.05rem] leading-6 font-semibold">{p.contenido.enunciado}</Texto>
                          </div>
                          <div className="flex gap-2">
                            <Button asChild variant="outline"><Link to={`/preguntas/${p.id}`} aria-label={`Abrir la pregunta ${p.id}`}>Abrir</Link></Button>
                            {p.estado_revision !== 'aprobado' && <Button aria-label={`Aprobar la pregunta ${p.id}`} disabled={aprobar.isPending} onClick={() => aprobar.mutate([p.id])}><Check /> Aprobar</Button>}
                          </div>
                          {p.nota_revision && p.estado_revision === 'observado' && <p className="w-full bg-peligro-suave p-3 text-[0.95rem]">Observación: {p.nota_revision}</p>}
                          <details className="-my-2 w-full">
                            <summary className="w-fit cursor-pointer py-2.5 text-[0.95rem] underline underline-offset-4">{p.contenido.visual ? 'Ver figura, alternativas y solución' : 'Ver alternativas y solución'}</summary>
                            <div className="mt-2 mb-3 grid gap-4">{p.contenido.visual && <Visual datos={p.contenido.visual} />}<PreguntaResuelta c={p.contenido} /></div>
                          </details>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <Paginador f={f} total={count} tamano={TAMANO} />
                </>
              )
              : <Vacio titulo="No hay preguntas con estos filtros">{f.activos > 0 && <Button variant="outline" className="mt-2" onClick={() => { f.limpiar(); setTexto('') }}>Quitar filtros</Button>}</Vacio>
          }}
        </Datos>
      </Panel>
    </>
  )
}
