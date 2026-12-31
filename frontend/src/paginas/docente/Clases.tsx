import { ArrowRight, Download } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Campo, Encabezado, Panel, Selector } from '@/comun/bloques'
import { CodigoDesempeno } from '@/comun/competencias'
import { Datos, Girando, Vacio } from '@/comun/estados'
import { api, descargar } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { DIFICULTADES, fecha, nota, plural } from '@/lib/formato'
import { opcionesDe, type ClaseFila } from '@/lib/tiposPersonal'
import { Etiqueta, useOpcionesDesempeno, useSecciones } from './comunes'
import { mezclar, revisar } from './equipos'

interface Preparacion {
  abierta: number | null; tema: string | null; tema_estudiantes: number; equipos_anteriores: number[][]
  estudiantes: { id: number; nombre: string; dominio: number | null; diagnostico: boolean }[]
}
const MODOS = { individual: 'Cada estudiante con su celular', equipos: 'Por equipos, con un celular por equipo' }
const deEquipos = (equipos: number[][]) => Object.fromEntries(equipos.flatMap((e, i) => e.map((id) => [id, i + 1])))

function Preparar({ seccion, d }: { seccion: string; d: Preparacion }) {
  const navegar = useNavigate()
  const desempenos = useOpcionesDesempeno()
  const [v, setV] = useState({ desempeno: d.tema ?? '', modo: 'individual', dificultad: '1', cantidad: '5' })
  const [ausentes, setAusentes] = useState<number[]>([])
  const [equipoDe, setEquipoDe] = useState<Record<number, number>>({})
  const porEquipos = v.modo === 'equipos'
  const presentes = d.estudiantes.filter((e) => !ausentes.includes(e.id))
  const { equipos, falta } = revisar(presentes.map((e) => e.id), equipoDe)
  const iniciar = useAccion(() => api.post<ClaseFila>('/clases', { seccion, ...v, ausentes, equipos: porEquipos ? equipos.map((e) => e.integrantes) : [] }), {
    refresca: ['/clases'], alTerminar: (c) => navegar(`/clases/${c.id}`),
  })
  const sinDiagnostico = presentes.filter((e) => !e.diagnostico).length
  const lista = (clave: keyof typeof v, etiqueta: string, opciones: { valor: string | number; texto: string }[], ayuda?: string) => (
    <Campo etiqueta={etiqueta} ayuda={ayuda}>
      {(p) => <Selector {...p} required value={v[clave]} onChange={(e) => setV({ ...v, [clave]: e.target.value })}>{!v[clave] && <option value="">Elige…</option>}{opciones.map((o) => <option key={o.valor} value={o.valor}>{o.texto}</option>)}</Selector>}
    </Campo>
  )
  if (!d.estudiantes.length) return <Vacio titulo="Esta sección no tiene estudiantes">Regístralos primero en «Estudiantes».</Vacio>
  return (
    <form className="mt-5 grid gap-6" onSubmit={(e) => { e.preventDefault(); iniciar.mutate() }}>
      <div className="grid gap-4 sm:grid-cols-2">
        {lista('desempeno', 'Tema de hoy', desempenos, d.tema ? `Sugerido: es el que sigue para ${plural(d.tema_estudiantes, 'estudiante')}. Puedes elegir otro.` : undefined)}
        {lista('modo', 'Cómo trabajarán', opcionesDe(MODOS), porEquipos ? 'La nota es para todo el equipo. No cambia el dominio de nadie.' : 'Cuenta para el dominio de cada estudiante.')}
        {lista('dificultad', 'Nivel', opcionesDe(DIFICULTADES))}
        {lista('cantidad', 'Ejercicios', [3, 4, 5, 6, 7, 8, 9, 10].map((n) => ({ valor: n, texto: String(n) })), 'Cinco suelen alcanzar para media hora.')}
      </div>
      {porEquipos && (
        <section className="grid gap-3">
          <h3 className="text-lg font-bold">Equipos</h3>
          <p>Empieza con una opción y luego cambia a quien quieras en la lista.</p>
          <div className="flex flex-wrap gap-2.5">
            <Button type="button" variant="outline" onClick={() => setEquipoDe(deEquipos(mezclar(presentes)))}>MathPro los mezcla</Button>
            <Button type="button" variant="outline" onClick={() => setEquipoDe({})}>Los elijo yo</Button>
            {d.equipos_anteriores.length > 0 && <Button type="button" variant="outline" onClick={() => setEquipoDe(deEquipos(d.equipos_anteriores))}>Repetir los de la última clase</Button>}
          </div>
          {equipos.length > 0 && (
            <ul className="grid gap-2.5 sm:grid-cols-2">
              {equipos.map((e) => <li key={e.numero} className="bg-muted p-3.5"><strong className="block">Equipo {e.numero}</strong>{e.integrantes.map((id) => d.estudiantes.find((x) => x.id === id)!.nombre).join('; ')}</li>)}
            </ul>
          )}
        </section>
      )}
      <fieldset>
        <legend className="text-lg font-bold">Asistencia: {presentes.length} de {d.estudiantes.length}</legend>
        <p className="mb-2">Desmarca a quien faltó: quedará sin nota, no con cero.</p>
        <ul>
          {d.estudiantes.map((e) => {
            const presente = !ausentes.includes(e.id)
            return (
              <li key={e.id} className="flex flex-wrap items-center gap-x-4 border-t py-1.5">
                <label className="flex min-h-11 min-w-0 flex-[1_1_14rem] cursor-pointer items-center gap-3">
                  <Checkbox checked={presente} onCheckedChange={(si) => setAusentes(si ? ausentes.filter((x) => x !== e.id) : [...ausentes, e.id])} />
                  <span className="min-w-0 break-words">{e.nombre}{!e.diagnostico && <span className="block text-sm text-muted-foreground">Aún no rinde el diagnóstico</span>}</span>
                </label>
                <span className="w-24 text-sm tabular-nums">{e.dominio === null ? 'Sin datos' : `${nota(e.dominio)} de 20`}</span>
                {porEquipos && (
                  <Selector className="w-36" aria-label={`Equipo de ${e.nombre}`} disabled={!presente} value={presente ? equipoDe[e.id] ?? '' : ''} onChange={(ev) => setEquipoDe({ ...equipoDe, [e.id]: Number(ev.target.value) })}>
                    <option value="">Sin equipo</option>
                    {Array.from({ length: Math.ceil(d.estudiantes.length / 2) }, (_, i) => <option key={i} value={i + 1}>Equipo {i + 1}</option>)}
                  </Selector>
                )}
              </li>
            )
          })}
        </ul>
      </fieldset>
      {sinDiagnostico > 0 && <p className="bg-aviso-suave p-3.5 font-semibold text-aviso">{plural(sinDiagnostico, 'estudiante')} sin diagnóstico: {porEquipos ? 'puede participar desde el celular de su equipo.' : 'no podrá practicar hasta rendirlo.'}</p>}
      <div className="grid gap-2">
        {porEquipos && falta && <p role="status" className="font-semibold text-aviso">{falta}</p>}
        <Button type="submit" size="lg" className="h-13 text-base" disabled={iniciar.isPending || !presentes.length || (porEquipos && Boolean(falta))}>{iniciar.isPending && <Girando />} Empezar clase</Button>
      </div>
    </form>
  )
}

