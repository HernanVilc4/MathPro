import { Camera } from 'lucide-react'
import { useId, useRef } from 'react'

import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import { refrescar, useAccion } from '@/lib/datos'
import { Texto } from './Texto'
import { Girando } from './estados'
import { useUsuario } from './sesion'

/** El estudiante sube la foto de lo que resolvió a mano y la IA señala en qué paso está el error. */
export function RevisarFoto({ ejercicio }: { ejercicio: number }) {
  const { tutor_ia } = useUsuario()
  const archivo = useRef<HTMLInputElement>(null)
  const id = useId()
  const revisar = useAccion((foto: File) => {
    const f = new FormData()
    f.append('foto', foto)
    return api.post<{ texto: string }>(`/mi/ejercicios/${ejercicio}/foto`, f)
  }, { alTerminar: () => void refrescar('/mi/tutor') })
  if (!tutor_ia) return null
  return (
    <section aria-label="Revisión de tu procedimiento" className="grid gap-3 rounded-lg border p-4">
      <input
        ref={archivo} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" aria-label="Foto de tu procedimiento"
        onChange={(e) => {
          const foto = e.target.files?.[0]
          e.target.value = '' // permite volver a elegir la misma foto
          if (foto) revisar.mutate(foto)
        }}
      />
      <Button type="button" variant="outline" className="h-auto min-h-9 justify-self-start whitespace-normal" aria-describedby={id} disabled={revisar.isPending} onClick={() => archivo.current?.click()}>
        {revisar.isPending ? <Girando /> : <Camera />} {revisar.isPending ? 'Revisando tu foto…' : 'Revisar mi procedimiento con una foto'}
      </Button>
      <p id={id} className="text-xs text-muted-foreground">
        Fotografía solo tu hoja, sin tu nombre ni tu cara. Se envía a un servicio de inteligencia artificial y MathPro no la guarda.
      </p>
      <div aria-live="polite">
        {revisar.data && !revisar.isPending && (
          <div className="rounded-lg bg-muted p-4 text-sm">
            <Texto>{revisar.data.texto}</Texto>
            <p className="mt-2 text-xs text-muted-foreground">Respuesta con inteligencia artificial: puede equivocarse. Si dudas, pregunta a tu docente.</p>
          </div>
        )}
      </div>
    </section>
  )
}
