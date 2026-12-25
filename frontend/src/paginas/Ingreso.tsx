import { useMutation } from '@tanstack/react-query'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Logo } from '@/comun/Logo'
import { Plano } from '@/comun/Plano'
import { Campo } from '@/comun/bloques'
import { Girando } from '@/comun/estados'
import { useSesion } from '@/comun/sesion'
import { ErrorApi, api } from '@/lib/api'
import { useAccion } from '@/lib/datos'
import type { Usuario } from '@/lib/tipos'
import { cn } from '@/lib/utils'

/** Lo que toca hacer y, al lado o encima, el plano. */
export function Entrada({ completo, children }: { completo?: boolean; children: ReactNode }) {
  return (
    <main className="grid min-h-dvh grid-rows-[auto_1fr] lg:grid-cols-[minmax(0,35rem)_minmax(0,1fr)] lg:grid-rows-1">
      <div className="h-60 lg:hidden"><Plano compacto completo={completo} /></div>
      <div className="hidden lg:order-1 lg:block"><div className="sticky top-0 h-dvh"><Plano completo={completo} /></div></div>
      <div className="grid w-full min-w-0 content-start gap-6 px-5 pt-5 pb-6 lg:grid-rows-[auto_1fr_auto] lg:gap-8 lg:px-16 lg:pt-12 lg:pb-10 [&_label]:text-base [&_label]:font-bold">
        <Logo />
        {children}
      </div>
    </main>
  )
}
export const H1 = 'text-[2.06rem] leading-[1.12] font-black tracking-[-0.035em] lg:text-[3.1rem] lg:leading-[1.05]'
const AYUDA = 'mt-2.5 text-[1.06rem] leading-relaxed text-muted-foreground'
const CAMPO = 'h-14 px-3.5 text-[1.06rem]'

function FormularioIngreso({ alRecuperar, alCompletar }: { alRecuperar: () => void; alCompletar: (listo: boolean) => void }) {
  const { entrar } = useSesion()
  const [usuario, setUsuario] = useState('')
  const [clave, setClave] = useState('')
  const [ver, setVer] = useState(false)
  const [errores, setErrores] = useState<{ usuario?: string; clave?: string }>({})
  const [mayusculas, setMayusculas] = useState(false)
  const listo = usuario.trim() !== '' && clave !== ''
  useEffect(() => { alCompletar(listo) }, [listo, alCompletar])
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
  const rechazado = ingreso.error?.codigo === 'credenciales'
  const campo = cn(CAMPO, rechazado && 'aria-invalid:border-2 aria-invalid:border-destructive')
  const invalido = rechazado ? { 'aria-invalid': true, 'aria-describedby': 'rechazo' } : {}
  return (
    <>
    <form onSubmit={enviar} noValidate className="grid gap-4 self-center">
      <div className="mb-2">
        <h1 className={H1}>Ingresa a tu espacio</h1>
        <p className={AYUDA}>Usa el código que te dio tu institución.</p>
      </div>
      {ingreso.error && (
        <p id="rechazo" role="alert" className="border-l-6 border-destructive bg-destructive/10 px-4 py-3.5 dark:bg-destructive/20">
          <strong className="block text-destructive">{ingreso.error.message}</strong>
          {rechazado && 'Vuelve a escribir tu contraseña. Si no la recuerdas, pide una clave temporal.'}
        </p>
      )}
      <Campo etiqueta="Usuario o código" error={errores.usuario}>
        {(p) => <Input {...p} {...invalido} className={campo} autoComplete="username" autoCapitalize="none" spellCheck={false} autoFocus value={usuario} onChange={(e) => setUsuario(e.target.value)} />}
      </Campo>
      <Campo etiqueta="Contraseña" error={errores.clave}>
        {(p) => (
          <div className="relative">
            <Input {...p} {...invalido} className={cn(campo, 'pr-14')} type={ver ? 'text' : 'password'} autoComplete="current-password" value={clave} onChange={(e) => setClave(e.target.value)} onKeyUp={(e) => setMayusculas(e.getModifierState('CapsLock'))} />
            <Button type="button" variant="ghost" size="icon" className="absolute inset-y-1 right-1" onClick={() => setVer(!ver)} aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'} aria-pressed={ver}>
              {ver ? <EyeOff /> : <Eye />}
            </Button>
          </div>
        )}
      </Campo>
      <div className="mt-1 grid gap-2">
      {mayusculas && <p role="status" className="font-semibold text-aviso">Tienes las mayúsculas activadas.</p>}
        <Button type="submit" size="lg" className="h-15 justify-between" disabled={ingreso.isPending}>Ingresar {ingreso.isPending ? <Girando /> : <ArrowRight className="size-6" />}</Button>
        <Button type="button" variant="link" className="justify-self-start px-0 text-base font-semibold text-foreground" onClick={alRecuperar}>Olvidé mi contraseña</Button>
      </div>
    </form>
    <p className="border-t pt-4 text-[0.95rem] text-muted-foreground"><strong className="text-foreground">¿Es tu primera vez?</strong> Entra con la clave temporal que te entregaron. Después crearás la tuya.</p>
    </>
  )
}

function Recuperar({ alVolver }: { alVolver: () => void }) {
  const [usuario, setUsuario] = useState('')
  const pedido = useAccion(() => api.post<{ mensaje: string }>('/auth/recuperar', { usuario }))
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (usuario.trim()) pedido.mutate() }} className="grid gap-4 self-center">
      <div className="mb-2">
        <h1 className={H1}>Recupera tu acceso</h1>
        <p className={AYUDA}>No pedimos correo ni teléfono. Tu docente verá el pedido y te entregará una clave temporal en persona.</p>
      </div>
      <Campo etiqueta="Usuario o código">
        {(p) => <Input {...p} required className={CAMPO} autoCapitalize="none" spellCheck={false} autoFocus value={usuario} onChange={(e) => setUsuario(e.target.value)} />}
      </Campo>
      <Button type="submit" size="lg" className="h-15 justify-between" disabled={pedido.isPending}>Pedir una clave temporal {pedido.isPending ? <Girando /> : <ArrowRight className="size-6" />}</Button>
      <p role="status" className="bg-muted not-empty:px-4 not-empty:py-3.5">{pedido.data?.mensaje}</p>
      <Button type="button" variant="link" className="justify-self-start px-0 text-base font-semibold text-foreground" onClick={alVolver}>Volver al ingreso</Button>
    </form>
  )
}

export default function Ingreso() {
  const [recuperando, setRecuperando] = useState(false)
  useEffect(() => { document.title = 'Ingresar · MathPro' }, [])
  const [completo, setCompleto] = useState(false)
  return <Entrada completo={completo && !recuperando}>{recuperando ? <Recuperar alVolver={() => setRecuperando(false)} /> : <FormularioIngreso alRecuperar={() => setRecuperando(true)} alCompletar={setCompleto} />}</Entrada>
}
