import { useMutation } from '@tanstack/react-query'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Logo } from '@/comun/Logo'
import { Campo } from '@/comun/bloques'
import { Girando } from '@/comun/estados'
import { useSesion } from '@/comun/sesion'
import { celdas } from '@/comun/telares'
import { ErrorApi, api } from '@/lib/api'
import { useAccion } from '@/lib/datos'
import type { Usuario } from '@/lib/tipos'
import { cn } from '@/lib/utils'

/** Las cuatro telas, de abajo arriba. `ancho`: columnas en que el motivo se repite sin costura. */
const TELAS = ([
  ['C3', 'fill-maiz', 60, 14, 13],
  ['C1', 'fill-c1', 45, 12, 13],
  ['C2', 'fill-c2', 32, 12, 12],
  ['C4', 'fill-c4', 19, 12, 12],
  ['C1', 'fill-maiz', 6, 12, 13],
] as const).map(([codigo, tono, base, filas, ancho]) => ({
  tono,
  base,
  tela: celdas(codigo, filas).filter(([c]) => c < ancho)
    .flatMap(([c, f]) => Array.from({ length: Math.ceil(52 / ancho) }, (_, k) => `M${(c + k * ancho) * 10} ${(base - 1 - f) * 10}h10v10h-10z`)).join(''),
}))

/** El manto y, al lado, lo que toca hacer. Lleva los tonos claros de las telas en ambos temas, sobre petróleo. */
export function Entrada({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-dvh grid-rows-[auto_1fr] lg:grid-cols-[1.2fr_1fr] lg:grid-rows-1">
      <div className="relative h-55 overflow-hidden bg-petroleo lg:h-auto">
        <svg viewBox="0 0 520 600" preserveAspectRatio="xMinYMax slice" shapeRendering="crispEdges" className="dark absolute inset-x-0 bottom-0 h-150 w-full lg:h-full" aria-hidden>
          {TELAS.map(({ tono, base, tela }) => (
            <g key={base}>
              <path d={tela} className={tono} />
              <rect y={base * 10 + 5} width="520" height="5" className="fill-white" />
            </g>
          ))}
        </svg>
      </div>
      <div className="grid w-full max-w-160 min-w-0 content-start justify-self-center px-5 pt-6.5 pb-7.5 lg:content-center lg:px-16 lg:py-15 [&_label]:text-base [&_label]:font-semibold">{children}</div>
    </main>
  )
}
export const H1 = 'text-[2.06rem] leading-[1.12] font-black tracking-[-0.035em] lg:text-[2.6rem]'
const CAMPO = 'h-13 px-3.5 text-[1.06rem]'

function FormularioIngreso({ alRecuperar }: { alRecuperar: () => void }) {
  const { entrar } = useSesion()
  const [usuario, setUsuario] = useState('')
  const [clave, setClave] = useState('')
  const [ver, setVer] = useState(false)
  const [errores, setErrores] = useState<{ usuario?: string; clave?: string }>({})
  // Sin useAccion: el error ya se lee sobre el botón y el aviso emergente lo repetiría.
  const ingreso = useMutation<{ usuario: Usuario }, ErrorApi>({
    mutationFn: () => api.post('/auth/ingresar', { usuario, clave }),
    onSuccess: (r) => entrar(r.usuario),
  })
  const enviar = (e: FormEvent) => {
    e.preventDefault()
    const faltan = {
      ...(usuario.trim() ? {} : { usuario: 'Escribe tu usuario o código.' }),
      ...(clave ? {} : { clave: 'Escribe tu contraseña.' }),
    }
    setErrores(faltan)
    if (!Object.keys(faltan).length) ingreso.mutate()
  }
  return (
    <form onSubmit={enviar} noValidate className="grid gap-4.5">
      <Logo />
      <h1 className={cn(H1, 'mt-1 mb-1.5')}>Ingresa a tu espacio</h1>
      <Campo etiqueta="Usuario o código" error={errores.usuario}>
        {(p) => <Input {...p} className={CAMPO} autoComplete="username" autoCapitalize="none" spellCheck={false} autoFocus value={usuario} onChange={(e) => setUsuario(e.target.value)} />}
      </Campo>
      <Campo etiqueta="Contraseña" error={errores.clave}>
        {(p) => (
          <div className="relative">
            <Input {...p} className={cn(CAMPO, 'pr-14')} type={ver ? 'text' : 'password'} autoComplete="current-password" value={clave} onChange={(e) => setClave(e.target.value)} />
            <Button type="button" variant="ghost" size="icon" className="absolute inset-y-1 right-1" onClick={() => setVer(!ver)} aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'} aria-pressed={ver}>
              {ver ? <EyeOff /> : <Eye />}
            </Button>
          </div>
        )}
      </Campo>
      {ingreso.error && <p role="alert" className="bg-aviso-suave px-4 py-3 font-semibold text-aviso">{ingreso.error.message}</p>}
      <div className="mt-1 grid gap-2">
        <Button type="submit" size="lg" className="h-15 justify-between" disabled={ingreso.isPending}>Ingresar {ingreso.isPending ? <Girando /> : <ArrowRight className="size-6" />}</Button>
        <Button type="button" variant="link" className="justify-self-center text-base font-semibold" onClick={alRecuperar}>Olvidé mi contraseña</Button>
      </div>
    </form>
  )
}

function Recuperar({ alVolver }: { alVolver: () => void }) {
  const [usuario, setUsuario] = useState('')
  const pedido = useAccion(() => api.post<{ mensaje: string }>('/auth/recuperar', { usuario }))
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (usuario.trim()) pedido.mutate() }} className="grid gap-5.5">
      <Button type="button" variant="link" className="justify-self-start px-0 text-base font-semibold" onClick={alVolver}>Volver al ingreso</Button>
      <h1 className={H1}>Recupera tu acceso</h1>
      <p className="text-[1.06rem] leading-relaxed">Escribe tu código. Tu docente recibirá el pedido y te dará una clave temporal. Con ella crearás la tuya.</p>
      <Campo etiqueta="Usuario o código">
        {(p) => <Input {...p} required className={CAMPO} autoCapitalize="none" spellCheck={false} autoFocus value={usuario} onChange={(e) => setUsuario(e.target.value)} />}
      </Campo>
      <Button type="submit" size="lg" className="h-15" disabled={pedido.isPending}>{pedido.isPending && <Girando />} Pedir una clave temporal</Button>
      <p role="status" className="bg-muted not-empty:px-4 not-empty:py-3.5">{pedido.data?.mensaje}</p>
    </form>
  )
}

export default function Ingreso() {
  const [recuperando, setRecuperando] = useState(false)
  useEffect(() => { document.title = 'Ingresar · MathPro' }, [])
  return <Entrada>{recuperando ? <Recuperar alVolver={() => setRecuperando(false)} /> : <FormularioIngreso alRecuperar={() => setRecuperando(true)} />}</Entrada>
}
