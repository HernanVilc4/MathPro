import { Canvas } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { BoxGeometry, CylinderGeometry, DoubleSide, EdgesGeometry, Shape, ShapeGeometry, SphereGeometry, type BufferGeometry } from 'three'

export interface Cuerpo {
  g: 'caja' | 'cilindro' | 'esfera' | 'triangulo' | 'disco'
  /** caja: ancho, alto, fondo. cilindro: radio de abajo, alto, radio de arriba, inicio, ángulo. esfera: radio, inicio, ángulo. triangulo: base, alto. disco: radio. */
  m: number[]
  p?: [number, number, number]
  c: string
  o?: number
}
export interface PropsMundo { cuerpos: Cuerpo[]; tam: number; giro: [number, number]; dice: string }

function forma(g: Cuerpo['g'], m: number[]): BufferGeometry {
  if (g === 'caja') return new BoxGeometry(m[0], m[1], m[2])
  if (g === 'cilindro') return new CylinderGeometry(m[2] ?? m[0], m[0], m[1], 48, 1, false, m[3] ?? 0, m[4] ?? Math.PI * 2)
  if (g === 'esfera') return new SphereGeometry(m[0], 40, 24, m[1] ?? 0, m[2] ?? Math.PI * 2)
  const s = new Shape()
  if (g === 'triangulo') { s.moveTo(-m[0] / 2, -m[1] / 2); s.lineTo(m[0] / 2, -m[1] / 2); s.lineTo(0, m[1] / 2); s.closePath() } else s.absarc(0, 0, m[0], 0, Math.PI * 2)
  return new ShapeGeometry(s, 40)
}
function Pieza({ q }: { q: Cuerpo }) {
  const clave = q.m.join()
  // eslint-disable-next-line react-hooks/exhaustive-deps -- la clave resume las medidas
  const [caras, aristas] = useMemo(() => { const f = forma(q.g, q.m); return [f, new EdgesGeometry(f, 30)] }, [q.g, clave])
  useEffect(() => () => { caras.dispose(); aristas.dispose() }, [caras, aristas])
  const o = q.o ?? 1
  return (
    <group position={q.p ?? [0, 0, 0]}>
      <mesh geometry={caras} renderOrder={o < 1 ? 1 : 0}><meshStandardMaterial color={q.c} transparent={o < 1} opacity={o} depthWrite={o === 1} side={DoubleSide} polygonOffset polygonOffsetFactor={1} /></mesh>
      <lineSegments geometry={aristas}><lineBasicMaterial color="#10262b" transparent={o < 1} opacity={o < 1 ? 0.7 : 1} /></lineSegments>
    </group>
  )
}
let soporte: boolean | undefined
function hayWebGL() {
  if (soporte === undefined) { const gl = document.createElement('canvas').getContext('webgl2'); soporte = !!gl; gl?.getExtension('WEBGL_lose_context')?.loseContext() }
  return soporte
}

/** Escena 3D que sigue el giro de la explicación y también se puede arrastrar con el dedo o las flechas. */
export default function Mundo({ cuerpos, tam, giro, dice }: PropsMundo) {
  const [mio, setMio] = useState<[number, number]>([0, 0])
  const ant = useRef<{ x: number; y: number } | null>(null)
  const [gx, gy] = giro
  useEffect(() => setMio([0, 0]), [gx, gy]) // «De frente» debe verse de frente aunque antes se haya girado con el dedo
  if (!hayWebGL()) return <p className="grid h-72 w-full place-items-center p-6 text-center text-lg">{dice} Este equipo no puede mostrar el dibujo en 3D, pero puedes seguir con la explicación.</p>
  const sumar = (x: number, y: number) => setMio((g) => [Math.max(-1.6, Math.min(1.6, g[0] + x)), g[1] + y])
  return (
    <div
      role="application" tabIndex={0} aria-label={`${dice} Arrastra o usa las flechas para girarlo.`} onDoubleClick={() => setMio([0, 0])}
      className="h-72 w-full cursor-grab touch-pan-y active:cursor-grabbing sm:h-80"
      onKeyDown={(e) => { const d = { ArrowLeft: [0, -0.2], ArrowRight: [0, 0.2], ArrowUp: [-0.2, 0], ArrowDown: [0.2, 0] }[e.key]; if (d) { e.preventDefault(); sumar(d[0], d[1]) } }}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); ant.current = { x: e.clientX, y: e.clientY } }}
      onPointerMove={(e) => { if (!ant.current) return; sumar((e.clientY - ant.current.y) * 0.01, (e.clientX - ant.current.x) * 0.01); ant.current = { x: e.clientX, y: e.clientY } }}
      onPointerUp={() => { ant.current = null }} onPointerCancel={() => { ant.current = null }}
    >
      <Canvas frameloop="demand" dpr={[1, 2]} orthographic camera={{ position: [0, 0, 20], zoom: 58 }}>
        <ambientLight intensity={1.7} /><directionalLight position={[3, 5, 6]} intensity={2} /><directionalLight position={[-5, 2, -3]} intensity={0.8} />
        <group rotation={[giro[0] + mio[0], giro[1] + mio[1], 0]} scale={4.6 / tam}>{cuerpos.map((q, i) => <Pieza key={i} q={q} />)}</group>
      </Canvas>
    </div>
  )
}
