import { Canvas } from '@react-three/fiber'
import { useTheme } from 'next-themes'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { BoxGeometry, Color, CylinderGeometry, DoubleSide, EdgesGeometry, PlaneGeometry, SphereGeometry, type BufferGeometry } from 'three'

import { Button } from '@/components/ui/button'

/** Three.js no entiende variables CSS: se leen del tema vigente. */
const TONOS = { cuerpo: '--c3', claro: '--c3', corte: '--c1', plano: '--portada-texto', arista: '--portada-texto' }
const leerTonos = () => {
  const estilo = getComputedStyle(document.documentElement)
  const tonos = Object.fromEntries(Object.entries(TONOS).map(([k, v]) => [k, new Color(estilo.getPropertyValue(v).trim())])) as Record<keyof typeof TONOS, Color>
  tonos.claro.lerp(new Color('white'), 0.6)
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

function Cuerpo({ pieza, tonos }: { pieza: Pieza; tonos: ReturnType<typeof leerTonos> }) {
  const clave = JSON.stringify(pieza.forma)
  // eslint-disable-next-line react-hooks/exhaustive-deps -- la clave resume la forma
  const [caras, aristas] = useMemo(() => { const g = geometria(pieza); return [g, new EdgesGeometry(g, 25)] }, [clave])
  useEffect(() => () => { caras.dispose(); aristas.dispose() }, [caras, aristas])
  const opacidad = pieza.opacidad ?? 1
  return (
    <group position={pieza.pos}>
      <mesh geometry={caras} renderOrder={opacidad < 1 ? 1 : 0}>
        <meshStandardMaterial
          color={tonos[pieza.color]} transparent={opacidad < 1} opacity={opacidad} depthWrite={opacidad === 1} side={DoubleSide}
          flatShading={pieza.forma.t === 'tronco' && pieza.forma.lados === 4} polygonOffset polygonOffsetFactor={1}
        />
      </mesh>
      <lineSegments geometry={aristas}><lineBasicMaterial color={tonos.arista} /></lineSegments>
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

/** Escena que gira con el puntero, las flechas del teclado o los botones. Solo se redibuja cuando algo cambia. */
export default function Escena3D({ piezas, tamano, descripcion, alternativa, vistas = [] }: {
  piezas: Pieza[]
  /** Diagonal del cuerpo: ajusta la escala para que siempre quepa. */
  tamano: number
  descripcion: string
  alternativa: ReactNode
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
        {alternativa}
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
    <div className="grid w-full gap-2">
      <div
        role="application" tabIndex={0} aria-label={`${descripcion} Gira el cuerpo con las flechas del teclado.`}
        className="h-72 cursor-grab touch-none active:cursor-grabbing"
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
        <Canvas frameloop="demand" dpr={[1, 2]} orthographic camera={{ position: [0, 0, 10], zoom: 58 }} fallback={alternativa}>
          <ambientLight intensity={1.5} />
          <directionalLight position={[3, 5, 6]} intensity={2} />
          <directionalLight position={[-5, 2, -3]} intensity={0.7} />
          <group rotation={[giro[0], giro[1], 0]} scale={4.5 / tamano}>
            {piezas.map((p, i) => <Cuerpo key={i} pieza={p} tonos={tonos} />)}
          </group>
        </Canvas>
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
