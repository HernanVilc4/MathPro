import { KeyRound } from 'lucide-react'
import { useState, type ChangeEvent, type FormEvent } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Logo } from '@/comun/Logo'
import { Campo } from '@/comun/bloques'
import { Girando } from '@/comun/estados'
import { useSesion } from '@/comun/sesion'
import { api } from '@/lib/api'
import { useAccion } from '@/lib/datos'
import type { Usuario } from '@/lib/tipos'

export function FormularioClave() {
  const { entrar } = useSesion()
  const [datos, setDatos] = useState({ actual: '', nueva: '', repetir: '' })
  const cambio = useAccion(
    () => api.post<{ usuario: Usuario }>('/auth/cambiar-clave', { actual: datos.actual, nueva: datos.nueva }),
    { exito: 'Contraseña actualizada', silenciarValidacion: true, alTerminar: (r) => { setDatos({ actual: '', nueva: '', repetir: '' }); entrar(r.usuario) } },
  )
  const distintas = datos.repetir !== '' && datos.repetir !== datos.nueva
  const enviar = (e: FormEvent) => { e.preventDefault(); if (datos.nueva === datos.repetir) cambio.mutate() }
  const campo = (clave: keyof typeof datos, autoComplete: string) => ({
    type: 'password', required: true, autoComplete, value: datos[clave],
    onChange: (e: ChangeEvent<HTMLInputElement>) => setDatos({ ...datos, [clave]: e.target.value }),
  })
  return (
    <form onSubmit={enviar} className="grid gap-4">
      <Campo etiqueta="Contraseña actual" error={cambio.error?.campos.actual}>{(p) => <Input {...p} {...campo('actual', 'current-password')} />}</Campo>
      <Campo etiqueta="Contraseña nueva" error={cambio.error?.campos.nueva} ayuda="Al menos 8 caracteres. Evita tu nombre y claves comunes.">{(p) => <Input {...p} {...campo('nueva', 'new-password')} />}</Campo>
      <Campo etiqueta="Repite la contraseña nueva" error={distintas ? 'Las contraseñas no coinciden.' : undefined}>{(p) => <Input {...p} {...campo('repetir', 'new-password')} />}</Campo>
      <Button type="submit" className="justify-self-start" disabled={cambio.isPending || distintas}>{cambio.isPending ? <Girando /> : <KeyRound />} Cambiar contraseña</Button>
    </form>
  )
}

/** Primer ingreso o clave restablecida: la temporal deja de servir. */
export default function CambiarClave() {
  const { usuario, salir } = useSesion()
  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <div className="grid w-full max-w-sm gap-6">
        <Logo />
        <div>
          <h1 className="text-2xl font-semibold">Crea tu propia contraseña</h1>
          <p className="mt-2 text-muted-foreground">Hola, {usuario?.nombres}. Ingresaste con una clave temporal: cámbiala por una que solo tú conozcas.</p>
        </div>
        <FormularioClave />
        <Button variant="link" className="justify-self-start px-0" onClick={() => void salir()}>Cerrar sesión</Button>
      </div>
    </main>
  )
}
