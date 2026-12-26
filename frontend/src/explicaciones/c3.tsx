import type { Cuerpo } from './Mundo'
import { COL, En3D, entre, Lienzo, lista, N, sector, T } from './dibujos'
import type { Control, Escena } from './tipos'

const paso = (max: number, b = 'Siguiente paso'): Control => ({ b, hace: (s) => ({ p: s.p + 1 }), no: (s) => s.p >= max })
const V = '#6f9f3a', M = '#ffc02e', A = '#3fa9c9', R = '#e0457f', P = '#c9b18d'
const isla: [number, number] = [0.5, -0.65]

/** Cubitos de una caja de `a` por `f`, con `n` en total, capa por capa desde abajo. */
const cubos = (a: number, f: number, alto: number, n: number): Cuerpo[] => lista(n).map((i) => {
  const capa = Math.floor(i / (a * f))
  return { g: 'caja', m: [0.96, 0.96, 0.96], c: [V, M, A][capa % 3], p: [(i % a) - (a - 1) / 2, capa - (alto - 1) / 2, (f - 1) / 2 - Math.floor((i % (a * f)) / a)] }
})
/** Pilas de cubos: [columna, fila (0 = adelante), altura]. */
const pilas = (q: [number, number, number][], c = V): Cuerpo[] => q.flatMap(([x, z, h], j) => lista(h).map((y): Cuerpo => ({ g: 'caja', m: [0.97, 0.97, 0.97], c: j % 2 ? M : c, p: [x - 0.5, y - 1, 0.5 - z] })))
const Casillas = ({ x, y, h, t, u = 20 }: { x: number; y: number; h: number[]; t: string; u?: number }) => <g>{h.flatMap((n, i) => lista(n).map((j) => <rect key={`${i}${j}`} x={x + i * u} y={y - (j + 1) * u} width={u} height={u} fill={COL.m} />))}<T x={x + (h.length * u) / 2} y={y + 20} s={14}>{t}</T></g>

/** Paralelogramo de base `b`, lado 4 y ángulo `g`, con su nombre. */
const Cuadri = ({ b, g, rb, rg }: { b: number; g: number; rb: number; rg: number }) => {
  const u = 34, l = 4 * u, a = (g * Math.PI) / 180, w = b * u, dx = l * Math.cos(a), h = l * Math.sin(a), x = 200 - (w + dx) / 2, y = 186
  return (
    <Lienzo>
      <path d={`M${x} ${y}h${w}l${dx} ${-h}h${-w}z`} fill={COL.t} strokeWidth="4" />
      {rg === 90 && <path d={`M${x} ${y - 16}h16v16`} strokeWidth="2.5" />}
      <T x={x + w / 2} y={y + 22}>{rb}</T><T x={x + dx / 2 - 14} y={y - h / 2} a="end">4</T><T x={x + 24} y={y - 20} s={16} a="start" c="var(--card)">{rg}°</T>
      <T x={200} y={240} s={26}>{rg === 90 ? (rb === 4 ? 'Cuadrado' : 'Rectángulo') : rb === 4 ? 'Rombo' : 'Romboide'}</T>
    </Lienzo>
  )
}
const compas = (x: number, y: number) => (Math.atan2(x, -y) * 180) / Math.PI

