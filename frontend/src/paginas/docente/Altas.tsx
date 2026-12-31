import { Download, FileUp, UserPlus } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { DialogFooter } from '@/components/ui/dialog'
import { Editor, Ventana } from '@/comun/Editor'
import { HojaClaves } from '@/comun/HojaClaves'
import { TablaSimple } from '@/comun/graficos'
import { descargar } from '@/lib/api'
import { useAccion } from '@/lib/datos'
import { plural } from '@/lib/formato'
import { MostrarClave, useSecciones, type Clave } from './comunes'

interface Importacion { creados: { codigo: string; nombre: string; clave_temporal: string }[]; errores: { fila: number; codigo: string; error: string }[] }
const REFRESCA = ['/usuarios', '/secciones', '/panel']
const useOpciones = () => useSecciones().map((s) => ({ valor: s.id, texto: `${s.texto} · ${s.periodo_nombre}` }))

function ResultadoImportacion({ r, alCerrar }: { r: Importacion; alCerrar: () => void }) {
  return (
    <Ventana ancha titulo="Resultado de la importación" descripcion="Las claves temporales se muestran una sola vez. Imprime o guarda esta lista antes de cerrar." alCerrar={alCerrar}>
      <p><strong>{plural(r.creados.length, 'cuenta creada', 'cuentas creadas')}</strong>{r.errores.length > 0 && ` y ${plural(r.errores.length, 'fila con error', 'filas con error')}`}.</p>
      {r.creados.length > 0 && <HojaClaves creados={r.creados} />}
      {r.creados.length > 0 && <TablaSimple columnas={['Código', 'Nombre', 'Clave temporal']} filas={r.creados.map((c) => [<span key="u" className="whitespace-nowrap">{c.codigo}</span>, c.nombre, <code key="c" className="whitespace-nowrap select-all">{c.clave_temporal}</code>])} />}
      {r.errores.length > 0 && (
        <ul className="grid max-h-56 gap-2 overflow-y-auto bg-aviso-suave px-4 py-3" tabIndex={0} aria-label="Filas con error">
          {r.errores.map((e, i) => <li key={i}><strong className="text-aviso">Fila {e.fila}{e.codigo && `, código ${e.codigo}`}:</strong> {e.error}</li>)}
        </ul>
      )}
      <DialogFooter>{r.creados.length > 0 && <Button variant="outline" onClick={() => window.print()}>Imprimir</Button>}<Button onClick={alCerrar}>Listo</Button></DialogFooter>
    </Ventana>
  )
}

/** Alta de una sección completa desde Excel. Devuelve cómo abrirla y las ventanas que debe montar la página. */
export function useImportar() {
  const [abierta, setAbierta] = useState(false)
  const [resultado, setResultado] = useState<Importacion | null>(null)
  const secciones = useOpciones()
  const bajar = useAccion(() => descargar('/usuarios/plantilla'))
  return {
    abrir: () => setAbierta(true),
    dialogos: (
      <>
        {abierta && (
          <Editor<Importacion>
            titulo="Importar estudiantes" descripcion="Usa la plantilla de Excel: nombres y apellidos. El código de cada uno se crea solo. No pide DNI ni correo." ruta="/usuarios/importar" refresca={REFRESCA} exito="Archivo procesado" boton="Importar"
            inicial={{ seccion: secciones.length === 1 ? secciones[0].valor : '' }}
            campos={[{ clave: 'seccion', etiqueta: 'Sección', tipo: 'lista', opciones: secciones }, { clave: 'archivo', etiqueta: 'Archivo .xlsx', tipo: 'archivo', acepta: '.xlsx', ayuda: <Button type="button" variant="link" className="px-0" onClick={() => bajar.mutate()}><Download /> Descargar plantilla</Button> }]}
            alGuardar={setResultado} alCerrar={() => setAbierta(false)}
          />
        )}
        {resultado && <ResultadoImportacion r={resultado} alCerrar={() => setResultado(null)} />}
      </>
    ),
  }
}

/** Botones con los que un docente registra estudiantes en sus propias secciones. */
export function Altas() {
  const [abierta, setAbierta] = useState(false)
  const [clave, setClave] = useState<Clave | null>(null)
  const secciones = useOpciones()
  const importar = useImportar()
  if (!secciones.length) return null
  return (
    <>
      <Button variant="outline" onClick={importar.abrir}><FileUp /> Importar lista</Button>
      <Button onClick={() => setAbierta(true)}><UserPlus /> Agregar estudiante</Button>
      {abierta && (
        <Editor<{ username: string; nombre: string; clave_temporal: string }>
          titulo="Agregar estudiante" descripcion="Su código y su clave temporal se crean solos. Los verás al guardar, para entregárselos." ruta="/usuarios" refresca={REFRESCA} exito="Estudiante registrado"
          inicial={{ seccion: secciones.length === 1 ? secciones[0].valor : '' }}
          campos={[
            { clave: 'first_name', etiqueta: 'Nombres', mitad: true }, { clave: 'last_name', etiqueta: 'Apellidos', mitad: true },
            { clave: 'seccion', etiqueta: 'Sección', tipo: 'lista', opciones: secciones },
            { clave: 'autorizacion_familiar', etiqueta: 'Tiene autorización familiar firmada', tipo: 'casilla' },
          ]}
          alGuardar={(r) => setClave({ usuario: r.username, nombre: r.nombre, clave_temporal: r.clave_temporal })} alCerrar={() => setAbierta(false)}
        />
      )}
      {clave && <MostrarClave clave={clave} alCerrar={() => setClave(null)} />}
      {importar.dialogos}
    </>
  )
}
