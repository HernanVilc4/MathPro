import type { ReactNode } from 'react'

import { Barra, Bolsa, COL, Dado, entre, Fichas, Frac, Hueco, Lienzo, lista, N, Pizarra, Plano, Recta, T, Tabla } from './dibujos'
import type { Control, Escena } from './tipos'

const paso = (max: number, b = 'Siguiente paso'): Control => ({ b, hace: (s) => ({ p: s.p + 1 }), no: (s) => s.p >= max })
const R = COL.r, A = COL.a, V = '#9ccb6b'
const Datos = ({ X, Y, d, c, p }: { X: (n: number) => number; Y: (n: number) => number; d: number[]; c: string; p?: number }) => <g><path d={`M${d.map((v, i) => `${X(i + 1)} ${Y(v)}`).join('L')}`} stroke={c} strokeWidth="5" />{d.map((v, i) => <circle key={i} cx={X(i + 1)} cy={Y(v)} r={p === i + 1 ? 10 : 5.5} fill={p === i + 1 ? COL.m : c} />)}</g>
const Con = ({ children, pie }: { children: ReactNode; pie: ReactNode }) => <div className="grid w-full gap-4 p-4">{children}<p className="text-center text-xl font-bold">{pie}</p></div>
const caras = (n: number) => lista(n).reduce((a) => a + (Math.random() < 0.5 ? 1 : 0), 0)

