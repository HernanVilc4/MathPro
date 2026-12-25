import { Canvas, useThree } from '@react-three/fiber'
import { useTheme } from 'next-themes'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { BoxGeometry, Color, CylinderGeometry, DoubleSide, EdgesGeometry, LineSegments, PlaneGeometry, SphereGeometry, type BufferGeometry } from 'three'

import { Button } from '@/components/ui/button'

/** Three.js no entiende variables CSS: se leen del tema vigente. */
const TONOS = { tinta: '--primary', claro: '--primary', cubo: '--c3', tapa: '--card', corte: '--c2', suelo: '--portada-texto', fondo: '--portada' }
const leerTonos = () => {
  const estilo = getComputedStyle(document.documentElement)
  const tonos = Object.fromEntries(Object.entries(TONOS).map(([k, v]) => [k, new Color(estilo.getPropertyValue(v).trim())])) as Record<keyof typeof TONOS, Color>
  tonos.claro.lerp(tonos.fondo, 0.4)
  return tonos
}

export interface Pieza {
  forma:
    | { t: 'caja'; tam: [number, number, number] }
    /** Cilindro, cono, pirámide o su tronco. `lados` 4 da base cuadrada y los radios se miden al vértice. */
    | { t: 'tronco'; abajo: number; arriba: number; alto: number; lados: number }
    /** Parte de una esfera entre dos alturas medidas desde el centro. */
    | { t: 'casquete'; r: number; desde: number; hasta: number }
    | { t: 'plano'; lado: number }
  pos: [number, number, number]
  color: keyof typeof TONOS
  opacidad?: number
}

type Giro = [number, number]
const INICIAL: Giro = [0.42, -0.55]

function geometria({ forma: f }: Pieza): BufferGeometry {
  switch (f.t) {
    case 'caja': return new BoxGeometry(...f.tam)
    case 'tronco': return new CylinderGeometry(f.arriba, f.abajo, f.alto, f.lados).rotateY(f.lados === 4 ? Math.PI / 4 : 0)
    case 'casquete': {
      const [alto, bajo] = [Math.acos(f.hasta / f.r), Math.acos(f.desde / f.r)]
      return new SphereGeometry(f.r, 48, 24, 0, Math.PI * 2, alto, bajo - alto)
    }
    case 'plano': return new PlaneGeometry(f.lado, f.lado).rotateX(-Math.PI / 2)
  }
}

/** Lo lleno va macizo; lo que falta, transparente y con el borde a rayas. */
function Cuerpo({ pieza, tonos, raya }: { pieza: Pieza; tonos: ReturnType<typeof leerTonos>; raya: number }) {
  const clave = JSON.stringify(pieza.forma)
  // eslint-disable-next-line react-hooks/exhaustive-deps -- la clave resume la forma
  const [caras, aristas] = useMemo(() => { const g = geometria(pieza); return [g, new LineSegments(new EdgesGeometry(g, 25)).computeLineDistances().geometry] }, [clave])
  useEffect(() => () => { caras.dispose(); aristas.dispose() }, [caras, aristas])
  const opacidad = pieza.opacidad ?? 1
  return (
    <group position={pieza.pos}>
      <mesh geometry={caras} renderOrder={opacidad < 1 ? 1 : 0}>
        {pieza.color === 'tapa' || pieza.color === 'corte'
          ? <meshBasicMaterial color={tonos[pieza.color]} transparent={opacidad < 1} opacity={opacidad} depthWrite={opacidad === 1} side={DoubleSide} />
          : (
            <meshStandardMaterial
              color={tonos[pieza.color]} transparent={opacidad < 1} opacity={opacidad} depthWrite={opacidad === 1} side={DoubleSide}
              flatShading={pieza.forma.t === 'tronco' && pieza.forma.lados === 4} polygonOffset polygonOffsetFactor={1}
            />
          )}
      </mesh>
      <lineSegments geometry={aristas}>
        {pieza.color === 'corte' || pieza.color === 'suelo' ? <lineBasicMaterial color={tonos[pieza.color]} />
          : opacidad < 1 ? <lineDashedMaterial color={tonos.suelo} dashSize={raya} gapSize={raya * 0.7} />
            : <lineBasicMaterial color={tonos.tapa} />}
      </lineSegments>
    </group>
  )
}

/** El cuerpo ocupa el lienzo, sea cual sea su tamaño en pantalla. */
function Cuerpos({ piezas, planta, alto, giro, tonos }: { piezas: Pieza[]; planta: number; alto: number; giro: Giro; tonos: ReturnType<typeof leerTonos> }) {
  const { width, height } = useThree((s) => s.viewport)
  const diagonal = Math.hypot(planta, alto)
  return (
    <group rotation={[giro[0], giro[1], 0]} scale={Math.min(width / planta, height / diagonal) * 0.96}>
      {piezas.map((p, i) => <Cuerpo key={i} pieza={p} tonos={tonos} raya={diagonal / 45} />)}
    </group>
  )
}

