import type { ReactNode } from 'react'

/** Piezas del avatar. Cada dibujo es propio y usa `var(--av)` como color del cuerpo. */
const T = '#10262b'
const linea = { stroke: T, strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
const trazo = { ...linea, fill: 'none' } as const
const cuerpo = { ...linea, fill: 'var(--av)' } as const

/** `indigo` es el nombre guardado en la base desde la primera versión; hoy se ve maíz. */
export const COLORES_AVATAR: Record<string, string> = {
  indigo: '#ffc02e', turquesa: '#58c8d8', verde: '#a6d67a', naranja: '#f59e4b', rosa: '#ff8fb5', morado: '#b79ceb', rojo: '#f0736b', gris: '#a5b8bb',
  celeste: '#8fc7ff', menta: '#7fe0be', lima: '#d9e84a', crema: '#ffe7b8',
}

const regular = (lados: number, r: number, giro = -90) =>
  Array.from({ length: lados }, (_, i) => {
    const a = ((giro + (360 / lados) * i) * Math.PI) / 180
    return `${(50 + r * Math.cos(a)).toFixed(1)},${(53 + r * Math.sin(a)).toFixed(1)}`
  }).join(' ')
const puntas = (n: number, cx: number, cy: number, fuera: number, dentro: number) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const a = ((-90 + (180 / n) * i) * Math.PI) / 180
    const r = i % 2 ? dentro : fuera
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`
  }).join(' ')

export const FIGURAS: Record<string, ReactNode> = {
  circulo: <circle cx="50" cy="53" r="36" {...cuerpo} />,
  cuadrado: <rect x="17" y="20" width="66" height="66" {...cuerpo} />,
  triangulo: <polygon points="50,11 93,87 7,87" {...cuerpo} />,
  trapecio: <polygon points="30,19 70,19 91,86 9,86" {...cuerpo} />,
  pentagono: <polygon points={regular(5, 41)} {...cuerpo} />,
  corazon: <path d="M50 91C20 67 11 53 11 38 11 23 22 16 32 16 41 16 47 21 50 28 53 21 59 16 68 16 78 16 89 23 89 38 89 53 80 67 50 91z" {...cuerpo} />,
  hexagono: <polygon points={regular(6, 40)} {...cuerpo} />,
  nube: <path d="M27 85A17 17 0 0 1 20 52 19 19 0 0 1 33 27 22 22 0 0 1 69 28 18 18 0 0 1 81 52 17 17 0 0 1 74 85z" {...cuerpo} />,
  estrella: <polygon points={puntas(5, 50, 54, 45, 28)} {...cuerpo} />,
  flor: <g {...cuerpo}>{regular(8, 27).split(' ').map((p) => <circle key={p} cx={p.split(',')[0]} cy={p.split(',')[1]} r="13" />)}<circle cx="50" cy="53" r="28" stroke="none" /></g>,
  rombo: <polygon points="50,10 90,53 50,96 10,53" {...cuerpo} />,
  cubo: <g {...cuerpo}><path d="M17 28h62v60H17z" /><path d="M17 28l12-13h62L79 28z" /><path d="M17 28l12-13h62L79 28z" fill="#fff" fillOpacity=".45" /><path d="M79 28l12-13v60L79 88z" /><path d="M79 28l12-13v60L79 88z" fill={T} fillOpacity=".28" /></g>,
  octagono: <polygon points={regular(8, 40, -67.5)} {...cuerpo} />,
  cilindro: <g {...cuerpo}><path d="M16 24v54c0 6 15 11 34 11s34-5 34-11V24z" /><ellipse cx="50" cy="24" rx="34" ry="10" /><ellipse cx="50" cy="24" rx="34" ry="10" fill="#fff" fillOpacity=".45" /></g>,
  cono: <g {...cuerpo}><path d="M50 9L10 79c0 6 18 11 40 11s40-5 40-11z" /><path d="M50 9l40 70c0 5-13 9-30 10z" fill={T} fillOpacity=".18" stroke="none" /></g>,
}

const ojos = <g fill={T}><rect x="35" y="48" width="7" height="9" /><rect x="58" y="48" width="7" height="9" /></g>
const bocaAbierta = <g><path d="M38 62h24a12 12 0 0 1-24 0z" {...linea} fill="#7a1036" /><path d="M43 71q7-5 14 0-7 5-14 0z" fill="#ff8fb5" /></g>
export const ROSTROS: Record<string, ReactNode> = {
  alegre: <g>{ojos}<path d="M40 64q10 10 20 0" {...trazo} /></g>,
  guino: <g><rect x="35" y="48" width="7" height="9" fill={T} /><path d="M56 53q5-5 10 0" {...trazo} /><path d="M41 65q11 8 18-3" {...trazo} /></g>,
  risa: <g><path d="M32 54l6-6 6 6M56 54l6-6 6 6" {...trazo} />{bocaAbierta}</g>,
  calma: <g><path d="M33 52q5 5 10 0M57 52q5 5 10 0" {...trazo} /><path d="M44 66q6 4 12 0" {...trazo} /></g>,
  curioso: <g><circle cx="38" cy="52" r="8" {...linea} fill="#fff" /><circle cx="62" cy="52" r="8" {...linea} fill="#fff" /><circle cx="40" cy="50" r="3.4" fill={T} /><circle cx="64" cy="50" r="3.4" fill={T} /><path d="M44 68h12" {...trazo} /></g>,
  lengua: <g>{ojos}<path d="M50 68h9v5a4.5 4.5 0 0 1-9 0z" {...linea} fill="#ff8fb5" /><path d="M39 64q11 8 22 1" {...trazo} /></g>,
  sorpresa: <g fill={T}><circle cx="38" cy="51" r="5" /><circle cx="62" cy="51" r="5" /><path d="M33 40l8-2M67 40l-8-2" {...trazo} /><ellipse cx="50" cy="69" rx="5" ry="6.5" /></g>,
  tierno: <g><g fill={T}><circle cx="37" cy="52" r="6.5" /><circle cx="63" cy="52" r="6.5" /></g><g fill="#fff"><circle cx="39" cy="50" r="2.2" /><circle cx="65" cy="50" r="2.2" /></g><g fill="#e0457f" fillOpacity=".55"><ellipse cx="29" cy="62" rx="5" ry="3" /><ellipse cx="71" cy="62" rx="5" ry="3" /></g><path d="M44 63q3 4 6 0 3 4 6 0" {...trazo} /></g>,
  travieso: <g>{ojos}<path d="M31 41l12 4M69 41l-12 4" {...trazo} /><path d="M39 65q12 11 22-3" {...trazo} /></g>,
  asombro: <g><g fill="#fff" stroke={T} strokeWidth="2.5" strokeLinejoin="round"><polygon points={puntas(5, 37, 52, 10, 4.5)} /><polygon points={puntas(5, 63, 52, 10, 4.5)} /></g>{bocaAbierta}</g>,
}

const CARMIN = '#a3154a'
const MAIZ = '#ffc02e'
const PETRO = '#0a6675'
export const ACCESORIOS: Record<string, ReactNode> = {
  ninguno: null,
  vincha: <g><path d="M19 32q31-12 62 0v10q-31-12-62 0z" {...linea} fill={CARMIN} /><path d="M27 37l5-6 5 4 5-6 5 5 6-0 5-5 5 6 5-4 5 6" fill="none" stroke={MAIZ} strokeWidth="2.5" /></g>,
  lentes: <g {...linea} fill="#fff" fillOpacity=".55"><rect x="29" y="44" width="17" height="16" /><rect x="54" y="44" width="17" height="16" /><path d="M46 50h8M29 49l-8-3M71 49l8-3" /></g>,
  gorra: <g {...linea} fill={PETRO}><path d="M24 37a26 23 0 0 1 52 0z" /><path d="M70 31h20q3 6-4 6H70z" fill={MAIZ} /><circle cx="50" cy="14" r="3" fill={MAIZ} /></g>,
  audifonos: <g><path d="M17 52a33 36 0 0 1 66 0" {...trazo} strokeWidth="8" /><path d="M17 52a33 36 0 0 1 66 0" fill="none" stroke={CARMIN} strokeWidth="3" /><g {...linea} fill={MAIZ}><rect x="9" y="47" width="13" height="21" /><rect x="78" y="47" width="13" height="21" /></g></g>,
  lazo: <g {...linea} fill="#ff5c93"><path d="M66 22L47 11v24z" /><path d="M66 22l19-11v24z" /><rect x="61" y="16" width="10" height="12" fill={CARMIN} /></g>,
  chullo: (
    <g>
      <path d="M22 41C22 7 78 7 78 41l7 25-12-9V41H27v16l-12 9z" {...linea} fill={CARMIN} />
      <path d="M25 36l6-7 6 7 6-7 6 7 6-7 6 7 6-7 6 7" fill="none" stroke={MAIZ} strokeWidth="3" /><path d="M31 23h38" stroke="#58c8d8" strokeWidth="3" />
      <circle cx="50" cy="11" r="6" {...linea} fill={MAIZ} /><g fill={MAIZ}><circle cx="16" cy="68" r="4" /><circle cx="84" cy="68" r="4" /></g>
    </g>
  ),
  sol: <g><path d="M23 42h54v8h-3v7h-4v5H57v-4h-4v-6h-6v6h-4v4H30v-5h-4v-7h-3z" fill={T} /><path d="M31 46h5v4h-5zM57 46h5v4h-5z" fill="#fff" /></g>,
  birrete: <g {...linea} fill={CARMIN}><path d="M29 30v13q21 9 42 0V30z" /><path d="M50 9l44 17-44 17L6 26z" /><path d="M86 29v18" stroke={MAIZ} /><circle cx="86" cy="50" r="4" fill={MAIZ} /></g>,
  sombrero: <g {...linea} fill="#f3d28a"><path d="M31 32V16q19-10 38 0v16z" /><path d="M31 24h38v8H31z" fill={T} /><path d="M6 34q44-14 88 0-44 12-88 0z" /></g>,
  boina: <g {...linea} fill={PETRO}><path d="M18 34C10 18 40 10 58 11c22 1 34 12 28 21-14 8-52 10-68 2z" /><path d="M53 11l3-7" /></g>,
  cantuta: <g><path d="M52 6Q68 0 84 10" {...trazo} stroke="#3f7a2a" strokeWidth="4" /><g {...linea} strokeWidth="2.5"><path d="M59 6h8l1 17 6 7-7-1-4 4-4-4-7 1 6-7z" fill="#e0245e" /><path d="M76 8h8l1 19 6 7-7-1-4 4-4-4-7 1 6-7z" fill={MAIZ} /></g></g>,
  antenas: <g><path d="M43 33Q38 14 27 9M57 33Q62 14 73 9" {...trazo} /><g {...linea} fill="#7fe0be"><circle cx="26" cy="8" r="5" /><circle cx="74" cy="8" r="5" /></g></g>,
  corona: <g><path d="M24 38L19 12l16 12L50 6l15 18 16-12-5 26z" {...linea} fill={MAIZ} /><g fill={CARMIN}><circle cx="50" cy="29" r="3.5" /><circle cx="35" cy="31" r="2.5" /><circle cx="65" cy="31" r="2.5" /></g></g>,
  mago: <g><path d="M50-6l22 40H28z" {...linea} fill="#07424d" /><path d="M14 35q36-11 72 0-36 11-72 0z" {...linea} fill="#07424d" /><polygon points={puntas(5, 55, 23, 5.5, 2.4)} fill={MAIZ} /><path d="M41 21h9M44 21v8M48 21v8" stroke="#58c8d8" strokeWidth="2" /></g>,
  casco: <g><circle cx="50" cy="51" r="46" {...linea} fill="#d8f3f7" fillOpacity=".16" /><path d="M20 28q8-13 22-17" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" /><path d="M22 86h56v11H22z" {...linea} fill="#e6edec" /><rect x="44" y="89" width="12" height="5" fill={CARMIN} /></g>,
}

/** Los compañeros se dibujan en una caja de 40 por 40, apoyados en y = 38. */
const L2 = { stroke: T, strokeWidth: 2, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
const ojo = (x: number, y: number) => <g key={x}><rect x={x} y={y} width="3" height="4" fill={T} stroke="none" /></g>
export const COMPANEROS: Record<string, ReactNode> = {
  ninguno: null,
  lapiz: <g {...L2}><path d="M12 14L20 2l8 12v20H12z" fill={MAIZ} /><path d="M12 14L20 2l8 12q-4 3-8 0-4 3-8 0z" fill="#ffe7b8" /><path d="M17.5 6L20 2l2.5 4z" fill={T} /><path d="M12 31h16v7H12z" fill="#ff8fb5" />{ojo(15, 20)}{ojo(22, 20)}<path d="M17 26q3 3 6 0" fill="none" /></g>,
  cuy: <g {...L2}><path d="M3 37C1 22 10 13 22 13c10 0 16 7 16 15 0 5-3 9-6 9z" fill="#c9772b" /><path d="M10 37c-1-9 3-20 9-24 5 0 5 4 4 10-1 5-1 10 0 14z" fill="#fff" stroke="none" /><path d="M3 37C1 22 10 13 22 13c10 0 16 7 16 15 0 5-3 9-6 9z" fill="none" /><circle cx="24" cy="15" r="4" fill="#ff8fb5" />{ojo(29, 21)}<path d="M37 26h-3M34 31l-4 1" /></g>,
  dado: <g {...L2}><path d="M4 14h24v24H4z" fill="#fff" /><path d="M4 14l8-9h24l-8 9z" fill="#e6edec" /><path d="M28 14l8-9v24l-8 9z" fill="#b7c6c6" /><g fill={CARMIN} stroke="none"><circle cx="10" cy="20" r="2.3" /><circle cx="22" cy="20" r="2.3" /><circle cx="16" cy="26" r="2.3" /><circle cx="10" cy="32" r="2.3" /><circle cx="22" cy="32" r="2.3" /></g></g>,
  gato: <g {...L2}><path d="M7 38C3 26 5 14 5 5l9 6h12l9-6c0 9 2 21-2 33z" fill="#f59e4b" /><path d="M16 11v5M20 11v7M24 11v5" />{ojo(12, 20)}{ojo(25, 20)}<path d="M18 26h4l-2 2zM20 28q-3 4-6 1M20 28q3 4 6 1M3 25l6 1M37 25l-6 1" fill="none" /></g>,
  cactus: <g {...L2}><path d="M15 28V11a5 5 0 0 1 10 0v17z" fill="#5fae4b" /><path d="M15 22H9a4 4 0 0 1-4-4v-4h5v3h5zM25 19h5v-6h5v7a4 4 0 0 1-4 4h-6z" fill="#5fae4b" /><path d="M10 28h20l-3 10H13z" fill={CARMIN} /><path d="M11 32h18" stroke={MAIZ} /><circle cx="20" cy="5" r="3" fill="#ff5c93" />{ojo(16, 14)}{ojo(21, 14)}</g>,
  escuadra: <g {...L2}><path d="M4 38V3l34 35z" fill="#58c8d8" /><path d="M11 31V20l11 11z" fill="#fff" /><path d="M4 12h3M4 18h3M4 24h3M4 30h3" /></g>,
  llama: <g {...L2}><path d="M7 38V21h15V9l-1-6 4 2 3-2 1 5h7v6h-6v24h-5v-9H13v9z" fill="#fff6e0" /><path d="M9 21h11v8H9z" fill={CARMIN} /><path d="M9 25h11" stroke={MAIZ} /><path d="M22 17h7" stroke="#e0457f" />{ojo(27, 8)}</g>,
  buho: <g {...L2}><path d="M7 38V6l7 5q6-3 12 0l7-5v32z" fill="#a8763e" /><path d="M13 38V28q7-6 14 0v10z" fill="#ffe7b8" /><circle cx="14" cy="18" r="6" fill="#fff" /><circle cx="26" cy="18" r="6" fill="#fff" /><path d="M18 22h4l-2 4z" fill={MAIZ} /><g fill={T} stroke="none"><circle cx="15" cy="18" r="2.6" /><circle cx="25" cy="18" r="2.6" /></g><path d="M16 33l2 2 2-2 2 2 2-2" fill="none" /></g>,
  calculadora: <g {...L2}><path d="M7 4h26v34H7z" fill={PETRO} /><path d="M11 8h18v9H11z" fill="#d9e84a" />{ojo(15, 10)}{ojo(22, 10)}<g fill="#fff" stroke="none"><path d="M11 21h4v4h-4zM18 21h4v4h-4zM11 28h4v4h-4zM18 28h4v4h-4z" /><path d="M25 21h4v4h-4zM25 28h4v4h-4z" fill={MAIZ} /></g></g>,
  robot: <g {...L2}><path d="M20 10V5" /><circle cx="20" cy="4" r="2.5" fill="#f0736b" /><path d="M6 10h28v19H6z" fill="#58c8d8" /><path d="M10 14h20v8H10z" fill={T} /><g fill={MAIZ} stroke="none"><path d="M14 16h4v4h-4zM22 16h4v4h-4z" /></g><path d="M14 26h12M12 29v9M28 29v9M8 38h8M24 38h8M6 17H2M34 17h4" fill="none" /></g>,
  condor: <g {...L2}><path d="M1 13q9-3 14 6h10q5-9 14-6-1 8-7 11l2 1-6 5h-3l3 8h-16l3-8h-3l-6-5 2-1Q2 21 1 13z" fill="#2b3a3f" /><path d="M13 19h14v5H13z" fill="#fff" /><path d="M15 19v-8a5 5 0 0 1 10 0v8z" fill="#f2a5a0" /><path d="M18.5 13h3L20 17z" fill={MAIZ} /><path d="M17 5h6v3h-6z" fill={CARMIN} />{ojo(16, 10)}{ojo(21, 10)}</g>,
}

/** Fondos de 160 por 120. */
const veces = <R,>(n: number, f: (i: number) => R) => Array.from({ length: n }, (_, i) => f(i))
export const FONDOS: Record<string, ReactNode> = {
  liso: <rect width="160" height="120" fill="#1c5560" />,
  puntos: <g><rect width="160" height="120" fill={MAIZ} /><g fill="#e08a00">{veces(12, (i) => veces(9, (j) => <rect key={`${i}-${j}`} x={i * 14 + (j % 2) * 7} y={j * 14 + 2} width="4" height="4" />))}</g></g>,
  plano: <g><rect width="160" height="120" fill="#d3e8e8" /><path d={veces(17, (i) => `M${i * 10} 0v120`).join('') + veces(12, (i) => `M0 ${i * 10}h160`).join('')} stroke="#9cc3c6" strokeWidth=".8" /><path d="M20 0v120M0 100h160" stroke={T} strokeWidth="2" /><path d="M20 100Q80-60 140 100" fill="none" stroke={CARMIN} strokeWidth="3" /></g>,
  olas: <g><rect width="160" height="120" fill="#8fc7ff" />{veces(5, (i) => <path key={i} d={`M-20 ${34 + i * 22}q10-14 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0V130H-20z`} fill={['#58a9d8', '#2f8fb5', '#0a7c8c', '#0a6675', '#07424d'][i]} />)}</g>,
  tejido: <g><rect width="160" height="120" fill="#8e1543" />{veces(8, (i) => veces(6, (j) => <path key={`${i}-${j}`} d={`M${i * 20 + 10} ${j * 20 + 1}l9 9-9 9-9-9z`} fill={(i + j) % 2 ? MAIZ : '#58c8d8'} />))}{veces(8, (i) => veces(6, (j) => <path key={`${i}-${j}`} d={`M${i * 20 + 10} ${j * 20 + 6}l4 4-4 4-4-4z`} fill="#8e1543" />))}</g>,
  montanas: <g><rect width="160" height="120" fill="#bfe6ea" /><circle cx="126" cy="28" r="14" fill={MAIZ} /><path d="M-10 120L42 34l52 86z" fill="#2f8c9a" /><path d="M42 34l13 22-7-3-6 6-6-6-7 3z" fill="#fff" /><path d="M60 120l46-66 60 66z" fill={PETRO} /><path d="M106 54l12 14-7-1-5 5-5-5-6 2z" fill="#fff" /><path d="M0 104q40-14 80 0t80 0v16H0z" fill="#4b8236" /></g>,
  mosaico: <g><rect width="160" height="120" fill="#ffe7b8" />{veces(8, (i) => veces(6, (j) => <path key={`${i}-${j}`} d={(i + j) % 2 ? `M${i * 20} ${j * 20}h20v20z` : `M${i * 20} ${j * 20}v20h20z`} fill={['#f59e4b', '#58c8d8', '#ff8fb5', '#a6d67a'][(i * 3 + j) % 4]} />))}</g>,
  rayos: <g><rect width="160" height="120" fill={MAIZ} />{veces(12, (i) => { const a = (i * Math.PI) / 6; const b = a + Math.PI / 12; return <path key={i} d={`M80 62L${(80 + 120 * Math.cos(a)).toFixed(1)} ${(62 + 120 * Math.sin(a)).toFixed(1)} ${(80 + 120 * Math.cos(b)).toFixed(1)} ${(62 + 120 * Math.sin(b)).toFixed(1)}z`} fill="#f59e4b" /> })}</g>,
  noche: <g><rect width="160" height="120" fill="#0b2a33" /><path d="M132 14a16 16 0 1 0 12 26 13 13 0 0 1-12-26z" fill="#ffe7b8" /><g fill="#fff">{[[14, 18], [34, 40], [22, 72], [52, 12], [96, 10], [112, 34], [148, 66], [10, 98], [138, 96], [78, 22]].map(([x, y], i) => <path key={x} d={`M${x} ${y - (i % 2 ? 2 : 4)}l1 ${i % 2 ? 1 : 3} ${i % 2 ? 1 : 3} 1-${i % 2 ? 1 : 3} 1-1 ${i % 2 ? 1 : 3}-1-${i % 2 ? 1 : 3}-${i % 2 ? 1 : 3}-1 ${i % 2 ? 1 : 3}-1z`} />)}</g></g>,
  espiral: <g><rect width="160" height="120" fill="#a3154a" /><g fill="none" stroke="#ff8fb5" strokeWidth="1.2" strokeOpacity=".7"><path d="M10 17h140v86.500H10zM96.5 17v86.500M96.5 70.500H150M117 70.500v33M96.5 83H117" /></g><path d="M10 103.500A86.5 86.5 0 0 1 96.5 17 53.5 53.5 0 0 1 150 70.5 33 33 0 0 1 117 103.5 20.5 20.5 0 0 1 96.5 83 12.5 12.5 0 0 1 109 70.5" fill="none" stroke={MAIZ} strokeWidth="3.5" /></g>,
}
