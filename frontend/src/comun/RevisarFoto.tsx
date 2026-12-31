import { ArrowRight, Camera, Check, CircleAlert, TrendingUp } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import { refrescar, useAccion } from '@/lib/datos'
import type { DatosRevision, ZonaFoto } from '@/lib/tipos'
import { cn } from '@/lib/utils'
import { Texto } from './Texto'
import { Girando } from './estados'
import { useUsuario } from './sesion'

export interface Revision extends DatosRevision { ejercicio: number; url: string }

/** Foto del procedimiento de un ejercicio y lo que la IA dijo de ella. La foto se muestra desde el equipo del estudiante. */
export function useFoto(ejercicio: number) {
  const archivo = useRef<HTMLInputElement>(null)
  const [revision, setRevision] = useState<Revision | null>(null)
  const url = revision?.url
  useEffect(() => () => { if (url) URL.revokeObjectURL(url) }, [url])
  const revisar = useAccion(({ ejercicio, foto }: { ejercicio: number; foto: File }) => {
    const f = new FormData()
    f.append('foto', foto)
    return api.post<DatosRevision>(`/mi/ejercicios/${ejercicio}/foto`, f)
  }, {
    alTerminar: (r, v) => {
      if (!archivo.current) return // salió de la práctica: nadie liberaría la dirección de la foto
      setRevision({ ...r, ejercicio: v.ejercicio, url: URL.createObjectURL(v.foto) })
      void refrescar('/mi/tutor')
    },
  })
  return {
    revision: revision?.ejercicio === ejercicio ? revision : null,
    revisando: revisar.isPending,
    error: revisar.variables?.ejercicio === ejercicio ? revisar.error?.message : undefined,
    elegir: () => archivo.current?.click(),
    cerrar: () => setRevision(null),
    entrada: (
      <input
        ref={archivo} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" aria-label="Foto de tu procedimiento"
        onChange={(e) => {
          const foto = e.target.files?.[0]
          e.target.value = '' // permite volver a elegir la misma foto
          if (foto) revisar.mutate({ ejercicio, foto })
        }}
      />
    ),
  }
}
export type Foto = ReturnType<typeof useFoto>

export function RevisarFoto({ foto }: { foto: Foto }) {
  const { tutor_ia } = useUsuario()
  const id = useId()
  if (!tutor_ia) return null
  return (
    <section aria-label="Revisión de tu procedimiento" className="grid gap-2.5 border-y py-1.5">
      <Button type="button" variant="ghost" className="h-auto min-h-12 w-full justify-start gap-2.5 px-0 text-left text-base font-semibold whitespace-normal" aria-describedby={id} disabled={foto.revisando} onClick={foto.elegir}>
        {foto.revisando ? <Girando /> : <Camera className="size-6" />}<span className="flex-1">{foto.revisando ? 'Revisando tu foto…' : 'Revisar mi procedimiento con una foto'}</span><ArrowRight />
      </Button>
      <ErrorFoto foto={foto} />
      <p id={id} className="mb-1.5 text-sm text-muted-foreground">
        Fotografía solo tu hoja, sin tu nombre ni tu cara. Se envía a un servicio de inteligencia artificial y MathPro no la guarda. Tu docente puede leer la revisión, pero no ve la foto.
      </p>
    </section>
  )
}

/** El aviso emergente ya lo anuncia; este se queda a la vista. */
export function ErrorFoto({ foto }: { foto: Foto }) {
  return foto.error && !foto.revisando ? <p className="flex gap-2.5 bg-aviso-suave p-3.5 font-bold text-aviso"><CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />{foto.error}</p> : null
}

/** La foto con un recuadro numerado por zona. Sus tonos son oscuros en los dos temas porque van sobre papel; el filo blanco los separa de una foto oscura. */
export function FotoMarcada({ url, zonas, alCargar }: { url: string; zonas: ZonaFoto[]; alCargar: (proporcion: number) => void }) {
  return (
    <div className="relative mx-auto w-fit">
      <img
        src={url} alt={`Tu procedimiento${zonas.length ? `, con ${zonas.length === 1 ? 'un recuadro' : `${zonas.length} recuadros`}` : ''}`} className="block max-h-[85dvh] max-w-full"
        onLoad={({ currentTarget: i }) => alCargar(i.naturalWidth / i.naturalHeight)}
      />
      {zonas.map((z, i) => (
        <div key={i} aria-hidden className={z.tipo === 'bien' ? '[--tono:var(--exito)] dark:[--tono:color-mix(in_oklab,var(--exito),black_55%)]' : '[--tono:var(--aviso)] dark:[--tono:color-mix(in_oklab,var(--aviso),black_55%)]'}>
          <span
            style={{ left: `${z.x / 10}%`, top: `${z.y / 10}%`, width: `${z.ancho / 10}%`, height: `${z.alto / 10}%` }}
            className={cn('absolute border-3 border-(--tono) outline-2 outline-white @3xl:border-4', z.tipo === 'error' && 'border-dashed outline-dashed')}
          />
          <span
            style={{ left: `min(${(z.x + z.ancho) / 10}%, 100% - 2rem)`, top: `min(${z.y / 10}%, 100% - 2rem)` }}
            className={cn('absolute grid size-8 place-items-center text-lg font-black', z.tipo === 'bien' ? 'bg-(--tono) text-white' : 'bg-maiz text-petroleo')}
          >{i + 1}</span>
        </div>
      ))}
    </div>
  )
}

const APARTADOS = [
  { clave: 'bien', titulo: 'Lo que hiciste bien', Icono: Check, fondo: 'bg-exito-suave', icono: 'bg-exito', tono: 'text-exito' },
  { clave: 'error', titulo: 'Dónde está el error', Icono: CircleAlert, fondo: 'bg-aviso-suave', icono: 'bg-aviso', tono: 'text-aviso' },
  { clave: 'mejora', titulo: 'Cómo mejorarlo', Icono: TrendingUp, fondo: 'bg-muted', icono: 'bg-foreground', tono: '' },
] as const

export function Apartados({ revision: { apartados, texto }, zonas }: { revision: Revision; zonas: ZonaFoto[] }) {
  if (!apartados) return <Texto className="bg-muted p-4.5">{texto}</Texto>
  return APARTADOS.map(({ clave, titulo, Icono, fondo, icono, tono }) => {
    const numeros = zonas.flatMap((z, i) => (z.tipo === clave ? [i + 1] : []))
    return apartados[clave] && (
      <section key={clave} className={cn('flex gap-3.5 p-4.5', fondo)}>
        <span className={cn('grid size-8 shrink-0 place-items-center text-card', icono)}><Icono className="size-5" aria-hidden /></span>
        <div className="min-w-0 flex-1">
          <h3 className={cn('text-lg leading-8 font-bold [font-stretch:100%]', tono)}>{titulo}{numeros.length > 0 && ` (${numeros.join(', ')})`}</h3>
          <Texto className="break-words">{apartados[clave]}</Texto>
        </div>
      </section>
    )
  })
}