export const C4: Record<string, Escena[]> = {
  'C4.1': [
    {
      t: 'Un dado tiene 6 caras y todas pueden salir igual de fácil.', haz: 'Elige las caras que te hacen ganar: **solo números pares**.', e: { a: 0, b: 0, c: 0 },
      c: [{ b: 'Marcar el 2', hace: (s) => ({ a: 1 - s.a }) }, { b: 'Marcar el 4', hace: (s) => ({ b: 1 - s.b }) }, { b: 'Marcar el 6', hace: (s) => ({ c: 1 - s.c }) }],
      v: (_, r) => <Lienzo>{lista(6).map((i) => <Dado key={i} x={18 + i * 62} y={36} l={54} n={i + 1} c={[0, r.a, 0, r.b, 0, r.c][i] ? COL.m : COL.k} />)}<Frac x={200} y={170} a={r.a + r.b + r.c} b={6} s={42} /><T x={250} y={160} s={16} a="start" w={500}>ganas</T><T x={250} y={206} s={16} a="start" w={500}>caras en total</T></Lienzo>, ok: (s) => s.a + s.b + s.c === 3, sol: { a: 1, b: 1, c: 1 }, i: 'Probabilidad = **casos que te sirven ÷ todos los casos**. Aquí $\\frac{3}{6}$, la mitad.',
    },
    {
      t: 'En la bolsa hay 3 bolas rosadas y 5 celestes. Quieres sacar una **rosada**.', haz: '¿Sobre cuántas bolas va la fracción?', e: { n: 5 }, c: [{ k: 'n', t: 'Total de casos', min: 3, max: 10 }],
      v: (_, r) => <Lienzo><Bolsa x={30} y={25} colores={[R, R, R, A, A, A, A, A]} t="3 y 5" /><Frac x={290} y={96} a={3} b={r.n} s={48} /><T x={290} y={196} s={19}>{r.n === 8 ? '3 ÷ 8 = 0.375' : r.n < 8 ? 'Faltan bolas' : 'No hay tantas'}</T></Lienzo>, ok: (s) => s.n === 8, sol: { n: 8 }, i: 'Puede salir **cualquiera de las 8**. $\\frac{3}{5}$ olvida que las rosadas también están en la bolsa.',
    },
    {
      t: '¿Y si no puedes contar los casos? Usa **lo que ya pasó**. Un arquero atajó 12 de 40 penales.', haz: 'Conviértelo en un decimal.', e: { p: 0 }, c: [paso(2)],
      v: (_, r) => <Pizarra p={r.p} s={<Lienzo h={112}><Fichas x={22} y={4} n={40} cols={r.p ? 10 : 20} d={r.p ? 27 : 18} redonda c={(i) => (r.p ? (i % 10 < 3 ? COL.t : COL.g) : i < 12 ? COL.t : COL.g)} /></Lienzo>} r={['$\\frac{12}{40}$ de los penales', '3 de cada 10', '12 ÷ 40 = 0.3']} />, ok: (s) => s.p === 2, sol: { p: 2 }, i: 'Con registros **estimas**: 0.3. Mientras más datos tengas, mejor la estimación.',
    },
    {
      t: 'Todas las posibilidades juntas suman **1**.', haz: 'Pon 0.3 de ganar y mira cuánto queda para no ganar.', e: { g: 5 }, c: [{ k: 'g', t: 'Ganar', min: 0, max: 10, ver: (v) => N(v / 10) }],
      v: (s, r) => <Lienzo><T x={200} y={48} s={20}>Todo = 1</T><Barra y={70} h={80} total={10} tramos={[[s.g, COL.t, `ganar ${N(r.g / 10)}`], [10 - s.g, COL.m, `no ganar ${N((10 - r.g) / 10)}`]]} /><T x={200} y={204} s={26}>1 − {N(r.g / 10)} = {N((10 - r.g) / 10)}</T></Lienzo>, ok: (s) => s.g === 3, sol: { g: 3 }, i: 'Para saber que algo **no** pase, resta de 1: 1 − 0.3 = 0.7.',
    },
    {
      t: 'Una bolsa tiene 2 bolas rosadas, 3 celestes y 5 amarillas. ¿Cuál es la probabilidad de sacar **celeste**?', v: () => <Lienzo><Bolsa x={125} y={28} colores={[R, R, A, A, A, COL.m, COL.m, COL.m, COL.m, COL.m]} t="10 bolas" /></Lienzo>,
      op: [['$\\frac{3}{7}$', 'Comparaste celestes con las demás. Falta contar las celestes en el total.'], ['$\\frac{3}{10}$ = 0.3', '3 celestes de 10 bolas.', true], ['$\\frac{1}{3}$', 'Hay tres colores, pero no la misma cantidad de cada uno.']], i: 'Cuenta **todas** las bolas antes de escribir la fracción.',
    },
  ],
  'C4.1b': [
    {
      t: 'Imagina una barra que vale **1**: es toda la posibilidad que existe. En un dado, se parte en 6.', haz: 'Pinta los trozos de sacar **5 o 6**.', e: { k: 0 }, c: [{ k: 'k', t: 'Trozos', min: 0, max: 6 }],
      v: (s, r) => <Lienzo>{lista(6).map((i) => <Dado key={i} x={26 + i * 60} y={24} l={46} n={i + 1} />)}<Barra y={86} h={62} total={6} tramos={[[6 - s.k, COL.g], [s.k, COL.t]]} />{lista(5).map((i) => <path key={i} d={`M${80 + i * 60} 86v62`} />)}<Frac x={200} y={190} a={r.k} b={6} s={32} /></Lienzo>, ok: (s) => s.k === 2, sol: { k: 2 }, i: 'Dos trozos de seis: $\\frac{2}{6}$. A cada cara le toca **la misma parte**.',
    },
    { t: 'En una bolsa hay 5 bolas y 2 son verdes. ¿Qué parte de la barra le toca al verde?', v: () => <Lienzo><Bolsa x={20} y={30} colores={[V, V, COL.k, COL.k, COL.k]} /><Barra x={200} w={180} y={95} h={56} total={5} tramos={[[5, COL.g]]} />{lista(4).map((i) => <path key={i} d={`M${236 + i * 36} 95v56`} />)}</Lienzo>, op: [['2 ÷ 5 = 0.4', 'Dos trozos de 0.2 cada uno.', true], ['2 ÷ 3 ≈ 0.67', 'Partiste la barra solo entre las otras. Son 5 trozos en total.'], ['0.2', 'Ese es el trozo de **una** sola bola.']], i: 'Un trozo por cada bola. Suma los trozos que **te sirven**.' },
  ],
  'C4.2': [
    {
      t: 'La **frecuencia** dice cuántas veces aparece algo. Se preguntó a 36 estudiantes por su deporte.', haz: 'Halla la frecuencia que falta.', e: { x: 5 }, c: [{ k: 'x', t: 'Vóley', min: 0, max: 15 }],
      v: (_, r) => <Con pie={r.x === 9 ? '15 + 12 + 9 = 36 ✓' : `Suman ${27 + r.x}. Deben ser 36`}><Tabla cab={['Deporte', 'Frecuencia']} filas={[['Fútbol', 15], ['Básquet', 12], ['Vóley', <Hueco key="h" v={r.x} ok={r.x === 9} />], ['Total', 36]]} /></Con>, ok: (s) => s.x === 9, sol: { x: 9 }, i: 'Todas juntas dan el total. **Resta**: 36 − 15 − 12 = 9.',
    },
    {
      t: '¿Qué **parte** del grupo prefiere vóley? Compara 9 con el total.', haz: 'Pasa a porcentaje.', e: { p: 0 }, c: [paso(2)],
      v: (_, r) => <Pizarra p={r.p} s={<Lienzo h={118}><Fichas x={44} y={4} n={36} cols={12} d={27} c={(i) => ((r.p ? i % 12 < 3 : i < 9) ? COL.t : COL.g)} /></Lienzo>} r={['9 de 36 = $\\frac{9}{36}$', 'Es 1 de cada 4 = 0.25', '0.25 × 100 = 25 %']} />, ok: (s) => s.p === 2, sol: { p: 2 }, i: 'Eso es la **frecuencia relativa**: frecuencia ÷ total.',
    },
    {
      t: 'La **media** reparte todo por igual. Tres familias tienen 1 hijo y dos familias tienen 4.', haz: 'Nivela las barras.', e: { p: 0 }, c: [paso(1, 'Nivelar')],
      v: (s, r) => <Lienzo>{[1, 1, 1, 4, 4].map((v, i) => { const h = (v + (2.2 - v) * s.p) * 38; return <g key={i}><rect x={34 + i * 70} y={190 - h} width="52" height={h} fill={v === 1 ? COL.m : COL.t} strokeWidth="3" /><T x={60 + i * 70} y={182 - h}>{r.p ? '2.2' : v}</T></g> })}<path d="M20 190h360" strokeWidth="4" /><T x={200} y={228} s={21}>{r.p ? '11 ÷ 5 = 2.2' : '1 + 1 + 1 + 4 + 4 = 11'}</T></Lienzo>, ok: (s) => s.p === 1, sol: { p: 1 }, i: 'Son 1(3) + 4(2) = 11 hijos en 5 familias: **2.2**. Cada valor cuenta **tantas veces como su frecuencia**.',
    },
    {
      t: 'La **mediana** es el dato del centro cuando están ordenados.', haz: 'Tacha uno de cada extremo hasta que quede uno.', e: { p: 0 }, c: [paso(2, 'Tachar los extremos')],
      v: (s, r) => <Lienzo>{[1, 1, 1, 4, 4].map((v, i) => { const k = Math.min(i, 4 - i), f = entre(s.p - k) * (k < 2 ? 1 : 0); return <g key={i} opacity={1 - f * 0.75}><rect x={22 + i * 73} y="60" width="62" height="78" fill={r.p === 2 && i === 2 ? COL.m : COL.g} strokeWidth="3" /><T x={53 + i * 73} y={112} s={36} c={r.p === 2 && i === 2 ? '#10262b' : undefined}>{v}</T><path d={`M${28 + i * 73} 132l${50 * f} ${-66 * f}`} stroke={R} strokeWidth="5" opacity={f} /></g> })}<T x={200} y={196} s={24}>{r.p === 2 ? 'Mediana: 1' : ' '}</T></Lienzo>, ok: (s) => s.p === 2, sol: { p: 2 }, i: 'La mediana es **1**. La **moda**, el que más se repite, también es 1. La media era 2.2: cada una cuenta algo distinto.',
    },
    {
      t: 'En una **tabla de doble entrada**, cada fila y cada columna tiene su total.', haz: 'Halla cuántas mujeres van en combi.', e: { x: 0 }, c: [{ k: 'x', t: 'Mujeres en combi', min: 0, max: 15 }],
      v: (_, r) => <Con pie={r.x === 6 ? '9 + 6 = 15 ✓' : `9 + ${r.x} = ${9 + r.x}. Deben ser 15`}><Tabla cab={['', 'A pie', 'En combi', 'Total']} filas={[['Mujeres', 9, <Hueco key="h" v={r.x} ok={r.x === 6} />, 15], ['Varones', 7, 8, 15], ['Total', 16, 14, 30]]} /></Con>, ok: (s) => s.x === 6, sol: { x: 6 }, i: 'Por la fila: 15 − 9 = 6. Por la columna: 14 − 8 = 6. Empieza por donde **falta un solo dato**.',
    },
    {
      t: 'Hay 4 alumnos con nota 10 y 1 alumno con nota 20. ¿Cuál es la media?', v: () => <Tabla cab={['Nota', 'Alumnos']} filas={[[10, 4], [20, 1]]} />,
      op: [['15', 'Promediaste 10 y 20, pero el 10 aparece **cuatro** veces.'], ['12', '10(4) + 20(1) = 60, y 60 ÷ 5 = 12.', true], ['30', 'Eso es solo la suma de la primera columna.']], i: 'Multiplica cada valor por su frecuencia, suma y divide entre **el total de datos**.',
    },
  ],
  'C4.2b': [
    {
      t: 'Una tabla es una **lista larga resumida**. Si te confunde, desármala.', haz: 'Escribe la lista completa.', e: { p: 0 }, c: [paso(3, 'Desarmar una fila')],
      v: (_, r) => <Con pie={['¿Qué lista es?', '1, 1, 1', '1, 1, 1, 2, 2', '1, 1, 1, 2, 2, 5'][r.p]}><Tabla cab={['Valor', 'Frecuencia']} filas={[[1, 3], [2, 2], [5, 1]]} /><Lienzo h={64}>{[1, 1, 1, 2, 2, 5].map((v, i) => i < [0, 3, 5, 6][r.p] && <g key={i}><rect x={22 + i * 61} y="6" width="52" height="52" fill={[COL.m, V, A][v === 1 ? 0 : v === 2 ? 1 : 2]} /><T x={48 + i * 61} y={42} s={28} c="#10262b">{v}</T></g>)}</Lienzo></Con>, ok: (s) => s.p === 3, sol: { p: 3 }, i: 'La frecuencia dice **cuántas veces se escribe** cada valor.',
    },
    {
      t: 'Con la lista **1, 1, 1, 2, 2, 5** todo es más fácil.', haz: 'Halla las tres medidas.', e: { p: 0 }, c: [paso(2, 'Siguiente medida')], v: (_, r) => <Pizarra p={r.p} s={<Lienzo h={70}><Fichas x={26} y={8} n={6} cols={6} d={60} c={(i) => ((r.p === 1 && i < 3) || (r.p === 2 && (i === 2 || i === 3)) || r.p === 0 ? COL.m : COL.k)} texto={(i) => String([1, 1, 1, 2, 2, 5][i])} /></Lienzo>} r={['Media: 12 ÷ 6 = **2**', 'Moda: el que más sale, **1**', 'Mediana: entre 1 y 2, **1.5**']} />, ok: (s) => s.p === 2, sol: { p: 2 }, i: 'Si hay dos datos al centro, la mediana es **el punto medio** entre ellos.',
    },
    { t: 'Valor 3, frecuencia 2; valor 8, frecuencia 1. ¿Cuál es la mediana?', v: () => <Tabla cab={['Valor', 'Frecuencia']} filas={[[3, 2], [8, 1]]} />, op: [['5.5', 'Ese es el medio entre 3 y 8, pero el 3 está dos veces.'], ['3', 'La lista es 3, **3**, 8: al centro hay un 3.', true], ['2', 'Esa es una frecuencia, no un dato.']], i: 'Primero la lista, **después** la medida.' },
  ],
  'C4.3': [
    {
      t: 'La probabilidad es un número **entre 0 y 1**: 0 es imposible y 1 es seguro.', haz: 'Ubica «sale cara al lanzar una moneda».', e: { x: 0 }, c: [{ k: 'x', t: 'Probabilidad', min: 0, max: 10, ver: (v) => N(v / 10) }],
      v: (s, r) => <Lienzo><path d="M30 40h340v44H30z" fill={COL.g} /><path d={`M30 40h${34 * s.x}v44H30z`} fill={COL.t} /><Recta y={150} min={0} max={1} paso={0.5} v={s.x / 10} d={1} texto={r.x === 0 ? 'Imposible' : r.x < 4 ? 'Poco probable' : r.x === 5 ? 'Mitad y mitad' : r.x === 10 ? 'Seguro' : r.x > 6 ? 'Muy probable' : 'Cerca de la mitad'} /><T x={30} y={212} s={15} a="start" w={500}>sacar 7 con un dado</T><T x={370} y={212} s={15} a="end" w={500}>sacar menos de 7</T></Lienzo>, ok: (s) => s.x === 5, sol: { x: 5 }, i: 'Cara o sello, igual de fácil: **0.5**. Cerca de 1 es muy probable, pero no está garantizado.',
    },
    {
      t: '«Probabilidad de lluvia: **0.7**». ¿Qué significa? Piensa en 10 días parecidos.', haz: 'Marca en cuántos llueve.', e: { k: 0 }, c: [{ k: 'k', t: 'Días con lluvia', min: 0, max: 10 }],
      v: (_, r) => <Lienzo>{lista(10).map((i) => { const x = 24 + (i % 5) * 73, y = 24 + Math.floor(i / 5) * 90, ll = i < r.k; return <g key={i}><rect x={x} y={y} width="62" height="76" fill={ll ? A : COL.k} />{ll ? <g><path d={`M${x + 15} ${y + 40}a10 10 0 0 1 3-19 14 14 0 0 1 26 2 9 9 0 0 1 1 17z`} fill="#fff" stroke="#10262b" /><path d={`M${x + 22} ${y + 48}l-4 12M${x + 33} ${y + 48}l-4 12M${x + 44} ${y + 48}l-4 12`} stroke="#10262b" /></g> : <circle cx={x + 31} cy={y + 38} r="14" fill={COL.m} />}</g> })}<T x={200} y={234} s={23}>{r.k} de 10 = {N(r.k / 10)}</T></Lienzo>, ok: (s) => s.k === 7, sol: { k: 7 }, i: 'Llueve en unos **7 de cada 10** días así. No es el 70 % del día ni de la ciudad.',
    },
    {
      t: 'Lanza una moneda muchas veces. ¿Qué pasa con la **proporción** de caras?', haz: 'Llega a 200 lanzamientos.', e: { n: 0, c: 0 }, c: [{ b: 'Lanzar 10', hace: (s) => ({ n: s.n + 10, c: s.c + caras(10) }), no: (s) => s.n >= 200 }, { b: 'Lanzar 50', hace: (s) => { const k = Math.min(50, 200 - s.n); return { n: s.n + k, c: s.c + caras(k) } }, no: (s) => s.n >= 200 }, { b: 'Empezar de nuevo', hace: () => ({ n: 0, c: 0 }) }],
      v: (s, r) => <Lienzo><T x={200} y={42} s={24}>{r.c} caras de {r.n}</T><Barra y={66} h={62} total={1} tramos={[[s.n > 0.5 ? s.c / s.n : 0, COL.m], [s.n > 0.5 ? 1 - s.c / s.n : 1, COL.g]]} /><path d="M200 54v88" stroke={R} strokeWidth="5" /><T x={200} y={166} s={17}>0.5</T><T x={200} y={220} s={34}>{r.n ? N(r.c / r.n, 3) : '—'}</T></Lienzo>, ok: (s) => s.n >= 200, sol: { n: 200, c: 103 }, i: 'Se esperan 0.5 × 200 = 100. Casi nunca sale exacto, pero la proporción se **acerca a 0.5**.',
    },
    {
      t: 'Salieron **5 caras seguidas**. ¿Qué es más probable en el siguiente lanzamiento?', v: () => <Lienzo>{lista(5).map((i) => <g key={i}><circle cx={48 + i * 62} cy="110" r="27" fill={COL.m} strokeWidth="3" /><T x={48 + i * 62} y={118} s={20} c="#10262b">C</T></g>)}<circle cx="358" cy="110" r="27" strokeDasharray="6 6" strokeWidth="3" /><T x={358} y={120} s={26}>?</T></Lienzo>,
      op: [['Sello, ya le toca', 'La moneda no recuerda lo que salió antes.'], ['Cara, está de racha', 'Las rachas ocurren por azar y no cambian el siguiente lanzamiento.'], ['Las dos igual', 'Cada lanzamiento empieza de cero: 0.5 y 0.5.', true]], i: 'La moneda **no tiene memoria**.',
    },
  ],
  'C4.3b': [
    {
      t: 'Truco: imagina que lo mismo se repite **100 veces**. Tu combi llega tarde con probabilidad 0.2.', haz: 'Pinta las mañanas en que llega tarde.', e: { k: 0 }, c: [{ k: 'k', t: 'Mañanas tarde', min: 0, max: 100, paso: 10 }],
      v: (_, r) => <Lienzo><Fichas x={24} y={18} n={100} cols={10} d={21} c={(i) => (i < r.k ? R : COL.g)} /><T x={312} y={110} s={42}>{r.k}</T><T x={312} y={138} s={17} w={500}>de 100</T><T x={312} y={176} s={24}>= {N(r.k / 100)}</T></Lienzo>, ok: (s) => s.k === 20, sol: { k: 20 }, i: '0.2 son **20 de cada 100**. En unas 80 mañanas llega a tiempo.',
    },
    { t: 'Si vas al colegio **40 mañanas**, ¿en cuántas esperas que la combi llegue tarde?', v: () => <Lienzo><Fichas x={30} y={35} n={40} cols={10} d={34} c={() => COL.g} /><T x={200} y={210} s={22}>probabilidad: 0.2</T></Lienzo>, op: [['20', 'Eso es para 100 mañanas. Aquí son 40.'], ['8, más o menos', '0.2 × 40 = 8. Pueden ser 6 o 10: es lo **esperado**, no una promesa.', true], ['Exactamente 8, siempre', 'El azar varía. 8 es lo esperado, pero puede salir otro número.']], i: '**Probabilidad × repeticiones** = lo que esperas.' },
  ],
  'C4.4': [
    {
      t: 'Un gráfico de líneas cuenta cómo cambia algo **con el tiempo**. Ubica el momento, sube y mira a la izquierda.', haz: 'Lee las ventas del día 3.', e: { d: 1 }, c: [{ k: 'd', t: 'Día', min: 1, max: 6 }],
      v: (s, r) => { const d = [10, 20, 25, 25, 40, 50]; const i = Math.min(4, Math.floor(s.d - 1)); const v = d[i] + (d[i + 1] - d[i]) * (s.d - 1 - i); return <Plano x1={7} y1={60} py={10} ex="día" ey="ventas">{(X, Y) => <g><Datos X={X} Y={Y} d={d} c={COL.t} /><path d={`M${X(s.d)} ${Y(0)}V${Y(v)}H${X(0)}`} stroke={R} strokeWidth="4" strokeDasharray="7 7" /><circle cx={X(s.d)} cy={Y(v)} r="10" fill={COL.m} /><T x={X(0) + 34} y={Y(v) - 9} s={20}>{d[r.d - 1]}</T></g>}</Plano> }, ok: (s) => s.d === 3, sol: { d: 3 }, i: 'El punto está a mitad entre 20 y 30: vale **25**. Mira siempre de cuánto en cuánto va el eje.',
    },
    {
      t: 'Sube: aumentó. Baja: disminuyó. Plano: no cambió. **Más empinado, más rápido.**', haz: 'Elige el tramo donde más aumentó.', e: { t: 1 }, c: [{ k: 't', t: 'Tramo: del día', min: 1, max: 5, ver: (v) => `${v} al ${v + 1}` }],
      v: (_, r) => { const d = [10, 20, 25, 25, 45, 50]; const c = d[r.t] - d[r.t - 1]; return <Plano x1={7} y1={60} py={10} ex="día" ey="ventas">{(X, Y) => <g><Datos X={X} Y={Y} d={d} c={COL.t} /><path d={`M${X(r.t)} ${Y(d[r.t - 1])}L${X(r.t + 1)} ${Y(d[r.t])}`} stroke={COL.m} strokeWidth="11" /><T x={X(2)} y={Y(52)} s={26}>{c ? `+${c}` : 'Igual'}</T></g>}</Plano> }, ok: (s) => s.t === 4, sol: { t: 4 }, i: 'Del 4 al 5 subió 20. El punto más alto es el 6, pero ahí solo subió 5: **no es lo mismo**.',
    },
    {
      t: 'Las ventas pasaron de 40 a 50. ¿Qué **porcentaje** aumentaron?', haz: 'Compara el aumento con lo que había al inicio.', e: { p: 0 }, c: [paso(2)], v: (_, r) => <Pizarra p={r.p} s={<Lienzo h={92}><Barra y={6} h={34} w={288} total={40} tramos={[[40, COL.t, 'antes: 40']]} /><Barra y={50} h={34} total={50} tramos={[[40, COL.t, '40'], [10, COL.m, '+10']]} /></Lienzo>} r={['Aumentó 50 − 40 = 10', '10 de los 40 **iniciales**', '10 ÷ 40 × 100 = 25 %']} />, ok: (s) => s.p === 2, sol: { p: 2 }, i: 'Siempre se compara con el valor **inicial**: 25 %.',
    },
    {
      t: 'Con dos líneas, gana la que está **más arriba**. Donde se cruzan, son iguales.', haz: 'Encuentra el día en que A y B vendieron lo mismo.', e: { d: 1 }, c: [{ k: 'd', t: 'Día', min: 1, max: 6 }],
      v: (s, r) => { const a = [10, 20, 30, 40, 45, 50], b = [40, 36, 33, 40, 25, 20]; return <Plano x1={7} y1={60} py={10} ex="día" ey="ventas">{(X, Y) => <g><path d={`M${X(s.d)} ${Y(0)}V${Y(60)}`} strokeWidth="3" strokeDasharray="6 7" /><Datos X={X} Y={Y} d={a} c={COL.t} p={r.d} /><Datos X={X} Y={Y} d={b} c={R} p={r.d} /><T x={X(6) + 18} y={Y(50) + 6}>A</T><T x={X(6) + 18} y={Y(20) + 6}>B</T><T borde x={X(3.3)} y={Y(53)} s={20}>A {a[r.d - 1]} · B {b[r.d - 1]}</T></g>}</Plano> }, ok: (s) => s.d === 4, sol: { d: 4 }, i: 'El día 4 las dos venden 40. Antes ganaba B; **después gana A**.',
    },
    {
      t: '«La mayor subida fue donde está el punto más alto». ¿Es verdad en este gráfico?', v: () => <Plano x1={6} y1={50} py={10} ex="mes" ey="lluvia">{(X, Y) => <Datos X={X} Y={Y} d={[5, 30, 32, 40, 20]} c={COL.t} />}</Plano>,
      op: [['Sí, en el mes 4', 'El mes 4 es el más alto, pero del 3 al 4 solo subió 8.'], ['No, la mayor subida fue del 1 al 2', 'Subió 25, aunque no llegó al punto más alto.', true]], i: 'No confíes en la primera impresión: **lee los valores y resta**.',
    },
  ],
  'C4.4b': [
    {
      t: 'Mira el gráfico como un **camino con cerros** y camina de izquierda a derecha.', haz: 'Camina hasta la cumbre.', e: { d: 1 }, c: [{ k: 'd', t: 'Paso', min: 1, max: 6 }],
      v: (s, r) => { const d = [20, 30, 30, 50, 35, 15]; const i = Math.min(4, Math.floor(s.d - 1)); const v = d[i] + (d[i + 1] - d[i]) * (s.d - 1 - i); return <Plano x1={7} y1={60} py={10} ex="día" ey="altura">{(X, Y) => <g><path d={`M${X(1)} ${Y(0)}L${d.map((q, j) => `${X(j + 1)} ${Y(q)}`).join('L')}L${X(6)} ${Y(0)}z`} fill={V} strokeWidth="4" /><circle cx={X(s.d)} cy={Y(v) - 30} r="8" fill={COL.m} /><path d={`M${X(s.d)} ${Y(v) - 22}v12l-6 10M${X(s.d)} ${Y(v) - 10}l6 10M${X(s.d) - 8} ${Y(v) - 16}h16`} strokeWidth="4" /><T borde x={X(2) + 24} y={Y(53)} s={21}>{['Empiezas', 'Subiste 10', 'Plano', 'Subiste 20', 'Bajaste 15', 'Bajaste 20'][r.d - 1]}</T></g>}</Plano> }, ok: (s) => s.d === 4, sol: { d: 4 }, i: 'La **cumbre** es el valor máximo: 50. Subir es aumentar; bajar, disminuir; plano, sin cambio.',
    },
    { t: 'Empezaste en 20 y la cumbre está en 50. ¿Cuánto subiste en total?', v: () => <Plano x1={5} y1={60} py={10} ex="día" ey="altura">{(X, Y) => <Datos X={X} Y={Y} d={[20, 30, 30, 50]} c={COL.t} />}</Plano>, op: [['50', 'Esa es la altura de la cumbre. Ya habías empezado en 20.'], ['30', '50 − 20 = 30.', true], ['70', 'Sumaste las alturas. Un cambio se halla **restando**.']], i: 'Cambio = **llegada − salida**.' },
  ],
  'C4.5': [
    {
      t: 'En **una misma bolsa**, el color con más bolas es el más probable.', haz: 'Haz que el rosado sea el más probable.', e: { r: 2 }, c: [{ k: 'r', t: 'Bolas rosadas', min: 1, max: 7 }],
      v: (_, r) => <Lienzo><Bolsa x={30} y={25} colores={[...lista(r.r).map(() => R), A, A, A, V, V]} t={`${r.r + 5} bolas`} />{([['rosado', r.r, R], ['celeste', 3, A], ['verde', 2, V]] as [string, number, string][]).map(([t, n, c], i) => <g key={t}><T x={205} y={62 + i * 58} s={16} a="start">{t} {n}/{r.r + 5}</T><rect x="205" y={70 + i * 58} width={(170 * n) / (r.r + 5)} height="18" fill={c} /></g>)}</Lienzo>, ok: (s) => s.r > 3, sol: { r: 5 }, i: 'Con el mismo total, basta comparar **cuántas hay** de cada color.',
    },
    {
      t: 'Con **bolsas distintas** cambia. A tiene 4 rosadas de 10. B tiene 3 rosadas de 5.', haz: 'Elige la bolsa con más posibilidad de rosada.', e: { b: 0 }, c: [{ k: 'b', t: 'Bolsa', op: [[1, 'Bolsa A'], [2, 'Bolsa B']] }],
      v: (_, r) => <Lienzo><Bolsa x={20} y={8} colores={[R, R, R, R, A, A, A, A, A, A]} t="A: 4 de 10" /><Bolsa x={225} y={8} colores={[R, R, R, A, A]} t="B: 3 de 5" />{r.b > 0 && <g><Barra x={25} y={190} w={140} h={24} total={10} tramos={[[4, R], [6, A]]} /><Barra x={230} y={190} w={140} h={24} total={10} tramos={[[6, R], [4, A]]} /><T x={95} y={240}>0.4</T><T x={300} y={240}>0.6</T></g>}</Lienzo>, ok: (s) => s.b === 2, sol: { b: 2 }, i: 'A tiene **más** rosadas, pero en B son mayor parte: 0.6 contra 0.4. Compara **fracciones**, no cantidades.',
    },
    {
      t: 'Lanzas dos dados y sumas. Hay **36 resultados**, pero no todas las sumas salen igual.', haz: 'Encuentra la suma que tiene más formas de salir.', e: { n: 12 }, c: [{ k: 'n', t: 'Suma', min: 2, max: 12 }],
      v: (_, r) => <Lienzo>{lista(6).map((i) => <g key={i}><Dado x={62 + i * 33} y={6} l={26} n={i + 1} /><Dado x={28} y={38 + i * 33} l={26} n={i + 1} /></g>)}{lista(36).map((k) => { const i = k % 6, j = Math.floor(k / 6), q = i + j + 2; return <g key={k}><rect x={60 + i * 33} y={36 + j * 33} width="30" height="30" fill={q === r.n ? COL.m : COL.g} strokeWidth="1.5" /><T x={75 + i * 33} y={57 + j * 33} s={15} c={q === r.n ? '#10262b' : undefined}>{q}</T></g> })}<T x={330} y={110} s={44}>{6 - Math.abs(r.n - 7)}</T><T x={330} y={138} s={16} w={500}>{r.n === 2 || r.n === 12 ? 'forma' : 'formas'}</T><T x={330} y={164} s={16} w={500}>de 36</T></Lienzo>, ok: (s) => s.n === 7, sol: { n: 7 }, i: 'El **7** sale de 6 formas y el 12 solo de una: es seis veces más probable.',
    },
    {
      t: '«En una rifa ganas o no ganas, así que tienes la mitad de posibilidades». Compraste 1 boleto de 200.', v: () => <Lienzo><Fichas x={24} y={18} n={200} cols={20} d={17.6} c={(i) => (i === 87 ? R : COL.g)} /><T x={200} y={228} s={19}>tu boleto es el rosado</T></Lienzo>,
      op: [['Es verdad: hay dos opciones', 'Hay dos opciones, pero no pesan igual: 1 boleto contra 199.'], ['Es falso: es 1 de 200', '$\\frac{1}{200}$ = 0.005, muy lejos de 0.5.', true]], i: 'Que haya dos opciones **no** las hace igual de probables.',
    },
  ],
  'C4.5b': [
    {
      t: '¿3 de 5 o 4 de 10? Los totales no coinciden. **Junta bolsas iguales** hasta que coincidan.', haz: 'Repite la bolsa de 5 hasta tener 10 bolas.', e: { n: 1 }, c: [{ k: 'n', t: 'Bolsas de 3 rosadas y 2 celestes', min: 1, max: 3 }],
      v: (_, r) => <Lienzo>{lista(r.n).map((k) => <g key={k}><rect x={18 + k * 124} y="24" width="116" height="60" fill={COL.g} /><Fichas x={26 + k * 124} y={44} n={5} cols={5} d={21} redonda c={(i) => (i < 3 ? R : A)} /></g>)}<T x={200} y={112} s={20}>{3 * r.n} de {5 * r.n}</T><Fichas x={62} y={146} n={10} cols={10} d={28} redonda c={(i) => (i < 4 ? R : A)} /><T x={200} y={206} s={20}>4 de 10</T><T x={200} y={238} s={18}>{r.n === 2 ? '6 de 10 gana a 4 de 10' : ' '}</T></Lienzo>, ok: (s) => s.n === 2, sol: { n: 2 }, i: 'La mezcla no cambia: 3 de 5 es lo mismo que **6 de 10**. Y 6 es más que 4.',
    },
    { t: '¿Cuál es más probable: 2 de 3 o 5 de 9?', v: () => <Lienzo><Fichas x={138} y={40} n={3} cols={3} d={42} redonda c={(i) => (i < 2 ? R : A)} /><Fichas x={22} y={140} n={9} cols={9} d={40} redonda c={(i) => (i < 5 ? R : A)} /></Lienzo>, op: [['5 de 9, porque 5 es más', 'Iguala los totales: junta tres bolsas de 3.'], ['2 de 3', 'Tres bolsas de 3 dan 6 de 9, más que 5 de 9.', true], ['Son iguales', '2 de 3 equivale a 6 de 9, no a 5 de 9.']], i: '**Mismo total**, y comparar es fácil.' },
  ],
}
