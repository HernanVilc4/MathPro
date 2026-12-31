import { Copy, MessageCircle, Printer, Sparkles } from 'lucide-react'
import { useState, type ComponentProps, type ReactNode } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { DialogFooter } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Ventana } from '@/comun/Editor'
import { Hoja } from '@/comun/HojaClaves'
import { Texto } from '@/comun/Texto'
import { Campo } from '@/comun/bloques'
import { Girando } from '@/comun/estados'
import { useUsuario } from '@/comun/sesion'
import { api } from '@/lib/api'
import { useAccion } from '@/lib/datos'
import type { DatosVisual } from '@/lib/tipos'
import { Visual } from '@/visuales/Visual'

type Boton = Pick<ComponentProps<typeof Button>, 'className' | 'size' | 'variant' | 'disabled' | 'aria-label'>

/** Un botón que pide un texto a la IA y lo abre en una ventana. Sin IA configurada no aparece. */
function PedirIA<R>({ texto, titulo, aviso, ruta, cuerpo, children, disabled, ...boton }: { texto: string; titulo: string; aviso: string; ruta: string; cuerpo?: object; children: (r: R) => ReactNode } & Boton) {
  const { tutor_ia } = useUsuario()
  const pedir = useAccion(() => api.post<R>(ruta, cuerpo))
  if (!tutor_ia) return null
  return (
    <>
      <Button variant="outline" {...boton} disabled={disabled || pedir.isPending} onClick={() => pedir.mutate()}>{pedir.isPending ? <Girando /> : <Sparkles />} {pedir.isPending ? 'Escribiendo…' : texto}</Button>
      {pedir.data && <Ventana ancha titulo={titulo} descripcion={aviso} alCerrar={pedir.reset}>{children(pedir.data)}</Ventana>}
    </>
  )
}

/** Sin los signos de formato, para pegarlo en cualquier lugar. */
const copiar = (texto: string) => void navigator.clipboard.writeText(texto.replaceAll('**', '')).then(() => toast.success('Texto copiado'), () => toast.error('Cópialo a mano: el navegador no dio permiso.'))
const Copiar = ({ texto }: { texto: string }) => <Button variant="outline" onClick={() => copiar(texto)}><Copy /> Copiar</Button>
const AVISO = 'Lo escribió la IA con los datos de MathPro y puede equivocarse. No se guarda: cópialo si te sirve.'

/** `ruta`: el resumen de un estudiante o el del salón. */
export function ResumenIA({ ruta, titulo, texto, ...boton }: { ruta: string; titulo: string; texto: string } & Boton) {
  return (
    <PedirIA<{ texto: string }> texto={texto} titulo={titulo} aviso={AVISO} ruta={ruta} {...boton}>
      {(r) => <><Texto>{r.texto}</Texto><DialogFooter><Copiar texto={r.texto} /></DialogFooter></>}
    </PedirIA>
  )
}

/** `children`: otros botones del pie. Sin `numero` no se ofrece WhatsApp. */
export function Mensaje({ inicial, numero, children }: { inicial: string; numero: string; children?: ReactNode }) {
  const [texto, setTexto] = useState(inicial)
  return (
    <>
      <Campo etiqueta="Mensaje">{(p) => <Textarea {...p} rows={9} value={texto} onChange={(e) => setTexto(e.target.value)} />}</Campo>
      <DialogFooter>
        <Copiar texto={texto} />
        {children}
        {numero && <Button asChild><a href={`https://wa.me/51${numero}?text=${encodeURIComponent(texto)}`} target="_blank" rel="noreferrer" aria-label="Abrir en WhatsApp, en otra pestaña"><MessageCircle /> Abrir en WhatsApp</a></Button>}
      </DialogFooter>
    </>
  )
}

