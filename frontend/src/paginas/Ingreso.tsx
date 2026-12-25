import { ArrowLeft, Eye, EyeOff, LogIn } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Franja, Logo } from '@/comun/Logo'
import { Campo } from '@/comun/bloques'
import { Girando } from '@/comun/estados'
import { useSesion } from '@/comun/sesion'
import { api } from '@/lib/api'
import { useAccion } from '@/lib/datos'
import type { Usuario } from '@/lib/tipos'

/** Cordillera dibujada con gráficas de funciones sobre el plano cartesiano: recta por tramos, parábola y seno. */
function Cordillera() {
  return (
    <svg viewBox="0 0 640 620" className="h-full w-full" preserveAspectRatio="xMidYMax slice" aria-hidden>
      <defs>
        <pattern id="plano-fondo" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0v40" fill="none" stroke="#fff" strokeOpacity=".09" /></pattern>
      </defs>
      <rect width="640" height="620" fill="var(--petroleo)" />
      <rect width="640" height="620" fill="url(#plano-fondo)" />
      <g transform="translate(478 142)">
        <circle r="62" fill="none" stroke="var(--maiz)" strokeWidth="2.5" />
        <path d="M0 0V-62A62 62 0 1 1 -62 0z" fill="var(--maiz)" />
        <path d="M0-62V62M-62 0H62" stroke="var(--petroleo)" strokeWidth="2.5" />
        <text x="76" y="-34" fill="var(--maiz)" fontSize="22" fontFamily="Archivo Variable">¾</text>
      </g>
      <path d="M0 400 90 290l60 62 110-190 96 150 64-70 120 170 100-74v282H0z" fill="#0a6675" />
      <path d="M260 162l34 53-18-6-16 20-18-16-20 14z" fill="#ffefc9" />
      <path d="M0 400 90 290l60 62 110-190 96 150 64-70 120 170 100-74" fill="none" stroke="#4fc3d4" strokeWidth="3" strokeLinejoin="round" />
      <path d="M0 470Q170 300 340 470T640 430V620H0z" fill="var(--cochinilla)" />
      <path d="M0 470Q170 300 340 470T640 430" fill="none" stroke="#f27ba5" strokeWidth="3" />
      <path d="M0 560c60-60 100-60 160 0s100 60 160 0 100-60 160 0 100 60 160 0v60H0z" fill="#10262b" />
      <path d="M0 560c60-60 100-60 160 0s100 60 160 0 100-60 160 0 100 60 160 0" fill="none" stroke="var(--maiz)" strokeWidth="2.5" />
      <g stroke="#fff" strokeOpacity=".75" strokeWidth="2"><path d="M40 30v560M20 560h600" /><path d="M40 24l-6 12h12zM626 560l-12-6v12z" fill="#fff" /></g>
      {[[90, 290], [260, 162], [420, 242]].map(([x, y]) => (
        <g key={x}><path d={`M40 ${y}H${x}V560`} fill="none" stroke="#fff" strokeOpacity=".35" strokeDasharray="4 6" /><circle cx={x} cy={y} r="6" fill="#fff" /></g>
      ))}
      <g fill="#fff" fontSize="17" fontFamily="Archivo Variable" opacity=".92"><text x="276" y="152">máximo</text><text x="92" y="372">y = −x² + 4x</text></g>
    </svg>
  )
}

function FormularioIngreso({ alRecuperar }: { alRecuperar: () => void }) {
  const { entrar } = useSesion()
  const [usuario, setUsuario] = useState('')
  const [clave, setClave] = useState('')
  const [ver, setVer] = useState(false)
  const [errores, setErrores] = useState<{ usuario?: string; clave?: string }>({})
  const ingreso = useAccion(
    () => api.post<{ usuario: Usuario }>('/auth/ingresar', { usuario, clave }),
    { alTerminar: (r) => entrar(r.usuario) },
  )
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
    <form onSubmit={enviar} noValidate className="grid gap-5">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Ingresa a tu espacio</h1>
        <p className="mt-2 text-muted-foreground">Usa el código que te dio tu institución.</p>
      </div>
      <Campo etiqueta="Usuario o código" error={errores.usuario}>
        {(p) => <Input {...p} className="h-11" autoComplete="username" autoCapitalize="none" spellCheck={false} autoFocus value={usuario} onChange={(e) => setUsuario(e.target.value)} />}
      </Campo>
      <Campo etiqueta="Contraseña" error={errores.clave}>
        {(p) => (
          <div className="relative">
            <Input {...p} className="h-11 pr-12" type={ver ? 'text' : 'password'} autoComplete="current-password" value={clave} onChange={(e) => setClave(e.target.value)} />
            <Button type="button" variant="ghost" size="icon" className="absolute top-1 right-1" onClick={() => setVer(!ver)} aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'} aria-pressed={ver}>
              {ver ? <EyeOff /> : <Eye />}
            </Button>
          </div>
        )}
      </Campo>
      {ingreso.error && <p role="alert" className="rounded-lg bg-peligro-suave px-3 py-2 text-sm text-destructive">{ingreso.error.message}</p>}
      <Button type="submit" size="lg" className="h-11 text-base" disabled={ingreso.isPending}>{ingreso.isPending ? <Girando /> : <LogIn />} Ingresar</Button>
      <Button type="button" variant="link" className="justify-self-start px-0" onClick={alRecuperar}>Olvidé mi contraseña</Button>
    </form>
  )
}

function Recuperar({ alVolver }: { alVolver: () => void }) {
  const [usuario, setUsuario] = useState('')
  const pedido = useAccion(() => api.post<{ mensaje: string }>('/auth/recuperar', { usuario }))
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (usuario.trim()) pedido.mutate() }} className="grid gap-5">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Recupera tu acceso</h1>
        <p className="mt-2 text-muted-foreground">No pedimos correo ni teléfono: tu docente verá el pedido y te entregará una clave temporal en persona.</p>
      </div>
      {pedido.data
        ? <p role="status" className="rounded-lg bg-exito-suave px-3 py-2 text-exito">{pedido.data.mensaje}</p>
        : (
          <>
            <Campo etiqueta="Usuario o código">
              {(p) => <Input {...p} required className="h-11" autoCapitalize="none" spellCheck={false} autoFocus value={usuario} onChange={(e) => setUsuario(e.target.value)} />}
            </Campo>
            <Button type="submit" size="lg" className="h-11" disabled={pedido.isPending}>{pedido.isPending && <Girando />} Pedir una clave temporal</Button>
          </>
        )}
      <Button type="button" variant="link" className="justify-self-start px-0" onClick={alVolver}><ArrowLeft /> Volver al ingreso</Button>
    </form>
  )
}

export default function Ingreso() {
  const [recuperando, setRecuperando] = useState(false)
  useEffect(() => { document.title = 'Ingresar · MathPro' }, [])
  return (
    <main className="grid min-h-dvh grid-rows-[auto_1fr] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:grid-rows-1">
      <div className="relative h-44 overflow-hidden sm:h-60 lg:order-last lg:h-auto">
        <div className="absolute inset-0"><Cordillera /></div>
        <Franja className="absolute inset-x-0 bottom-0 bg-card" />
      </div>
      <div className="flex flex-col p-6 sm:p-10">
        <Logo />
        <div className="m-auto w-full max-w-sm py-8">
          {recuperando ? <Recuperar alVolver={() => setRecuperando(false)} /> : <FormularioIngreso alRecuperar={() => setRecuperando(true)} />}
        </div>
        <p className="text-sm text-muted-foreground">Cuatro competencias, veinte desempeños, a tu ritmo.</p>
      </div>
    </main>
  )
}