let soporte: boolean | undefined
function hayWebGL() {
  if (soporte === undefined) {
    const gl = document.createElement('canvas').getContext('webgl2')
    soporte = !!gl
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  }
  return soporte
}

const PASO: Record<string, Giro> = { ArrowLeft: [0, -0.2], ArrowRight: [0, 0.2], ArrowUp: [-0.2, 0], ArrowDown: [0.2, 0] }

const DOS = 'grid grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)] items-center gap-3 @min-[54rem]:gap-8'

/** Escena que gira con el puntero, las flechas del teclado o los botones. Solo se redibuja cuando algo cambia. */
export default function Escena3D({ piezas, planta, alto, descripcion, alternativa, junto, vistas = [] }: {
  piezas: Pieza[]
  /** Diagonal de la base y altura: ajustan la escala para que quepa desde cualquier lado. */
  planta: number
  alto: number
  descripcion: string
  alternativa: ReactNode
  /** Dibujo plano que acompaña al cuerpo, a su derecha. */
  junto?: ReactNode
  vistas?: { texto: string; giro: Giro }[]
}) {
  const [giro, setGiro] = useState(INICIAL)
  const [tonos, setTonos] = useState(leerTonos)
  const { resolvedTheme } = useTheme()
  // La clase del tema se aplica después de este efecto; se lee en el cuadro siguiente.
  useEffect(() => {
    const cuadro = requestAnimationFrame(() => setTonos(leerTonos()))
    return () => cancelAnimationFrame(cuadro)
  }, [resolvedTheme])
  const anterior = useRef<{ x: number; y: number } | null>(null)
  if (!hayWebGL()) {
    return (
      <div className="grid w-full gap-2">
        <div className={junto ? DOS : undefined}>{alternativa}{junto}</div>
        <p className="text-center">Este equipo no puede mostrar la versión 3D; el dibujo y las medidas son los mismos.</p>
      </div>
    )
  }
  const girar = ([x, y]: Giro) => setGiro((g) => [Math.min(Math.PI / 2, Math.max(-Math.PI / 2, g[0] + x)), g[1] + y])
  const teclear = (e: KeyboardEvent) => {
    if (!PASO[e.key]) return
    e.preventDefault()
    girar(PASO[e.key])
  }
  const botones = [
    ['Girar a la izquierda', 'ArrowLeft', ArrowLeft], ['Girar hacia arriba', 'ArrowUp', ArrowUp],
    ['Girar hacia abajo', 'ArrowDown', ArrowDown], ['Girar a la derecha', 'ArrowRight', ArrowRight],
  ] as const
  return (
    <div className="grid w-full gap-3">
      <div className={junto ? DOS : undefined}>
        <div
          role="application" tabIndex={0} aria-label={`${descripcion} Gira el cuerpo con las flechas del teclado.`}
          className="h-64 cursor-grab @min-[54rem]:h-96 touch-none active:cursor-grabbing"
          onKeyDown={teclear}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); anterior.current = { x: e.clientX, y: e.clientY } }}
          onPointerMove={(e) => {
            if (!anterior.current) return
            girar([(e.clientY - anterior.current.y) * 0.01, (e.clientX - anterior.current.x) * 0.01])
            anterior.current = { x: e.clientX, y: e.clientY }
          }}
          onPointerUp={() => { anterior.current = null }}
          onPointerCancel={() => { anterior.current = null }}
        >
          {/* Proyección ortogonal: de frente, arriba y derecha coinciden con las vistas planas. */}
          <Canvas flat frameloop="demand" dpr={[1, 2]} orthographic camera={{ position: [0, 0, 10], zoom: 58 }} fallback={alternativa}>
            <ambientLight intensity={1.5} />
            <directionalLight position={[3, 5, 6]} intensity={2} />
            <directionalLight position={[-5, 2, -3]} intensity={0.7} />
            <Cuerpos piezas={piezas} planta={planta} alto={alto} giro={giro} tonos={tonos} />
          </Canvas>
        </div>
        {junto}
      </div>
      <div className="flex flex-wrap justify-center gap-1.5">
        {botones.map(([texto, tecla, Icono]) => (
          <Button key={tecla} variant="outline" size="icon" className="size-(--control) border-portada-texto text-portada-texto" aria-label={texto} title={texto} onClick={() => girar(PASO[tecla])}><Icono /></Button>
        ))}
        {vistas.map((v) => <Button key={v.texto} variant="outline" className="border-portada-texto text-portada-texto" onClick={() => setGiro(v.giro)}>{v.texto}</Button>)}
        <Button variant="outline" className="border-portada-texto text-portada-texto" onClick={() => setGiro(INICIAL)}><RotateCcw /> Restablecer vista</Button>
      </div>
    </div>
  )
}
