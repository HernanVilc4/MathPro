import { Building2, CalendarDays, ChevronDown, Compass, Dices, GraduationCap, Hash, Image, KeyRound, Lock, MessageCircle, Palette, PawPrint, Save, Shapes, ShieldCheck, Smile, Undo2, UserRound, type LucideIcon } from 'lucide-react'
import { useState, type FormEvent, type SVGProps } from 'react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { EscenaAvatar, PiezaAvatar } from '@/comun/Avatar'
import { COLORES_AVATAR } from '@/comun/avatarPiezas'
import { Campo, Encabezado, useConfirmar } from '@/comun/bloques'
import { Datos, Girando } from '@/comun/estados'
import { api } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { celular, fecha } from '@/lib/formato'
import type { AvatarDatos } from '@/lib/tipos'
import { cn } from '@/lib/utils'
import { FormularioClave } from '../CambiarClave'

interface DatosPerfil {
  nombre: string
  codigo: string
  institucion: string
  seccion: string | null
  registro: string
  nivel: number
  whatsapp_apoderado: string
  avatar: Partial<AvatarDatos>
  opciones: Partial<Record<keyof AvatarDatos, Record<string, number>>>
}
type Parte = keyof AvatarDatos

/** Un chullo en trazo, porque la biblioteca de iconos no trae ninguno. */
const Chullo = ((p: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M5 14C5 3 19 3 19 14l2 6-4-2v-4H7v4l-4 2z" /><path d="M7 11l2.5-2 2.5 2 2.5-2 2.5 2M12 5V3" /></svg>
)) as unknown as LucideIcon

const PARTES: { clave: Parte; titulo: string; icono: LucideIcon }[] = [
  { clave: 'figura', titulo: 'Figura', icono: Shapes }, { clave: 'rostro', titulo: 'Cara', icono: Smile }, { clave: 'color', titulo: 'Color', icono: Palette },
  { clave: 'accesorio', titulo: 'Accesorio', icono: Chullo }, { clave: 'companero', titulo: 'Compañero', icono: PawPrint }, { clave: 'fondo', titulo: 'Fondo', icono: Image },
]
const INICIAL: AvatarDatos = { figura: 'circulo', color: 'indigo', rostro: 'alegre', accesorio: 'ninguno', companero: 'ninguno', fondo: 'liso' }
const NOMBRES: Record<string, string> = {
  circulo: 'Círculo', triangulo: 'Triángulo', pentagono: 'Pentágono', corazon: 'Corazón', hexagono: 'Hexágono', octagono: 'Octágono', guino: 'Guiño', audifonos: 'Audífonos', sol: 'Lentes de sol', indigo: 'Maíz',
  lapiz: 'Lápiz', buho: 'Búho', condor: 'Cóndor', plano: 'Plano cartesiano', montanas: 'Montañas',
}
const nombreDe = (v: string) => NOMBRES[v] ?? v[0].toUpperCase() + v.slice(1)

/** Se registra una vez: por eso pide confirmar el número antes de guardarlo. */
function Apoderado() {
  const [numero, setNumero] = useState('')
  const { confirmar, dialogo } = useConfirmar()
  const guardar = useAccion(() => api.patch('/mi/perfil', { whatsapp_apoderado: numero }), { exito: 'Número registrado', silenciarValidacion: true, refresca: ['/mi/perfil'] })
  const enviar = (e: FormEvent) => {
    e.preventDefault()
    confirmar({ titulo: '¿El número es correcto?', texto: `Registrarás el ${celular(numero.trim().replace(/^\+51|[\s-]/g, ''))}. Después, solo tu docente podrá cambiarlo.`, aceptar: 'Sí, registrar', alAceptar: () => guardar.mutate() })
  }
  return (
    <section className="border-2 border-foreground p-4">
      <h2 className="mb-1 flex items-center gap-3 font-heading text-lg font-extrabold tracking-tight sm:text-xl"><MessageCircle className="size-6" aria-hidden />WhatsApp de tu apoderado</h2>
      <p className="mb-4">Tu docente lo usará para comunicarse con tu familia si dejas de ingresar o practicar.</p>
      <form onSubmit={enviar} className="grid gap-4">
        <Campo etiqueta="Celular de tu mamá, papá o apoderado" error={guardar.error?.campos.whatsapp_apoderado} ayuda="9 dígitos. Solo puedes registrarlo una vez.">
          {(p) => <Input {...p} type="tel" inputMode="tel" required maxLength={16} placeholder="987 654 321" value={numero} onChange={(e) => setNumero(e.target.value)} />}
        </Campo>
        <Button type="submit" className="justify-self-start" disabled={guardar.isPending}>{guardar.isPending && <Girando />} Registrar número</Button>
      </form>
      {dialogo}
    </section>
  )
}

