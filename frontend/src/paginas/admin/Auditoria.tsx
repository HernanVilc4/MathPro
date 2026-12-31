import { Download, Search } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Campo, Encabezado, Panel } from '@/comun/bloques'
import { Datos, Vacio } from '@/comun/estados'
import { consulta as url, descargar } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { fecha, plural } from '@/lib/formato'
import type { Pagina } from '@/lib/tipos'
import { opcionesDe } from '@/lib/tiposPersonal'
import { FiltroFechas, FiltroLista, Paginador, Tabla, useFiltros } from '../docente/comunes'

interface Registro { id: number; usuario: string | null; accion: string; objeto: string; detalle: Record<string, unknown>; ip: string | null; fecha: string }
const AREAS = {
  acceso: 'Acceso', usuario: 'Usuarios', pregunta: 'Preguntas', leccion: 'Lecciones', recurso: 'Materiales', evaluacion: 'Evaluaciones', aplicacion: 'Programación de evaluaciones', asignacion: 'Actividades', alerta: 'Alertas',
  observacion: 'Observaciones', ruta: 'Rutas', recomendacion: 'Recomendaciones', reporte: 'Reportes', parametro: 'Parámetros', seccion: 'Secciones', institucion: 'Instituciones', periodo: 'Periodos', grado: 'Grados', desempeno: 'Desempeños', auditoria: 'Auditoría', asistente: 'Asistente con IA',
}
const VERBOS: Record<string, string> = {
  ingreso: 'Ingresó', salida: 'Cerró sesión', fallido: 'Ingreso fallido', cambio_clave: 'Cambió su clave', crear: 'Creó', modificar: 'Modificó', eliminar: 'Eliminó', revisar: 'Revisó', revisar_lote: 'Revisó un lote',
  version: 'Creó una versión', recalcular: 'Recalculó', restablecer_clave: 'Restableció una clave', anonimizar: 'Retiró datos personales', importar: 'Importó', exportar: 'Exportó',
  investigacion: 'Descargó el de investigación', grupal: 'Descargó el grupal', individual: 'Descargó el individual', evaluacion: 'Descargó el de una evaluación', semanal: 'Descargó el semanal',
  generar: 'Generó preguntas', resumen: 'Pidió el resumen de un estudiante', salon: 'Pidió el resumen del salón', mensaje: 'Pidió un mensaje para el apoderado', clase: 'Pidió una clase de refuerzo',
}
const TAMANO = 50

const legible = (v: unknown): string => Array.isArray(v) ? v.map(legible).join(', ')
  : v && typeof v === 'object' ? Object.entries(v).map(([c, x]) => `${c}: ${legible(x)}`).join(' · ')
    : String(v ?? '—')

export default function Auditoria() {
  const f = useFiltros()
  const consulta = useDatos<Pagina<Registro>>(`/auditoria${url({ ...f.valores, tamano: TAMANO })}`, { conservar: true })
  const [texto, setTexto] = useState(f.valores.buscar ?? '')
  const bajar = useAccion(() => descargar(`/auditoria/exportar${f.query}`))
  return (
    <>
      <Encabezado titulo="Auditoría" acciones={<Button variant="outline" disabled={bajar.isPending} onClick={() => bajar.mutate()}><Download /> Exportar</Button>}>Quién hizo qué y cuándo. Estos registros no se pueden editar.</Encabezado>
      <Panel>
        <div className="mb-5 flex flex-wrap items-end gap-3">
          <FiltroLista f={f} clave="accion" etiqueta="Área" todos="Todas" opciones={opcionesDe(AREAS)} />
          <FiltroFechas f={f} />
          <form className="flex min-w-56 flex-[3] items-end gap-2" onSubmit={(e) => { e.preventDefault(); f.poner({ buscar: texto.trim() }) }}>
            <Campo etiqueta="Buscar en el objeto" className="flex-1">{(p) => <Input {...p} type="search" value={texto} onChange={(e) => setTexto(e.target.value)} />}</Campo>
            <Button type="submit" variant="outline" size="icon" aria-label="Buscar"><Search /></Button>
          </form>
        </div>
        <Datos consulta={consulta}>
          {({ results, count }) => results.length
            ? (
              <>
                <Tabla etiqueta="Registros de auditoría" columnas={['Fecha', 'Usuario', 'Acción', 'Objeto', 'Detalle', 'IP']}>
                  {results.map((r) => {
                    const [area, verbo] = r.accion.split('.')
                    return (
                      <tr key={r.id}>
                        <th scope="row" className="text-left font-bold whitespace-nowrap">{fecha(r.fecha, 'hora')}</th>
                        <td>{r.usuario ?? 'Anónimo'}</td>
                        <td>{VERBOS[verbo] ?? r.accion}<span className="block text-sm text-muted-foreground">{Object.entries(AREAS).find(([c]) => area.startsWith(c))?.[1] ?? area}</span></td>
                        <td className="sm:max-w-72 break-words">{r.objeto || '—'}</td>
                        <td className="sm:max-w-80 break-words">{legible(r.detalle ?? {}) || '—'}</td>
                        <td>{r.ip ?? '—'}</td>
                      </tr>
                    )
                  })}
                </Tabla>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 [&>nav]:mt-0">
                  <p role="status">{results.length} de {plural(count, 'registro')}</p>
                  <Paginador f={f} total={count} tamano={TAMANO} />
                </div>
              </>
            )
            : <Vacio titulo="No hay registros con estos filtros" />}
        </Datos>
      </Panel>
    </>
  )
}