export const C3: Record<string, Escena[]> = {
  'C3.1': [
    {
      t: 'Para reconocer una figura, mira dos pistas: **los lados** y **los ángulos**.', haz: 'Convierte este rectángulo en un cuadrado.', e: { b: 7, g: 90 }, c: [{ k: 'b', t: 'Largo de la base', min: 3, max: 8 }],
      v: (s, r) => <Cuadri b={s.b} g={s.g} rb={r.b} rg={r.g} />, ok: (s) => s.b === 4, sol: { b: 4 }, i: 'Los dos tienen cuatro ángulos rectos. El **cuadrado**, además, tiene los cuatro lados iguales.',
    },
    {
      t: 'Ahora los cuatro lados miden 4. ¿Qué pasa si lo **inclinas**?', haz: 'Conviértelo en un rombo.', e: { b: 4, g: 90 }, c: [{ k: 'g', t: 'Ángulo', min: 50, max: 90, paso: 10, ver: (v) => `${v}°` }, { k: 'b', t: 'Largo de la base', min: 3, max: 8 }],
      v: (s, r) => <Cuadri b={s.b} g={s.g} rb={r.b} rg={r.g} />, ok: (s) => s.b === 4 && s.g < 90, sol: { b: 4, g: 60 }, i: 'El **rombo** conserva los lados iguales, pero ya no tiene ángulos rectos. Si estiras su base, es un **romboide**.',
    },
    {
      t: '¿Cuánto suman los ángulos de un polígono? **Córtalo en triángulos** desde una esquina: cada uno suma 180°.', haz: 'Forma un pentágono.', e: { n: 3 }, c: [{ k: 'n', t: 'Lados', min: 3, max: 8 }],
      v: (_, r) => { const q = lista(r.n).map((i) => { const a = ((180 + 180 / r.n + (360 / r.n) * i) * Math.PI) / 180; return [130 + 98 * Math.sin(a), 122 - 98 * Math.cos(a)] }); return <Lienzo>{lista(r.n - 2).map((i) => <path key={i} d={`M${q[0].join(' ')}L${q[i + 1].join(' ')}L${q[i + 2].join(' ')}z`} fill={[COL.t, COL.m, COL.a][i % 3]} strokeWidth="3" />)}<T x={312} y={80} s={19}>{r.n} lados</T><T x={312} y={112} s={19}>{r.n - 2} {r.n === 3 ? 'triángulo' : 'triángulos'}</T><T x={312} y={156} s={18}>{r.n - 2} × 180°</T><T x={312} y={196} s={32}>{(r.n - 2) * 180}°</T></Lienzo> }, ok: (s) => s.n === 5, sol: { n: 5 }, i: 'Siempre salen **dos triángulos menos que lados**: $(n-2) \\times 180°$. El pentágono suma 540°.',
    },
    {
      t: 'A este terreno le **falta una medida**. Los tramos de arriba, juntos, miden lo mismo que la base.', haz: 'Halla el tramo que falta.', e: { x: 1 }, c: [{ k: 'x', t: 'Tramo que falta', min: 1, max: 6, ver: (v) => `${v} m` }],
      v: (s, r) => <Lienzo><path d="M50 200H350V110H200V40H50z" fill={COL.t} strokeWidth="4" /><T x={200} y={226}>10 m</T><T x={125} y={30}>5 m</T><path d={`M200 98h${s.x * 30}`} stroke={COL.r} strokeWidth="7" /><path d="M350 40v62" strokeDasharray="5 6" /><T x={278} y={80} c={r.x === 5 ? 'var(--exito)' : undefined}>{r.x} m {r.x === 5 ? '✓' : ''}</T><T x={200} y={164} s={22} c="var(--card)">5 + {r.x} = {5 + r.x}</T></Lienzo>, ok: (s) => s.x === 5, sol: { x: 5 }, i: '5 + 5 = 10. Lo que no está escrito se **deduce** con lo que sí está. Con los lados verticales es igual.',
    },
    {
      t: '«Tiene los cuatro lados iguales y **ningún** ángulo recto». ¿Qué figura es?', v: () => <Lienzo><path d="M50 60h90v90h-90z" fill={COL.a} /><path d="M160 150h80l34-72h-80z" fill={COL.m} /><path d="M276 150h80l28-50h-80z" fill={COL.t} /><T x={95} y={184} s={17}>A</T><T x={214} y={184} s={17}>B</T><T x={328} y={184} s={17}>C</T></Lienzo>,
      op: [['Cuadrado', 'Tiene los lados iguales, pero sus cuatro ángulos **sí** son rectos.'], ['Rombo', 'Lados iguales y sin ángulos rectos.', true], ['Romboide', 'No tiene ángulos rectos, pero sus lados vecinos miden distinto.']], i: 'Lee cada pista y **descarta**. No te guíes por cómo está girado el dibujo.',
    },
  ],
  'C3.1b': [
    {
      t: 'Juega al **detective**: con preguntas de sí o no, llegas a la figura.', haz: 'Describe un rectángulo que no sea cuadrado.', e: { r: 0, i: 1 }, c: [{ k: 'r', t: '¿Los cuatro ángulos son rectos?', op: [[1, 'Ángulos rectos: sí'], [0, 'Ángulos rectos: no']] }, { k: 'i', t: '¿Los cuatro lados son iguales?', op: [[1, 'Lados iguales: sí'], [0, 'Lados iguales: no']] }],
      v: (s, r) => <Cuadri b={7 - 3 * s.i} g={60 + 30 * s.r} rb={r.i ? 4 : 7} rg={r.r ? 90 : 60} />, ok: (s) => s.r === 1 && s.i === 0, sol: { r: 1, i: 0 }, i: 'Con **dos preguntas** separas las cuatro figuras: cuadrado, rectángulo, rombo y romboide.',
    },
    { t: 'Ángulos rectos: no. Lados iguales: no. Un **solo** par de lados paralelos. ¿Qué es?', v: () => <Lienzo><path d="M70 180h260l-70-120H140z" fill={COL.t} strokeWidth="4" /><path d="M50 60h300M50 180h300" strokeDasharray="6 8" stroke={COL.r} strokeWidth="3" /></Lienzo>, op: [['Romboide', 'El romboide tiene **dos** pares de lados paralelos.'], ['Trapecio', 'Solo arriba y abajo van en la misma dirección.', true], ['Rombo', 'El rombo tiene todos sus lados iguales.']], i: 'La tercera pregunta es: **¿cuántos pares de lados paralelos hay?**' },
  ],
  'C3.2': [
    {
      t: 'El volumen es **cuántos cubitos de 1 cm caben**. En el piso de esta caja entran 4 × 3 = 12.', haz: 'Llena las 5 capas. Puedes girar la caja.', e: { p: 1 }, c: [{ k: 'p', t: 'Capas', min: 1, max: 5 }],
      v: (s, r) => <div className="w-full"><En3D dice={`Caja con ${r.p} capas de 12 cubitos.`} tam={6.6} giro={isla} cuerpos={[...cubos(4, 3, 5, Math.round(s.p * 12)), { g: 'caja', m: [4.02, 5.02, 3.02], c: P, o: 0.12 }]} /><p className="pb-4 text-center text-2xl font-bold">12 × {r.p} = {12 * r.p} cubitos</p></div>, ok: (s) => s.p === 5, sol: { p: 5 }, i: 'Área de la base × altura: 12 × 5 = **60 cm³**. Sirve para todo cuerpo que mantiene el mismo grosor de abajo hacia arriba.',
    },
    {
      t: 'Con el cilindro es **igual**: área del círculo por la altura.', haz: 'Súbelo hasta 5 cm.', e: { h: 1 }, c: [{ k: 'h', t: 'Altura', min: 1, max: 6, ver: (v) => `${v} cm` }],
      v: (s, r) => <div className="w-full"><En3D dice={`Cilindro de radio 2 y altura ${r.h}.`} tam={7.2} giro={isla} cuerpos={[{ g: 'cilindro', m: [2, s.h], c: V, p: [0, s.h / 2 - 3, 0] }, { g: 'cilindro', m: [2, 6], c: P, o: 0.12 }]} /><p className="pb-4 text-center text-xl font-bold">π × 2² × {r.h} = {4 * r.h}π ≈ {N(4 * r.h * Math.PI, 1)} cm³</p></div>, ok: (s) => s.h === 5, sol: { h: 5 }, i: 'Base 4π y altura 5: **20π ≈ 62.8 cm³**. Usa siempre el radio, no el diámetro.',
    },
    {
      t: '¿Y si termina en punta? Este cono tiene **la misma base y la misma altura** que el cilindro.', haz: 'Vacía conos de agua hasta llenar el cilindro.', e: { p: 0 }, c: [paso(3, 'Vaciar un cono')],
      v: (s, r) => <div className="w-full"><En3D dice={`Cilindro con ${r.p} de 3 conos de agua.`} tam={7.6} giro={[0.3, 0]} cuerpos={[{ g: 'cilindro', m: [1.5, Math.max(0.02, s.p * 1.33)], c: A, p: [-2, s.p * 0.667 - 2, 0] }, { g: 'cilindro', m: [1.55, 4], c: P, o: 0.22, p: [-2, 0, 0] }, { g: 'cilindro', m: [1.5, 4, 0.001], c: M, p: [2, 0, 0] }]} /><p className="pb-4 text-center text-2xl font-bold">{r.p === 0 ? 'Vacío' : r.p === 3 ? '¡Lleno con 3 conos!' : `${r.p} de 3`}</p></div>, ok: (s) => s.p === 3, sol: { p: 3 }, i: 'Entran **tres**. Por eso cono y pirámide son $\\frac{1}{3}$ de base × altura.',
    },
    {
      t: '¿Y una piedra? No hay fórmula, pero **el agua que sube** ocupa lo mismo. El tanque mide 10 × 10 cm de base.', haz: 'Mete la piedra al agua.', e: { p: 0 }, c: [paso(1, 'Meter la piedra')],
      v: (s, r) => <Lienzo><path d={`M90 ${120 - s.p * 24}H290V220H90z`} fill={COL.a} stroke="none" /><path d="M90 30V220H290V30" strokeWidth="5" /><path d={`M160 ${44 + s.p * 138}l28-24 40 8 14 26-20 24h-48z`} fill="#a89c8c" /><path d="M80 120h226" strokeDasharray="6 6" /><T x={312} y={126} s={16} a="start">8 cm</T>{r.p > 0 && <T x={312} y={100} s={16} a="start">10 cm</T>}</Lienzo>, ok: (s) => s.p === 1, sol: { p: 1 }, i: 'El agua subió 2 cm: 10 × 10 × 2 = **200 cm³**. Ese es el volumen de la piedra.',
    },
    {
      t: 'Un cono tiene base de **30 cm²** y altura de **10 cm**. ¿Cuál es su volumen?', v: () => <En3D dice="Cono dentro de un cilindro." tam={5.4} giro={[0.35, 0]} cuerpos={[{ g: 'cilindro', m: [1.6, 4, 0.001], c: M }, { g: 'cilindro', m: [1.65, 4], c: P, o: 0.2 }]} />,
      op: [['300 cm³', 'Eso llena el **cilindro**. El cono es la tercera parte.'], ['100 cm³', '30 × 10 = 300, y 300 ÷ 3 = 100.', true], ['900 cm³', 'Multiplicaste por 3. Un cono ocupa **menos** que su cilindro.']], i: 'Primero pregúntate: **¿mantiene el grosor o termina en punta?**',
    },
  ],
  'C3.2b': [
    {
      t: 'Olvida las fórmulas y piensa en **capas de cubitos**. En cada capa de esta caja entran 3 × 2 = 6.', haz: 'Llénala con 24 cubitos.', e: { p: 1 }, c: [{ k: 'p', t: 'Capas', min: 1, max: 4 }],
      v: (s, r) => <div className="w-full"><En3D dice={`${r.p} capas de 6 cubitos.`} tam={5.4} giro={isla} cuerpos={[...cubos(3, 2, 4, Math.round(s.p * 6)), { g: 'caja', m: [3.02, 4.02, 2.02], c: P, o: 0.12 }]} /><p className="pb-4 text-center text-2xl font-bold">6 × {r.p} = {6 * r.p}</p></div>, ok: (s) => s.p === 4, sol: { p: 4 }, i: 'Una capa por el número de capas: 6 × 4 = **24**.',
    },
    { t: 'Una caja mide 5 de largo, 2 de ancho y 3 de alto. ¿Cuántos cubitos entran?', v: () => <En3D dice="Primera capa de una caja de 5 por 2 por 3." tam={5.6} giro={isla} cuerpos={[...cubos(5, 2, 3, 10), { g: 'caja', m: [5.02, 3.02, 2.02], c: P, o: 0.12 }]} />, op: [['10', 'Esa es solo la primera capa. ¿Cuántas capas hay?'], ['30', '10 por capa y 3 capas.', true], ['13', 'Las capas se repiten: se multiplica, no se suma.']], i: '**Capa × cuántas capas.** Eso es todo lo que dice la fórmula.' },
  ],
  'C3.3': [
    {
      t: 'Con una varilla de 5 y otra de 9, ¿cuánto debe medir la **tercera** para cerrar un triángulo?', haz: 'Encuentra una medida que cierre.', e: { c: 2 }, c: [{ k: 'c', t: 'Tercera varilla', min: 1, max: 16 }],
      v: (s, r) => { const u = 14, ax = 150, bx = ax + 9 * u, cierra = s.c > 4 && s.c < 14, cx = cierra ? (25 + 81 - s.c * s.c) / 18 : 0, cy = cierra ? Math.sqrt(Math.max(0, 25 - cx * cx)) : 0, y = 170; return <Lienzo><path d={`M${ax} ${y}H${bx}`} strokeWidth="8" /><path d={cierra ? `M${ax} ${y}L${ax + cx * u} ${y - cy * u}` : `M${ax} ${y - 12}h${s.c <= 4 ? 5 * u : -5 * u}`} stroke={COL.m} strokeWidth="8" /><path d={cierra ? `M${bx} ${y}L${ax + cx * u} ${y - cy * u}` : `M${bx} ${y - 24}h${-s.c * u}`} stroke={COL.r} strokeWidth="8" /><T x={(ax + bx) / 2} y={196}>9</T><T x={40} y={36} s={18} a="start">5 y {r.c}</T><T x={200} y={234} s={22}>{r.c === 4 || r.c === 14 ? 'Quedan en línea: no hay triángulo' : r.c < 4 ? 'No alcanza' : r.c > 14 ? 'Es demasiado larga' : '¡Cierra!'}</T></Lienzo> }, ok: (s) => s.c > 4 && s.c < 14, sol: { c: 7 }, i: 'Debe medir **más de 4** (9 − 5) y **menos de 14** (9 + 5).',
    },
    {
      t: '¿Cuánto suman las tres esquinas de un triángulo?', haz: 'Cambia el triángulo si quieres y **junta sus esquinas**.', e: { x: 150, p: 0 }, c: [{ k: 'x', t: 'Posición de la punta', min: 110, max: 270, paso: 10, ver: () => '' }, { b: 'Juntar las esquinas', hace: () => ({ p: 1 }), no: (s) => s.p === 1 }, { b: 'Separar', hace: () => ({ p: 0 }), no: (s) => s.p === 0 }],
      v: (s) => { const q = [[70, 136], [s.x, 22], [330, 136]]; const a1 = compas(q[1][0] - 70, q[1][1] - 136), al = 90 - a1, cb = compas(330 - s.x, 114), ca = compas(70 - s.x, 114), ga = ((ca - cb + 360) % 360), be = 180 - al - ga; const z: [number[], number, number, number, string][] = [[q[0], a1, -90, al, COL.m], [q[1], cb, -90 + al, ga, COL.r], [q[2], -90, 90 - be, be, COL.a]]; return <Lienzo><path d={`M${q.map((v) => v.join(' ')).join('L')}z`} fill={COL.t} fillOpacity=".35" strokeWidth="4" /><path d="M110 232h180" strokeWidth="4" opacity={s.p} />{z.map(([o, d0, d1, w, c], i) => <path key={i} d={sector(o[0] + (200 - o[0]) * s.p, o[1] + (232 - o[1]) * s.p, 40 + s.p * 18, d0 + (d1 - d0) * s.p, d0 + (d1 - d0) * s.p + w)} fill={c} />)}<T x={318} y={214} s={24} o={s.p}>180°</T></Lienzo> }, ok: (s) => s.p === 1, sol: { p: 1 }, i: 'Juntas forman una **línea recta: 180°**. Pasa en cualquier triángulo. Si conoces dos, restas y hallas la tercera.',
    },
    {
      t: 'Si hay un **ángulo recto**, los cuadrados de los lados cortos llenan justo el cuadrado del lado largo.', haz: 'Mueve los cuadritos.', e: { p: 0 }, c: [paso(1, 'Mover los cuadritos')],
      v: (s, r) => { const u = 19, x0 = 150, y0 = 158, tx = x0, ty = y0 - 3 * u; return <Lienzo h={262}><g fill={COL.g} strokeWidth="1.5"><rect x={x0 - 3 * u} y={y0 - 3 * u} width={3 * u} height={3 * u} /><rect x={x0} y={y0} width={4 * u} height={4 * u} /><path d={`M${tx} ${ty}l${4 * u} ${3 * u}l${3 * u} ${-4 * u}l${-4 * u} ${-3 * u}z`} /></g>{lista(25).map((i) => { const a = i < 9, j = i - 9; const x1 = a ? x0 - 3 * u + (i % 3) * u : x0 + (j % 4) * u, y1 = a ? y0 - Math.floor(i / 3) * u : y0 + (Math.floor(j / 4) + 1) * u; const ci = i % 5, cj = Math.floor(i / 5); const x2 = tx + (ci * 0.8 + cj * 0.6) * u, y2 = ty + (ci * 0.6 - cj * 0.8) * u; const k = entre(s.p * 1.6 - (i / 25) * 0.6); return <rect key={i} width={u} height={u} y={-u} transform={`translate(${x1 + (x2 - x1) * k} ${y1 + (y2 - y1) * k}) rotate(${36.87 * k})`} fill={a ? COL.m : COL.a} strokeWidth="1.5" /> })}<path d={`M${x0} ${y0}V${ty}L${x0 + 4 * u} ${y0}z`} fill={COL.t} strokeWidth="4" /><T x={330} y={150} s={21}>{r.p ? '9 + 16 = 25' : '9 y 16'}</T><T x={330} y={186} s={19} o={r.p ? 1 : 0}>3² + 4² = 5²</T></Lienzo> }, ok: (s) => s.p === 1, sol: { p: 1 }, i: 'Eso es **Pitágoras**: $a^2 + b^2 = c^2$. El lado largo, frente al ángulo recto, es la hipotenusa.',
    },
    {
      t: 'A la misma hora, el sol cae con **la misma inclinación** para todos. Una persona de 1.6 m da 2 m de sombra.', haz: 'El árbol da 10 m de sombra. Halla su altura.', e: { h: 4 }, c: [{ k: 'h', t: 'Altura del árbol', min: 4, max: 9, ver: (v) => `${v} m` }],
      v: (s, r) => { const u = 19, y = 205, x = 170; return <Lienzo><path d="M15 205h375" strokeWidth="4" /><path d={`M40 ${y}v${-1.6 * u}`} strokeWidth="8" stroke={COL.r} /><path d={`M40 ${y + 5}h${2 * u}`} strokeWidth="8" strokeOpacity=".4" /><path d={`M40 ${y - 1.6 * u}l${2 * u} ${1.6 * u}`} stroke={COL.m} strokeWidth="4" /><path d={`M${x} ${y}v${-s.h * u * 0.6}`} strokeWidth="9" stroke="#8a5a34" /><circle cx={x} cy={y - s.h * u * 0.78} r={s.h * u * 0.22} fill={COL.t} /><path d={`M${x} ${y + 5}h${(s.h / 0.8) * u}`} strokeWidth="8" strokeOpacity=".4" /><path d={`M${x} ${y - s.h * u}l${(s.h / 0.8) * u} ${s.h * u}`} stroke={COL.m} strokeWidth="4" /><path d={`M${x + 10 * u} ${y - 22}v44`} stroke={COL.r} strokeWidth="4" /><T x={x + 10 * u} y={y - 30} s={15}>10 m</T><T x={56} y={238} s={15}>2 m</T><T x={250} y={238} s={17}>sombra: {N(r.h / 0.8)} m</T></Lienzo> }, ok: (s) => s.h === 8, sol: { h: 8 }, i: 'La sombra creció 5 veces (de 2 a 10), y la altura también: 1.6 × 5 = **8 m**. Son triángulos **semejantes**.',
    },
    {
      t: 'Una escalera de **5 m** se apoya en la pared. Su base está a **3 m**. ¿A qué altura llega?', v: () => <Lienzo><path d="M90 20V210H340" strokeWidth="6" /><path d="M90 66L198 210" stroke={COL.m} strokeWidth="9" /><path d="M90 194h16v16" /><T x={144} y={238}>3 m</T><T x={166} y={126} a="start">5 m</T><T x={66} y={146} s={24}>¿?</T></Lienzo>,
      op: [['8 m', 'Sumaste los lados. La escalera mide 5 m: no puede llegar más alto que eso.'], ['4 m', '25 − 9 = 16, y $\\sqrt{16}$ = 4.', true], ['2 m', 'Restaste 5 − 3. En Pitágoras se restan los **cuadrados**: 25 − 9.']], i: 'La escalera es la **hipotenusa**. Para hallar un lado corto, resta los cuadrados.',
    },
  ],
  'C3.3b': [
    {
      t: 'Un maestro de obra usa una soga con **12 nudos** para trazar una esquina perfecta.', haz: 'Reparte los 12 espacios hasta que la esquina de **abajo a la izquierda** mida 90°.', e: { a: 5 }, c: [{ k: 'a', t: 'Lado de abajo (el otro es 3)', min: 3, max: 5 }],
      v: (s, r) => { const u = 38, b = 3, c = 9 - s.a, cs = (s.a * s.a + b * b - c * c) / (2 * s.a * b), g = Math.acos(entre(cs, -1, 1)), x = 125, y = 195, px = x + b * u * Math.cos(g), py = y - b * u * Math.sin(g), gr = Math.round((Math.acos(entre((r.a * r.a + 9 - (9 - r.a) ** 2) / (6 * r.a), -1, 1)) * 180) / Math.PI); const lado = (x1: number, y1: number, x2: number, y2: number, n: number) => lista(n + 1).map((i) => <circle key={`${x1}${i}`} cx={x1 + ((x2 - x1) * i) / n} cy={y1 + ((y2 - y1) * i) / n} r="6" fill={COL.r} />); return <Lienzo><path d={`M${x} ${y}h${s.a * u}L${px} ${py}z`} fill={COL.t} fillOpacity=".4" strokeWidth="5" />{lado(x, y, x + s.a * u, y, r.a)}{lado(x, y, px, py, 3)}{lado(x + s.a * u, y, px, py, 9 - r.a)}<T x={x + (s.a * u) / 2} y={225}>{r.a}</T><T x={330} y={60} s={34}>{gr}°</T><T x={330} y={90} s={17}>3, {r.a} y {9 - r.a}</T></Lienzo> }, ok: (s) => s.a === 4, sol: { a: 4 }, i: 'Con **3, 4 y 5**, la esquina entre el lado de 3 y el de 4 sale recta, porque 9 + 16 = 25.',
    },
    { t: 'La soga ahora mide el doble: lados de **6 y 8**. ¿Cuánto mide el tercero?', v: () => <Lienzo><path d="M110 200h176L110 68z" fill={COL.t} fillOpacity=".4" strokeWidth="5" /><path d="M110 184h16v16" /><T x={198} y={228}>8</T><T x={92} y={140}>6</T><T x={220} y={126} s={26}>¿?</T></Lienzo>, op: [['14', 'Sumaste los lados: así la soga quedaría estirada, sin triángulo.'], ['10', 'El doble de 5. Y 36 + 64 = 100.', true], ['7', 'El lado frente al ángulo recto es siempre el **más largo**.']], i: '3-4-5, 6-8-10, 9-12-15: **la misma forma**, más grande.' },
  ],
  'C3.4': [
    {
      t: 'Este terreno en L no tiene fórmula, pero se puede resolver de **dos maneras**.', haz: 'Prueba las dos y compara.', e: { p: 0, a: 0, b: 0 }, c: [{ b: 'Cortar y sumar', hace: () => ({ p: 1, a: 1 }) }, { b: 'Completar y restar', hace: () => ({ p: 2, b: 1 }) }],
      v: (_, r) => <Lienzo>{r.p === 2 && <rect x="185" y="22" width="105" height="105" fill={COL.r} fillOpacity=".45" strokeDasharray="7 6" />}<path d="M80 22H185V127H290V197H80z" fill={COL.t} strokeWidth="4" />{r.p === 1 && <path d="M80 22H185V127H80z" fill={COL.m} strokeWidth="4" />}<path d={lista(5).map((i) => `M${115 + i * 35} ${i < 2 ? 22 : i === 2 ? 127 : 127}V197`).join('') + 'M80 57h105M80 92h105M80 127h105M80 162h210'} strokeWidth="1" strokeOpacity=".45" /><T x={185} y={220} s={16}>6</T><T x={66} y={115} s={16}>5</T><T x={304} y={168} s={16}>2</T><T x={132} y={16} s={15}>3</T><T x={200} y={246} s={20}>{r.p === 1 ? '9 + 12 = 21' : r.p === 2 ? '30 − 9 = 21' : ' '}</T></Lienzo>, ok: (s) => s.a === 1 && s.b === 1, sol: { p: 2, a: 1, b: 1 }, i: 'Las dos dan **21**. Elige la que te pida menos cuentas y usa la otra para comprobar.',
    },
    {
      t: 'Un pedazo de círculo es una **fracción del círculo**, según su ángulo. El radio es 8 cm.', haz: 'Abre un ángulo de 90°.', e: { g: 30 }, c: [{ k: 'g', t: 'Ángulo', min: 30, max: 360, paso: 30, ver: (v) => `${v}°` }],
      v: (s, r) => <Lienzo><circle cx="130" cy="125" r="100" fill={COL.g} strokeWidth="3" /><path d={sector(130, 125, 100, 0, s.g)} fill={COL.t} strokeWidth="4" /><T x={312} y={84} s={20}>{r.g} de 360</T><T x={312} y={124} s={19}>× 64π</T><T x={312} y={172} s={32}>{N((r.g / 360) * 64, 1)}π</T></Lienzo>, ok: (s) => s.g === 90, sol: { g: 90 }, i: '90 de 360 es **la cuarta parte**: 64π ÷ 4 = 16π cm².',
    },
    {
      t: 'La **corona** es la franja entre dos círculos. Al grande, de radio 5, le quitas el chico.', haz: 'Haz un hueco de radio 3.', e: { r: 1 }, c: [{ k: 'r', t: 'Radio del hueco', min: 0, max: 4 }],
      v: (s, r) => <Lienzo><circle cx="130" cy="125" r="105" fill={COL.t} strokeWidth="4" /><circle cx="130" cy="125" r={s.r * 21} fill={COL.k} strokeWidth="3" /><path d={`M130 125h105`} strokeWidth="2.5" /><T x={318} y={90} s={20}>25π − {r.r * r.r}π</T><T x={318} y={142} s={34}>{25 - r.r * r.r}π</T></Lienzo>, ok: (s) => s.r === 3, sol: { r: 3 }, i: '25π − 9π = **16π**. No sirve elevar el ancho de la franja: 2² daría solo 4π.',
    },
    {
      t: 'Al **cortar** un cuerpo aparece una cara plana. Este cilindro tiene 4 cm de diámetro y 5 cm de altura. ¿Qué figura sale si lo cortas de arriba abajo **por el centro**?', haz: 'Córtalo y gíralo para mirar.', e: { p: 0 }, c: [paso(1, 'Cortar')],
      v: (s) => <En3D dice={s.p > 0.5 ? 'Cilindro cortado: se ve un rectángulo.' : 'Cilindro entero.'} tam={6.4} giro={[0.3 - s.p * 0.12, 0.2]} cuerpos={[{ g: 'cilindro', m: [2, 5, 2, Math.PI / 2, Math.PI], c: V }, { g: 'caja', m: [3.98, 4.98, 0.03], c: R }, ...(s.p < 0.98 ? [{ g: 'cilindro', m: [2, 5, 2, -Math.PI / 2, Math.PI], c: V, p: [s.p * 5.5, 0, s.p * 1.5], o: s.p > 0.02 ? 1 - s.p * 0.9 : 1 } as Cuerpo] : [])]} />, ok: (s) => s.p === 1, sol: { p: 1 }, i: 'Sale un **rectángulo**: diámetro por altura, 4 × 5 = 20 cm². Un cono cortado por la punta y el centro daría un triángulo; una esfera, siempre un círculo.',
    },
    {
      t: 'Una pared de 6 × 3 m tiene una ventana de 2 × 1 m. ¿Cuántos m² hay que pintar?', v: () => <Lienzo><rect x="50" y="40" width="300" height="150" fill={COL.t} strokeWidth="4" /><rect x="200" y="80" width="100" height="50" fill={COL.k} strokeWidth="4" /><path d="M250 80v50" /><T x={200} y={222}>6 m</T><T x={30} y={122}>3 m</T><T x={250} y={72} s={16} c="var(--card)">2 × 1</T></Lienzo>,
      op: [['18 m²', 'Esa es la pared completa. La ventana no se pinta.'], ['16 m²', '6 × 3 = 18, menos 2 × 1 = 2.', true], ['20 m²', 'Sumaste la ventana. Un hueco se **resta**.']], i: 'Hueco o esquina que falta: **completa y resta**. Pedazos pegados: **corta y suma**.',
    },
  ],
  'C3.4b': [
    {
      t: 'Tijera y papel: un **trapecio** de base 6, parte de arriba 4 y altura 3.', haz: 'Corta los triángulos de los lados y júntalos.', e: { p: 0 }, c: [paso(1, 'Cortar y mover')],
      v: (s, r) => { const u = 42; return <Lienzo><rect x={40 + u} y="50" width={4 * u} height={3 * u} fill={COL.t} strokeWidth="4" /><path d={`M40 ${50 + 3 * u}h${u}v${-3 * u}z`} fill={COL.m} strokeWidth="4" transform={`translate(${s.p * 5 * u} 0)`} /><path d={`M${40 + 5 * u} 50v${3 * u}h${u}z`} fill={COL.r} strokeWidth="4" transform={`translate(0 ${2 * s.p * (50 + 1.5 * u)}) scale(1 ${1 - 2 * s.p})`} /><T x={40 + 3 * u} y={126} s={22} c="var(--card)">4 × 3 = 12</T><T x={200} y={220} s={24}>{r.p ? '12 + 3 = 15' : 'Área = ?'}</T></Lienzo> }, ok: (s) => s.p === 1, sol: { p: 1 }, i: 'Los dos triángulos juntos forman un rectángulo de 1 × 3. Total: 12 + 3 = **15**.',
    },
    { t: 'De una cartulina de 10 × 8 recortas una esquina de 4 × 3. ¿Qué área queda?', v: () => <Lienzo><path d="M80 30h144v66h96v110H80z" fill={COL.t} strokeWidth="4" /><rect x="224" y="30" width="96" height="66" strokeDasharray="7 6" fill={COL.r} fillOpacity=".3" /><T x={272} y={70} s={17}>4 × 3</T><T x={200} y={232}>10</T><T x={62} y={124}>8</T></Lienzo>, op: [['80', 'Esa era la cartulina completa. Falta quitar la esquina.'], ['68', '80 − 12 = 68.', true], ['92', 'La esquina ya no está: se resta.']], i: 'Si dudas, dibuja la figura en cuadrícula y **cuenta cuadritos**.' },
  ],
  'C3.5': [
    {
      t: 'Un mismo objeto se ve distinto **según desde dónde lo mires**.', haz: 'Míralo de frente, de costado y desde arriba.', e: { v: 0, a: 0, b: 0, c: 0, x: 0.5, y: -0.65 },
      c: [{ b: 'De frente', hace: () => ({ v: 1, a: 1, x: 0, y: 0 }) }, { b: 'De costado', hace: () => ({ v: 2, b: 1, x: 0, y: -Math.PI / 2 }) }, { b: 'Desde arriba', hace: () => ({ v: 3, c: 1, x: Math.PI / 2, y: 0 }) }],
      v: (s, r) => <div className="w-full"><En3D dice={['Cubos vistos en esquina.', 'Vista frontal.', 'Vista lateral.', 'Vista superior.'][r.v]} tam={4.6} giro={[s.x, s.y]} cuerpos={pilas([[0, 0, 1], [1, 0, 1], [0, 1, 3]])} /><p className="pb-4 text-center text-xl font-bold">{['Gíralo con los botones', 'Frente: ancho y altura', 'Costado: fondo y altura', 'Arriba: ancho y fondo'][r.v]}</p></div>, ok: (s) => s.a + s.b + s.c === 3, sol: { v: 3, a: 1, b: 1, c: 1, x: Math.PI / 2, y: 0 }, i: 'Cada vista es plana y **pierde algo**. Desde arriba no sabes cuántos cubos hay apilados.',
    },
    {
      t: 'De frente, estos dos cuerpos se ven **iguales**: dos rectángulos.', haz: 'Descubre desde dónde se distinguen.', e: { v: 0, x: 0 }, c: [{ b: 'De frente', hace: () => ({ v: 0, x: 0 }) }, { b: 'Desde arriba', hace: () => ({ v: 1, x: Math.PI / 2 }) }],
      v: (s) => <En3D dice={s.x > 1 ? 'Desde arriba: un círculo y un cuadrado.' : 'De frente: dos rectángulos.'} tam={6} giro={[s.x, 0]} cuerpos={[{ g: 'cilindro', m: [1.2, 4], c: V, p: [-2, 0, 0] }, { g: 'caja', m: [2.4, 4, 2.4], c: M, p: [2, 0, 0] }]} />, ok: (s) => s.v === 1, sol: { v: 1, x: Math.PI / 2 }, i: 'Uno es un cilindro y el otro, un prisma. **Una sola vista no alcanza.**',
    },
    {
      t: 'Ahora al revés: **construye el cuerpo** a partir de sus vistas.', haz: 'Haz que tus vistas sean iguales a las pedidas.', e: { a: 1, b: 1, c: 1 }, c: [{ k: 'a', t: 'Pila de adelante a la izquierda', min: 1, max: 3 }, { k: 'b', t: 'Pila de adelante a la derecha', min: 1, max: 3 }, { k: 'c', t: 'Pila de atrás', min: 1, max: 3 }],
      v: (_, r) => <div className="w-full"><En3D dice={`Pilas de ${r.a}, ${r.b} y ${r.c} cubos.`} tam={5} giro={isla} cuerpos={pilas([[0, 0, r.a], [1, 0, r.b], [0, 1, r.c]])} /><svg viewBox="0 0 400 122" className="block w-full" stroke="currentColor" strokeWidth="2" fill="none"><T x={100} y={16} s={15}>Pedidas</T><Casillas x={40} y={92} h={[3, 1]} t="frente" /><Casillas x={120} y={92} h={[2, 3]} t="costado" /><path d="M200 6v108" strokeOpacity=".4" /><T x={300} y={16} s={15}>Las tuyas</T><Casillas x={240} y={92} h={[Math.max(r.a, r.c), r.b]} t="frente" /><Casillas x={320} y={92} h={[Math.max(r.a, r.b), r.c]} t="costado" /></svg></div>, ok: (s) => s.a === 2 && s.b === 1 && s.c === 3, sol: { a: 2, b: 1, c: 3 }, i: 'En cada columna se ve solo **la pila más alta**. Cada vista descarta opciones: aquí, las dos juntas dejan **una sola** construcción.',
    },
    {
      t: 'De frente es un **triángulo** y desde arriba es un **círculo**. ¿Qué cuerpo es?', v: () => <Lienzo><path d="M50 180L110 50l60 130z" fill={COL.t} strokeWidth="4" /><circle cx="290" cy="120" r="62" fill={COL.m} strokeWidth="4" /><circle cx="290" cy="120" r="3" fill="currentColor" /><T x={110} y={214}>frente</T><T x={290} y={214}>arriba</T></Lienzo>,
      op: [['Pirámide', 'De frente también es un triángulo, pero desde arriba se ven lados rectos, no un círculo.'], ['Cono', 'Termina en punta y su base es redonda.', true], ['Cilindro', 'Desde arriba es un círculo, pero de frente es un rectángulo.']], i: '**Combina las vistas**: cada una descarta algunos cuerpos.',
    },
  ],
  'C3.5b': [
    {
      t: 'Una vista es como **la sombra** que deja un objeto con una linterna.', haz: 'Alumbra el cono desde arriba.', e: { v: 0 }, c: [{ k: 'v', t: 'Linterna', op: [[0, 'Adelante'], [1, 'A la derecha'], [2, 'Arriba']] }],
      v: (_, r) => <div className="grid w-full grid-cols-[minmax(0,3fr)_minmax(0,2fr)] items-center"><En3D dice="Un cono." tam={7.6} giro={[0.45, -0.4]} cuerpos={[{ g: 'cilindro', m: [1.4, 3.2, 0.001], c: M }, { g: 'caja', m: [0.5, 0.5, 0.5], c: R, p: ([[0, 0, 2.6], [2.4, 0, 0], [0, 2.4, 0]] as [number, number, number][])[r.v] }]} /><svg viewBox="0 0 160 200" className="w-full bg-maiz" stroke="none"><g fill="#10262b">{r.v < 2 ? <path d="M80 40l45 110H35z" /> : <circle cx="80" cy="95" r="48" />}</g><T x={80} y={184} s={18} c="#10262b">su sombra</T></svg></div>, ok: (s) => s.v === 2, sol: { v: 2 }, i: 'Desde arriba la sombra es un **círculo**; desde los lados, un triángulo.',
    },
    { t: '¿Qué sombra deja una **pelota** alumbrada desde un costado?', v: () => <En3D dice="Una pelota." tam={4.4} giro={[0.3, 0]} cuerpos={[{ g: 'esfera', m: [1.6], c: V }]} />, op: [['Un círculo', 'Y también de frente y desde arriba: la esfera siempre se ve igual.', true], ['Un óvalo', 'Eso pasaría con una pelota de rugby.'], ['Media luna', 'La sombra muestra **todo** el borde del objeto.']], i: 'Para dibujar una vista, pregúntate: **¿qué sombra dejaría?**' },
  ],
}