export function MensajeIA({ estudiante, nombre, numero, alerta, ...boton }: { estudiante: number; nombre: string; numero: string; alerta?: number } & Boton) {
  return (
    <PedirIA<{ texto: string }>
      texto="Redactar mensaje" titulo="Mensaje para el apoderado" aviso="Lo escribió la IA: léelo y cambia lo que quieras. Nada se envía hasta que tú lo hagas en WhatsApp."
      ruta={`/estudiantes/${estudiante}/mensaje-ia`} cuerpo={alerta ? { alerta } : {}} aria-label={`Redactar mensaje para el apoderado de ${nombre}`} {...boton}
    >
      {(r) => <Mensaje inicial={r.texto} numero={numero} />}
    </PedirIA>
  )
}

interface Clase { texto: string; ejercicios: { enunciado: string; visual: DatosVisual | null; alternativas: { texto: string; visual: DatosVisual | null }[]; respuesta: string; procedimiento: string[] }[] }

const Ejercicios = ({ de }: { de: Clase['ejercicios'] }) => (
  <ol className="grid gap-5">
    {de.map((e, i) => (
      <li key={i} className="grid break-inside-avoid gap-2">
        <div className="flex gap-2"><strong>{i + 1}.</strong><Texto className="min-w-0 flex-1">{e.enunciado}</Texto></div>
        {e.visual && <Visual datos={e.visual} className="max-w-100" />}
        {e.alternativas.length > 0 && <ul className="grid grid-cols-2 gap-x-5 gap-y-1.5">{e.alternativas.map((a, j) => <li key={j}><strong>{'ABCD'[j]})</strong> <Texto linea>{a.texto}</Texto>{a.visual && <Visual datos={a.visual} />}</li>)}</ul>}
      </li>
    ))}
  </ol>
)
const Respuestas = ({ de }: { de: Clase['ejercicios'] }) => (
  <ol className="grid gap-3">
    {de.map((e, i) => <li key={i} className="break-inside-avoid"><strong>{i + 1}.</strong> <Texto linea className="font-bold">{e.respuesta}</Texto><ul className="grid gap-1 pl-5">{e.procedimiento.map((p, j) => <li key={j}><Texto linea>{p}</Texto></li>)}</ul></li>)}
  </ol>
)

/** Al imprimir se quita el modo oscuro un momento: sus figuras claras no se verían en papel. */
function imprimir() {
  const raiz = document.documentElement
  const oscuro = raiz.classList.contains('dark')
  raiz.classList.remove('dark')
  window.print()
  if (oscuro) raiz.classList.add('dark')
}

export function ClaseIA({ desempeno, nombre, estudiantes, ...boton }: { desempeno: string; nombre: string; estudiantes: number[] } & Boton) {
  return (
    <PedirIA<Clase>
      texto="Preparar clase" titulo={`Clase de refuerzo: ${nombre}`} aviso="La sesión la escribió la IA y puede equivocarse: léela antes de usarla. Los ejercicios salen de las plantillas comprobadas de MathPro."
      ruta="/grupos/clase-ia" cuerpo={{ desempeno, estudiantes }} {...boton}
    >
      {(r) => (
        <>
          <Texto>{r.texto}</Texto>
          <h3 className="border-t-3 pt-4 text-lg font-extrabold">Ficha para los estudiantes</h3>
          <Ejercicios de={r.ejercicios} />
          <details className="border-t"><summary className="flex min-h-11 cursor-pointer items-center font-bold">Ver respuestas</summary><Respuestas de={r.ejercicios} /></details>
          <Hoja>
            <h1 className="mb-3 text-xl font-extrabold">{`Clase de refuerzo: ${nombre}`}</h1><Texto>{r.texto}</Texto>
            <section className="break-before-page"><h1 className="mb-3 text-xl font-extrabold">{nombre}</h1><p className="mb-5">Nombre: ______________________________ Fecha: ______________</p><Ejercicios de={r.ejercicios} /></section>
            <section className="break-before-page"><h1 className="mb-3 text-xl font-extrabold">Respuestas, solo para el docente</h1><Respuestas de={r.ejercicios} /></section>
          </Hoja>
          <DialogFooter><Copiar texto={r.texto} /><Button onClick={imprimir}><Printer /> Imprimir clase y ficha</Button></DialogFooter>
        </>
      )}
    </PedirIA>
  )
}
