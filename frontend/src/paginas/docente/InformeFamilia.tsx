import { FileDown, FileHeart, Share2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Ventana } from '@/comun/Editor'
import { Girando } from '@/comun/estados'
import { useUsuario } from '@/comun/sesion'
import { guardarArchivo, pedirArchivo } from '@/lib/api'
import { useAccion } from '@/lib/datos'
import type { DatosFicha } from '@/lib/tiposPersonal'
import { Mensaje } from './ConIA'

function saludo(d: DatosFicha, docente: string) {
  const avance = !d.matriz.some((f) => f.dominio !== null) ? 'Todavía no rinde su examen diagnóstico.'
    : d.superados.length ? `Hasta hoy logró ${d.superados.length} de ${d.matriz.length} temas.` : 'Está dando sus primeros pasos en la plataforma.'
  return `Buenos días. Soy ${docente}, de ${d.estudiante.institucion}. Le comparto el informe de Matemática de ${d.estudiante.nombre}. ${avance} En la hoja verá cómo va y cómo puede ayudar en casa. Si tiene alguna pregunta, escríbame.`
}

/** Informe de una hoja para el apoderado y el mensaje que lo acompaña. WhatsApp no deja adjuntar archivos desde un enlace: se comparte desde el equipo o se adjunta a mano. */
export function InformeFamilia({ d }: { d: DatosFicha }) {
  const { nombre } = useUsuario()
  const pedir = useAccion(() => pedirArchivo(`/reportes/familia/${d.estudiante.id}`))
  const archivo = pedir.data
  const comparte = archivo && navigator.canShare?.({ files: [archivo] })
  return (
    <>
      <Button variant="outline" disabled={pedir.isPending} onClick={() => pedir.mutate()}>{pedir.isPending ? <Girando /> : <FileHeart />} Informe para la familia</Button>
      {archivo && (
        <Ventana
          titulo="Informe para la familia" alCerrar={pedir.reset}
          descripcion={`Una hoja sencilla sobre ${d.estudiante.nombre}. Léela antes de enviarla. ${comparte ? 'Con «Compartir PDF» eliges WhatsApp y el contacto.' : 'Descarga el PDF, abre el chat y adjúntalo.'}`}
        >
          <Mensaje inicial={saludo(d, nombre)} numero={d.estudiante.whatsapp_apoderado}>
            <Button variant="outline" onClick={() => guardarArchivo(archivo)}><FileDown /> Descargar PDF</Button>
            {/* Cerrar el menú de compartir sin elegir también rechaza la promesa: no es un error. */}
            {comparte && <Button variant="outline" onClick={() => void navigator.share({ files: [archivo] }).catch(() => {})}><Share2 /> Compartir PDF</Button>}
          </Mensaje>
        </Ventana>
      )}
    </>
  )
}
