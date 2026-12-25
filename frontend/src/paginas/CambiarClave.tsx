import { ArrowRight } from 'lucide-react'
import { useState, type ChangeEvent, type FormEvent } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Campo } from '@/comun/bloques'
import { Girando } from '@/comun/estados'
import { useSesion } from '@/comun/sesion'
import { api } from '@/lib/api'
import { useAccion } from '@/lib/datos'
import type { Usuario } from '@/lib/tipos'
import { Entrada, H1 } from './Ingreso'

/** `principal`: es lo único que toca hacer en la página. En las cuentas del personal el botón va relleno, como en su diseño. */
export function FormularioClave({ principal }: { principal?: boolean }) {
  const { entrar, usuario } = useSesion()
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
      <Campo etiqueta="Contraseña actual" error={cambio.error?.campos.actual} ayuda={principal && 'La clave temporal que te entregaron.'}>{(p) => <Input {...p} {...campo('actual', 'current-password')} />}</Campo>
      <Campo etiqueta="Contraseña nueva" error={cambio.error?.campos.nueva} ayuda="Al menos 8 caracteres. Evita tu nombre y claves comunes.">{(p) => <Input {...p} {...campo('nueva', 'new-password')} />}</Campo>
      <Campo etiqueta="Repite la contraseña nueva" error={distintas ? 'Las contraseñas no coinciden.' : undefined}>{(p) => <Input {...p} {...campo('repetir', 'new-password')} />}</Campo>
      <Button type="submit" size={principal ? 'lg' : 'default'} variant={principal || usuario?.rol !== 'estudiante' ? 'default' : 'outline'} className={principal ? 'mt-1 h-15 justify-between' : 'justify-self-start'} disabled={cambio.isPending || distintas}>{cambio.isPending && <Girando />}{principal ? <>Guardar y entrar <ArrowRight className="size-6" /></> : ' Cambiar contraseña'}</Button>
    </form>
  )
}

/** Primer ingreso o clave restablecida: la temporal deja de servir. */
export default function CambiarClave() {
  const { usuario, salir } = useSesion()
  return (
    <Entrada>
      <div className="self-center">
      <h1 className={`${H1} mb-3`}>Crea tu propia contraseña</h1>
      <p className="mb-5.5 text-[1.06rem] leading-relaxed">Hola, {usuario?.nombres}. Ingresaste con una clave temporal: cámbiala por una que solo tú conozcas.</p>
      <FormularioClave principal />
      <Button variant="link" className="mt-2 px-0 text-base font-semibold text-foreground" onClick={() => void salir()}>Cerrar sesión</Button>
      </div>
    </Entrada>
  )
}