export default function Clases() {
  const secciones = useSecciones()
  const [elegida, setSeccion] = useState('')
  const seccion = elegida || (secciones.length === 1 ? String(secciones[0].id) : '')
  const recientes = useDatos<ClaseFila[]>(`/clases${seccion && `?seccion=${seccion}`}`, { efimera: true })
  const preparar = useDatos<Preparacion>(seccion ? `/clases/preparar?seccion=${seccion}` : null, { efimera: true })
  const bajar = useAccion(() => descargar(`/clases/notas?seccion=${seccion}`))
  return (
    <>
      <Encabezado titulo="Clase en vivo">Tu salón resuelve a la vez y tú ves quién necesita ayuda.</Encabezado>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Panel titulo="Preparar una clase">
          <Campo etiqueta="Sección">
            {(p) => <Selector {...p} value={seccion} onChange={(e) => setSeccion(e.target.value)}><option value="">Elige…</option>{secciones.map((s) => <option key={s.id} value={s.id}>{s.texto}</option>)}</Selector>}
          </Campo>
          {seccion && (
            <Datos consulta={preparar}>
              {(d) => d.abierta
                ? <div className="mt-5 grid justify-items-start gap-3 bg-muted p-4.5"><p className="font-semibold">Esta sección ya tiene una clase en vivo.</p><Button asChild><Link to={`/clases/${d.abierta}`}>Volver a la clase <ArrowRight /></Link></Button></div>
                : <Preparar key={seccion} seccion={seccion} d={d} />}
            </Datos>
          )}
        </Panel>
        <Panel titulo="Clases recientes" accion={seccion ? <Button variant="outline" disabled={bajar.isPending} onClick={() => bajar.mutate()}>{bajar.isPending ? <Girando /> : <Download />} Notas en Excel</Button> : undefined} descripcion={seccion ? undefined : 'Elige una sección para descargar sus notas.'}>
          <Datos consulta={recientes}>
            {(filas) => filas.length
              ? (
                <ul>
                  {filas.map((c) => (
                    <li key={c.id} className="border-t py-3">
                      <p className="flex flex-wrap items-center gap-2.5"><CodigoDesempeno codigo={c.desempeno} /><Link to={`/clases/${c.id}`} className="font-bold underline">{c.desempeno_nombre}</Link>{!c.fin && <Etiqueta tono="exito">En vivo</Etiqueta>}</p>
                      <p className="text-[0.95rem] text-muted-foreground">{fecha(c.inicio, 'hora')}, {c.seccion_texto}, {c.modo_texto.toLowerCase()}</p>
                    </li>
                  ))}
                </ul>
              )
              : <Vacio titulo="Todavía no hay clases" />}
          </Datos>
        </Panel>
      </div>
    </>
  )
}
