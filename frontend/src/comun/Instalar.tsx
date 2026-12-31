import { Smartphone } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Ventana } from './Editor'

interface Pedido extends Event { prompt: () => Promise<unknown> }
// El navegador lo ofrece una sola vez, al cargar la página y antes de que exista el botón.
let pedido: Pedido | null = null
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); pedido = e as Pedido })

/** Pone MathPro en la pantalla de inicio. Donde el navegador no deja hacerlo con un botón (iPhone), explica los pasos. */
export function Instalar() {
  const [ayuda, setAyuda] = useState(false)
  if (window.matchMedia('(display-mode: standalone)').matches || 'standalone' in navigator && navigator.standalone) return null
  const instalar = () => {
    if (!pedido) return setAyuda(true)
    void pedido.prompt()
    pedido = null
  }
  return (
    <>
      <Button variant="outline" className="h-13 text-base" onClick={instalar}><Smartphone /> Instalar en mi celular</Button>
      {ayuda && (
        <Ventana titulo="Instalar en mi celular" descripcion="Tendrás el ícono de MathPro junto a tus demás aplicaciones. Es la misma página y necesita internet." alCerrar={() => setAyuda(false)}>
          <dl className="grid gap-3">
            <div><dt className="font-bold">Android, con Chrome</dt><dd>Toca el menú de tres puntos y elige «Agregar a la pantalla principal».</dd></div>
            <div><dt className="font-bold">iPhone, con Safari</dt><dd>Toca Compartir y elige «Agregar a inicio».</dd></div>
          </dl>
        </Ventana>
      )}
    </>
  )
}
