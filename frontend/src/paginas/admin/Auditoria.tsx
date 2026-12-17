import { Search } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Campo, Encabezado, Panel } from '@/comun/bloques'
import { Datos, Vacio } from '@/comun/estados'
import { consulta as url } from '@/lib/api'
import { useDatos } from '@/lib/datos'
import { fecha } from '@/lib/formato'
import type { Pagina } from '@/lib/tipos'
import { opcionesDe } from '@/lib/tiposPersonal'
import { FiltroLista, Paginador, Tabla, useFiltros } from '../docente/comunes'

interface Registro { id: number; usuario: string | null; accion: string; objeto: string; detalle: Record<string, unknown>; ip: string | null; fecha: string }
const AREAS = {
  acceso: 'Acceso', usuario: 'Usuarios', pregunta: 'Preguntas', leccion: 'Lecciones', recurso: 'Materiales', evaluacion: 'Evaluaciones', aplicacion: 'Programación de evaluaciones', asignacion: 'Actividades', alerta: 'Alertas',
  observacion: 'Observaciones', ruta: 'Rutas', recomendacion: 'Recomendaciones', reporte: 'Reportes', parametro: 'Parámetros', seccion: 'Secciones', institucion: 'Instituciones', periodo: 'Periodos', grado: 'Grados',
}
const TAMANO = 50

export default function Auditoria() {
  const f = useFiltros()
  const consulta = useDatos<Pagina<Registro>>(`/auditoria${url({ ...f.valores, tamano: TAMANO })}`, { conservar: true })
  const [texto, setTexto] = useState(f.valores.buscar ?? '')
  return (
    <>
      <Encabezado titulo="Auditoría">Quién hizo qué y cuándo. Estos registros no se pueden editar desde el sistema.</Encabezado>
      <Panel className="mb-6 flex flex-wrap items-end gap-3 p-4">
        <FiltroLista f={f} clave="accion" etiqueta="Área" todos="Todas" opciones={opcionesDe(AREAS)} />
        <form className="flex min-w-56 flex-1 items-end gap-2" onSubmit={(e) => { e.preventDefault(); f.poner({ buscar: texto.trim() }) }}>
          <Campo etiqueta="Buscar en el objeto" className="flex-1">{(p) => <Input {...p} type="search" value={texto} onChange={(e) => setTexto(e.target.value)} />}</Campo>
          <Button type="submit" variant="outline" size="icon" aria-label="Buscar"><Search /></Button>
        </form>
      </Panel>
      <Datos consulta={consulta}>
        {({ results, count }) => results.length
          ? (
            <Panel>
              <Tabla etiqueta="Registros de auditoría" columnas={['Fecha', 'Usuario', 'Acción', 'Objeto', 'Detalle', 'IP']}>
                {results.map((r) => (
                  <tr key={r.id}>
                    <td className="whitespace-nowrap">{fecha(r.fecha, 'hora')}</td>
                    <td>{r.usuario ?? 'Anónimo'}</td>
                    <td><code>{r.accion}</code></td>
                    <td className="max-w-72 break-words">{r.objeto || '—'}</td>
                    <td className="max-w-80 text-xs break-words text-muted-foreground">{Object.entries(r.detalle ?? {}).map(([c, v]) => `${c}: ${Array.isArray(v) ? v.join(', ') : typeof v === 'object' ? JSON.stringify(v) : String(v)}`).join(' · ') || '—'}</td>
                    <td>{r.ip ?? '—'}</td>
                  </tr>
                ))}
              </Tabla>
              <Paginador f={f} total={count} tamano={TAMANO} />
            </Panel>
          )
          : <Vacio titulo="No hay registros con estos filtros" />}
      </Datos>
    </>
  )
}