function Vista({ d }: { d: DatosPerfil }) {
  const partes = PARTES.filter((p) => d.opciones[p.clave])
  const inicial = Object.fromEntries(partes.map((p) => [p.clave, d.avatar[p.clave] ?? INICIAL[p.clave]])) as unknown as AvatarDatos
  const [avatar, setAvatar] = useState(inicial)
  const [parte, setParte] = useState<Parte>('figura')
  const [historia, setHistoria] = useState<AvatarDatos[]>([])
  const guardar = useAccion(() => api.patch('/mi/perfil', { avatar }), { exito: 'Avatar guardado', refresca: ['/mi/perfil', '/mi/inicio'] })
  const cambio = partes.some((p) => avatar[p.clave] !== inicial[p.clave])
  const poner = (nuevo: AvatarDatos) => { setHistoria([...historia.slice(-19), avatar]); setAvatar(nuevo) }
  const abiertas = (p: Parte) => Object.entries(d.opciones[p] ?? {}).filter(([, n]) => n <= d.nivel).map(([v]) => v)
  const sorprender = () => poner(Object.fromEntries(partes.map((p) => {
    const otras = abiertas(p.clave).filter((v) => v !== avatar[p.clave] && v !== 'ninguno')
    return [p.clave, otras[Math.floor(Math.random() * otras.length)] ?? avatar[p.clave]]
  })) as unknown as AvatarDatos)
  const cerradas = partes.flatMap((p) => Object.entries(d.opciones[p.clave]!).filter(([, n]) => n > d.nivel).map(([valor, n]) => ({ parte: p.clave, valor, n })))
  const proximo = Math.min(...cerradas.map((c) => c.n))
  const premios = cerradas.filter((c) => c.n === proximo)

  return (
    <div className="grid gap-10">
      <div className="grid border-2 border-foreground lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <section aria-label="Tu avatar" className="flex min-w-0 flex-col max-lg:border-b-2 max-lg:border-b-foreground lg:border-r-2 lg:border-r-foreground">
          <div className="aspect-[4/3] flex-1 overflow-hidden lg:aspect-auto lg:min-h-96"><EscenaAvatar avatar={avatar} /></div>
          <div className="flex flex-wrap gap-2 bg-card p-3">
            <Button variant="outline" size="lg" className="h-12 flex-1 px-4 text-base font-bold" onClick={sorprender}><Dices className="size-5" /> Sorpréndeme</Button>
            <Button variant="outline" size="lg" className="size-12" aria-label="Deshacer" disabled={!historia.length} onClick={() => { setAvatar(historia[historia.length - 1]); setHistoria(historia.slice(0, -1)) }}><Undo2 className="size-5" /></Button>
            <Button size="lg" className="h-12 flex-1 px-4 text-base font-bold" disabled={!cambio || guardar.isPending} onClick={() => guardar.mutate()}>{guardar.isPending ? <Girando /> : <Save className="size-5" />} {cambio ? 'Guardar' : 'Guardado'}</Button>
          </div>
        </section>

        <section aria-label="Piezas" className="min-w-0">
          <div role="group" aria-label="Qué quieres cambiar" className="grid grid-cols-3 sm:grid-cols-6">
            {partes.map(({ clave, titulo, icono: Icono }) => (
              <button
                key={clave} type="button" aria-pressed={parte === clave} onClick={() => setParte(clave)}
                className={cn('grid min-h-18 content-center justify-items-center gap-1 border-b-2 border-b-foreground px-1 py-2 text-sm font-semibold focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-ring', parte === clave ? 'bg-maiz text-[#10262b]' : 'bg-card hover:bg-muted')}
              >
                <Icono className="size-6" aria-hidden />{titulo}
              </button>
            ))}
          </div>
          <fieldset className="p-4 sm:p-5">
            <legend className="sr-only">{PARTES.find((p) => p.clave === parte)?.titulo}</legend>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(5.75rem,1fr))] gap-2.5">
              {Object.entries(d.opciones[parte]!).sort((a, b) => a[1] - b[1]).map(([valor, nivel]) => {
                const cerrada = nivel > d.nivel
                return (
                  <label
                    key={valor}
                    className={cn('relative grid justify-items-center gap-1.5 border-3 border-transparent bg-muted p-1.5 pb-2 text-center text-sm leading-tight font-semibold has-checked:border-foreground has-checked:bg-card has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring', cerrada ? 'text-muted-foreground' : 'cursor-pointer hover:border-input')}
                  >
                    <input type="radio" name={parte} className="sr-only" disabled={cerrada} checked={avatar[parte] === valor} onChange={() => poner({ ...avatar, [parte]: valor })} aria-label={cerrada ? `${nombreDe(valor)}, se abre en el nivel ${nivel}` : nombreDe(valor)} />
                    <span className={cn('grid h-17 w-full place-items-center', cerrada && 'opacity-35 grayscale')}>
                      {parte === 'color' ? <span className="size-14 border-3 border-[#10262b]" style={{ background: COLORES_AVATAR[valor] }} /> : <PiezaAvatar parte={parte} valor={valor} avatar={avatar} className={parte === 'fondo' ? 'h-full w-full' : 'size-16'} />}
                    </span>
                    {cerrada ? <span className="flex items-center gap-1"><Lock className="size-3.5" aria-hidden />Nivel {nivel}</span> : <span>{nombreDe(valor)}</span>}
                  </label>
                )
              })}
            </div>
          </fieldset>
        </section>
      </div>

      {premios.length > 0 && (
        <section className="flex flex-wrap items-center gap-x-6 gap-y-4 bg-petroleo p-5 text-white">
          <div className="min-w-56 flex-1"><h2 className="font-heading text-xl font-extrabold">Estás en el nivel {d.nivel}</h2><p className="mt-1">En el nivel {proximo} abres {premios.length === 1 ? 'esta pieza' : `estas ${premios.length} piezas`}.</p></div>
          <ul className="flex flex-wrap gap-3">{premios.map((p) => <li key={p.valor} className="grid w-20 justify-items-center gap-1 text-center text-sm font-semibold"><span className="grid size-16 place-items-center bg-white/12 p-1.5"><PiezaAvatar parte={p.parte} valor={p.valor} avatar={avatar} className={p.parte === 'fondo' ? 'w-full' : 'size-full'} /></span>{nombreDe(p.valor)}</li>)}</ul>
        </section>
      )}

      <div className="grid items-start gap-x-12 gap-y-8 lg:grid-cols-2">
        <section>
          <h2 className="mb-3 font-heading text-2xl font-extrabold">Mis datos</h2>
          <dl>
            {([[UserRound, 'Nombre', d.nombre], [Hash, 'Código', d.codigo], [GraduationCap, 'Sección', d.seccion ?? 'Sin sección'], [Building2, 'Institución', d.institucion], [CalendarDays, 'Desde', fecha(d.registro, 'larga')], ...(d.whatsapp_apoderado ? [[MessageCircle, 'WhatsApp de tu apoderado (solo tu docente puede cambiarlo)', celular(d.whatsapp_apoderado)]] : [])] as [LucideIcon, string, string][]).map(([Icono, c, v], i) => (
              <div key={c} className="grid grid-cols-[2.75rem_1fr] items-center gap-x-4 border-t py-2.5">
                <span aria-hidden className={cn('row-span-2 grid size-11 place-items-center text-white', ['bg-petroleo', 'bg-cochinilla', 'bg-[#ad4e06]', 'bg-[#3f6b1f]', 'bg-petroleo', 'bg-cochinilla'][i])}><Icono className="size-5.5" /></span>
                <dt className="text-sm text-muted-foreground">{c}</dt><dd className="font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
        <div className="grid gap-5">
          {!d.whatsapp_apoderado && <Apoderado />}
          <details className="group border-2 border-foreground">
            <summary className="flex min-h-16 cursor-pointer list-none items-center gap-4 px-4 focus-visible:outline-3 focus-visible:outline-ring [&::-webkit-details-marker]:hidden"><KeyRound className="size-6" aria-hidden /><h2 className="flex-1 font-heading text-lg font-extrabold tracking-tight sm:text-xl">Cambiar contraseña</h2><ChevronDown className="size-6 group-open:rotate-180" aria-hidden /></summary>
            <div className="border-t-2 border-t-foreground p-4"><FormularioClave /></div>
          </details>
          <Button asChild variant="outline" className="h-13 text-base"><Link to="/" state={{ recorrido: true }}><Compass /> Ver el recorrido de MathPro</Link></Button>
          <p className="flex gap-4 bg-muted p-4"><ShieldCheck className="size-6 shrink-0" aria-hidden /><span>Guardamos solo lo necesario para acompañar tu aprendizaje: tus respuestas, tu avance, el tiempo que usas la plataforma y el WhatsApp de tu apoderado, que solo ven tú, tu docente y la administración. No usamos cámara, micrófono ni vemos otras páginas.</span></p>
        </div>
      </div>
    </div>
  )
}

export default function Perfil() {
  const consulta = useDatos<DatosPerfil>('/mi/perfil')
  return <><Encabezado titulo="Mi perfil">Arma tu avatar con las piezas que ganaste.</Encabezado><Datos consulta={consulta}>{(d) => <Vista d={d} />}</Datos></>
}
