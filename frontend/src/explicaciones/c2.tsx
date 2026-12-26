import { Balanza, COL, entre, Fichas, Hueco, Lienzo, lista, N, Pizarra, Plano, T, Tabla } from './dibujos'
import type { Control, Escena } from './tipos'

const paso = (max: number, b = 'Siguiente paso'): Control => ({ b, hace: (s) => ({ p: s.p + 1 }), no: (s) => s.p >= max })
/** Barras de x y cuadritos de 1: el álgebra que se puede tocar. */
const Tiras = ({ x, u, y, cx = COL.t, cu = COL.m, menos }: { x: number; u: number; y: number; cx?: string; cu?: string; menos?: boolean }) => (
  <g>{lista(x).map((i) => <g key={i}><rect x={20 + i * 50} y={y} width="44" height="62" fill={cx} strokeDasharray={menos ? '6 5' : undefined} /><T x={42 + i * 50} y={y + 39} s={22} c={cx === COL.t ? 'var(--card)' : '#10262b'}>{menos ? '−x' : 'x'}</T></g>)}
    {lista(u).map((i) => <g key={`u${i}`}><rect x={26 + Math.round(x) * 50 + (i % 4) * 26} y={y + 5 + Math.floor(i / 4) * 27} width="22" height="22" fill={cu} /><T x={37 + Math.round(x) * 50 + (i % 4) * 26} y={y + 22 + Math.floor(i / 4) * 27} s={14} c="#10262b">1</T></g>)}</g>
)

export const C2: Record<string, Escena[]> = {
  'C2.1': [
    {
      t: 'Dos números suman 10: $x + y = 10$. **Hay muchas respuestas**, y todas están en una recta.', haz: 'Mueve el punto hasta que $x$ sea 4 más que $y$.', e: { x: 2 }, c: [{ k: 'x', t: 'x', min: 1, max: 10, ver: (v) => `x = ${v}, y = ${10 - v}` }],
      v: (s, r) => <Plano x1={10} y1={10} px={2} py={2} f={[[(x) => 10 - x, COL.t]]} p={[[s.x, 10 - s.x, `(${r.x}; ${10 - r.x})`]]} />, ok: (s) => s.x === 7, sol: { x: 7 }, i: 'De todos los pares que suman 10, solo **(7; 3)** cumple también que la diferencia es 4.',
    },
    {
      t: 'Esa segunda condición, $x - y = 4$, es **otra recta**.', haz: 'Dibújala y mira dónde se cruzan.', e: { p: 0 }, c: [paso(1, 'Dibujar x − y = 4')],
      v: (s, r) => <Plano x1={10} y1={10} px={2} py={2} f={[[(x) => 10 - x, COL.t], [(x) => (x <= s.p * 10.1 ? x - 4 : NaN), COL.a]]} p={r.p && s.p > 0.72 ? [[7, 3, '(7; 3)']] : []} />, ok: (s) => s.p === 1, sol: { p: 1 }, i: 'La solución de un sistema es el punto que está en **las dos rectas a la vez**.',
    },
    {
      t: 'No siempre hace falta dibujar. Si $y$ ya vale $2x$, **cámbiala por $2x$**. Eso es **sustituir**.', haz: 'Resuelve: $y = 2x$ y $x + y = 12$.', e: { p: 0 }, c: [paso(3)],
      v: (_, r) => <Pizarra p={r.p} r={['$x$ + $y$ = 12', '$x$ + $2x$ = 12', '$3x$ = 12, entonces $x$ = 4', '$y$ = 2 × 4 = 8']} s={<Lienzo h={58}><Fichas x={20} y={6} n={r.p > 0 ? 3 : 2} cols={5} d={60} c={(i) => (i ? COL.m : COL.t)} texto={(i) => (i && !r.p ? 'y' : 'x')} /><T x={300} y={40} s={26}>= 12</T></Lienzo>} />, ok: (s) => s.p === 3, sol: { p: 3 }, i: 'Al sustituir queda **una sola letra**. Halla esa y después la otra.',
    },
    {
      t: 'Si una ecuación tiene $+2y$ y la otra $-2y$, **súmalas**: las $y$ se cancelan. Eso es **reducir**.', haz: 'Suma las dos ecuaciones.', e: { p: 0 }, c: [paso(2)],
      v: (_, r) => <Pizarra p={r.p + 1} r={['$3x$ + $2y$ = 16', '$5x$ − $2y$ = 8', 'Suma: $8x$ = 24', '$x$ = 3, y de ahí $y$ = 3.5']} />, ok: (s) => s.p === 2, sol: { p: 2 }, i: 'Sumar hace **desaparecer una letra**. Si los términos son iguales, **resta** las ecuaciones; si no son iguales ni opuestos, multiplica antes para igualarlos.',
    },
    {
      t: '¿Siempre se cruzan dos rectas?', haz: 'Cambia la inclinación hasta que **nunca** se crucen.', e: { m: 2 }, c: [{ k: 'm', t: 'Inclinación de la recta celeste', min: 1, max: 3, paso: 0.5, ver: (v) => N(v) }],
      v: (s, r) => <Plano x1={8} y1={8} px={2} py={2} f={[[(x) => x + 3, COL.t], [(x) => s.m * x + 1, COL.a]]} p={r.m !== 1 && 2 / (r.m - 1) > 0 && 2 / (r.m - 1) < 5.1 ? [[2 / (r.m - 1), 2 / (r.m - 1) + 3, 'aquí']] : []} />, ok: (s) => s.m === 1, sol: { m: 1 }, i: 'Misma inclinación y distinta altura: son paralelas y el sistema **no tiene solución**. Si fueran la misma recta, tendría **infinitas**.',
    },
    {
      t: 'Para resolver $y = x + 1$ y $2x + y = 10$, ¿qué camino es más corto?', v: () => <Pizarra p={1} r={['$y$ = $x$ + 1', '$2x$ + $y$ = 10']} />,
      op: [['Sustituir', '$y$ ya está sola: ponla en la otra. $2x + x + 1 = 10$, así que $x = 3$, $y = 4$.', true], ['Sumar las ecuaciones', 'Se puede, pero no se cancela nada al sumar. Mira qué letra ya está sola.'], ['Probar al azar', 'Puede funcionar con números chicos, pero no te asegura la respuesta.']], i: 'Letra ya despejada: **sustituye**. Términos iguales u opuestos: **reduce**. Y comprueba en las dos ecuaciones.',
    },
  ],
  'C2.1b': [
    {
      t: 'Un sistema son **dos pistas** sobre los mismos números. Pista 1: suman 12. Pista 2: el primero tiene 4 más.', haz: 'Reparte 12 fichas para cumplir las dos pistas.', e: { x: 6 }, c: [{ k: 'x', t: 'Primer número', min: 0, max: 12 }],
      v: (_, r) => <Lienzo><Fichas x={20} y={56} n={r.x} cols={12} d={30} redonda c={(i) => (i >= 12 - r.x ? COL.m : COL.t)} /><Fichas x={20} y={126} n={12 - r.x} cols={12} d={30} redonda c={() => COL.t} /><T x={20} y={42} a="start">Primero: {r.x}</T><T x={20} y={112} a="start">Segundo: {12 - r.x}</T><T x={200} y={200} s={19}>Suman 12 ✓</T><T x={200} y={230} s={19}>El primero tiene {Math.abs(2 * r.x - 12)} {r.x < 6 ? 'menos' : 'más'} {r.x === 8 ? '✓' : ''}</T></Lienzo>,
      ok: (s) => s.x === 8, sol: { x: 8 }, i: '8 y 4. Cada pista sola tiene muchas respuestas; **juntas, solo una**.',
    },
    {
      t: '¿Cómo hallarlo sin probar? Quita primero **lo que uno tiene de más**.', haz: 'Hazlo paso a paso.', e: { p: 0 }, c: [paso(2)],
      v: (_, r) => <Pizarra p={r.p} r={['12 − 4 = 8. Ahora son iguales', '8 ÷ 2 = 4. Ese es el segundo', '4 + 4 = 8. Ese es el primero']} />, ok: (s) => s.p === 2, sol: { p: 2 }, i: 'Si quitas la diferencia, lo que queda se **parte en dos iguales**.',
    },
    { t: 'Dos números suman 20 y uno tiene 6 más que el otro. ¿Cuáles son?', v: () => <Lienzo><T x={200} y={80} s={26}>x + y = 20</T><T x={200} y={130} s={26}>x − y = 6</T><T x={200} y={190} s={36} c={COL.t}>¿x? ¿y?</T></Lienzo>, op: [['14 y 6', 'Suman 20, pero la diferencia es 8. Falla la segunda pista.'], ['13 y 7', '13 + 7 = 20 y 13 − 7 = 6. Cumple las dos.', true], ['16 y 10', 'La diferencia es 6, pero suman 26. Falla la primera pista.']], i: 'Comprueba siempre en **las dos** pistas.' },
  ],
  'C2.2': [
    {
      t: 'Un mototaxi cobra S/ 3 al subir y S/ 2 por kilómetro. **A cada distancia le toca un solo precio.**', haz: 'Viaja 5 km.', e: { x: 0 }, c: [{ k: 'x', t: 'Kilómetros', min: 0, max: 6 }],
      v: (s, r) => <Plano x1={6} y1={16} py={4} ex="km" ey="S/" f={[[(x) => (x <= s.x + 0.01 ? 2 * x + 3 : NaN), COL.t], [(x) => 2 * x + 3, COL.t, true]]} p={[[s.x, 2 * s.x + 3, `S/ ${2 * r.x + 3}`]]}>{(X, Y) => <path d={`M${X(s.x)} ${Y(0)}V${Y(2 * s.x + 3)}H${X(0)}`} strokeDasharray="5 6" strokeWidth="2.5" />}</Plano>, ok: (s) => s.x === 5, sol: { x: 5 }, i: '2 × 5 + 3 = **S/ 13**. Eso es una función: $y = 2x + 3$.',
    },
    {
      t: 'En $y = mx + b$, **b** es donde empieza y **m** es cuánto sube en cada paso.', haz: 'Haz que la recta empiece en 1 y suba de 3 en 3.', e: { m: 1, b: 3 }, c: [{ k: 'm', t: 'm (sube por paso)', min: -2, max: 4 }, { k: 'b', t: 'b (empieza)', min: 0, max: 8 }],
      v: (s, r) => <Plano x1={5} y0={-4} y1={16} py={4} f={[[(x) => s.m * x + s.b, COL.t]]} p={[[0, s.b, `b = ${r.b}`]]}>{(X, Y) => <g><path d={`M${X(1)} ${Y(s.m + s.b)}H${X(2)}V${Y(2 * s.m + s.b)}`} stroke={COL.r} strokeWidth="4" /><T x={X(2) + 8} y={Y(1.5 * s.m + s.b) + 6} s={17} a="start">{r.m >= 0 ? '+' : '−'}{Math.abs(r.m)}</T></g>}</Plano>, ok: (s) => s.m === 3 && s.b === 1, sol: { m: 3, b: 1 }, i: 'Con esos dos números dibujas **cualquier recta que no sea vertical**. Si $m$ es negativa, baja.',
    },
    {
      t: '¿Y si solo tienes una tabla? Mira **cuánto cambia y** cuando **x** cambia.', haz: 'Descubre la regla.', e: { p: 0 }, c: [paso(3)],
      v: (_, r) => <Pizarra p={r.p} s={<Tabla cab={['x', '2', '6']} filas={[['y', '7', '15']]} />} r={['x sube 4; y sube 8', '$m$ = 8 ÷ 4 = 2', 'En x = 2: 2 × 2 = 4, y falta 3 para 7', '$y$ = $2x$ + 3']} />, ok: (s) => s.p === 3, sol: { p: 3 }, i: 'Pendiente = **cambio de y ÷ cambio de x**. Luego busca lo que falta: ese es $b$.',
    },
    {
      t: 'No toda curva es una función. **La prueba**: pasa una línea vertical.', haz: 'Mueve la línea hasta que toque el círculo dos veces.', e: { x: 1 }, c: [{ k: 'x', t: 'Posición de la línea', min: 0, max: 9 }],
      v: (s, r) => { const d = Math.sqrt(Math.max(0, 9 - (s.x - 6) ** 2)); return <Lienzo><path d="M30 20V225M20 215H380" strokeWidth="3" /><circle cx="258" cy="115" r="80" strokeWidth="5" stroke={COL.t} /><path d={`M${98 + s.x * 26.67} 15V228`} stroke={COL.r} strokeWidth="4" strokeDasharray="8 7" />{r.x > 3 && r.x < 9 && [1, -1].map((g) => <circle key={g} cx={98 + s.x * 26.67} cy={115 + g * d * 26.67} r="8" fill={COL.m} />)}<T x={200} y={246} s={20}>{r.x > 3 && r.x < 9 ? '2 toques' : r.x === 3 || r.x === 9 ? '1 toque' : '0 toques'}</T></Lienzo> }, ok: (s) => s.x > 3 && s.x < 9, sol: { x: 6 }, i: 'Un mismo $x$ tendría **dos valores** de $y$. Por eso el círculo no es una función.',
    },
    {
      t: '¿Cuál de estas tablas **no** es una función?', v: () => <div className="grid w-full gap-4 p-4"><Tabla cab={['A: x', '1', '2', '3']} filas={[['y', '5', '5', '5']]} /><Tabla cab={['B: x', '1', '1', '2']} filas={[['y', '4', '7', '9']]} /></div>,
      op: [['La A, porque la y se repite', 'Que y se repita está permitido: tres viajes pueden costar lo mismo.'], ['La B, porque al 1 le tocan dos valores', 'x = 1 da 4 y también 7. No sabrías cuál es.', true], ['Ninguna, las dos son funciones', 'Mira la x de la tabla B: el 1 aparece dos veces con distinto resultado.']], i: 'A cada $x$ le toca **un solo** $y$. Repetir $y$ sí se puede.',
    },
  ],
  'C2.2b': [
    {
      t: 'Una función es una **máquina**: metes un número, aplica su receta y sale otro.', haz: 'Mete el 3.', e: { x: 0 }, c: [{ k: 'x', t: 'Número que entra', min: 0, max: 6 }],
      v: (_, r) => <Lienzo><circle cx="52" cy="110" r="32" fill={COL.m} /><T x={52} y={121} s={32} c="#10262b">{r.x}</T><path d="M88 110h30M106 98l13 12-13 12" strokeWidth="4" /><rect x="124" y="50" width="152" height="120" fill={COL.t} /><T x={200} y={94} s={22} c="var(--card)">× 3</T><path d="M150 110h100" stroke="var(--card)" /><T x={200} y={144} s={22} c="var(--card)">+ 1</T><path d="M282 110h30M300 98l13 12-13 12" strokeWidth="4" /><circle cx="350" cy="110" r="34" fill={COL.a} /><T x={350} y={121} s={32} c="#10262b">{3 * r.x + 1}</T><T x={200} y={220} s={23}>3 × {r.x} + 1 = {3 * r.x + 1}</T></Lienzo>, ok: (s) => s.x === 3, sol: { x: 3 }, i: 'Si metes 3 **siempre** sale 10. La misma entrada nunca da dos salidas.',
    },
    {
      t: 'Ahora la receta está **escondida**. Entra 0 y sale 2; entra 1 y sale 6; entra 2 y sale 10.', haz: 'Encuentra los dos números de la receta.', e: { m: 1, b: 0 }, c: [{ k: 'm', t: 'Multiplica por', min: 1, max: 6 }, { k: 'b', t: 'Suma', min: 0, max: 5 }],
      v: (_, r) => <div className="w-full p-4"><Tabla cab={['Entra', 'Debe salir', 'Tu receta']} filas={[0, 1, 2].map((x) => [x, 4 * x + 2, <Hueco key={x} v={r.m * x + r.b} ok={r.m * x + r.b === 4 * x + 2} />])} /></div>, ok: (s) => s.m === 4 && s.b === 2, sol: { m: 4, b: 2 }, i: 'Con 0 sale lo que **se suma** (2). Y cada vez aumenta 4: eso es lo que **se multiplica**.',
    },
    { t: 'Una máquina da: 0 → 5, 1 → 8, 2 → 11. ¿Cuál es su receta?', v: () => <Lienzo><T x={200} y={75} s={30}>0 → 5</T><T x={200} y={130} s={30}>1 → 8</T><T x={200} y={185} s={30}>2 → 11</T></Lienzo>, op: [['× 5, + 3', 'Con 0 daría 3, no 5.'], ['× 3, + 5', 'Con 0 sale 5 y cada vez aumenta 3.', true], ['+ 5', 'Con 1 daría 6, no 8. También se multiplica.']], i: 'Primero mira qué sale con **0**; después, **cuánto aumenta**.' },
  ],
  'C2.3': [
    {
      t: 'La **x** es una tira de largo desconocido. $3x$ son tres tiras.', haz: 'Junta $3x + 2x$.', e: { p: 0 }, c: [paso(1, 'Juntar')],
      v: (s, r) => <Lienzo><Tiras x={3} u={0} y={90} /><g transform={`translate(${170 - s.p * 20} ${-60 + s.p * 60})`}><Tiras x={2} u={0} y={90} cx={COL.a} /></g><T x={200} y={210} s={30}>{r.p ? '3x + 2x = 5x' : '3x + 2x'}</T></Lienzo>, ok: (s) => s.p === 1, sol: { p: 1 }, i: 'Tres tiras y dos tiras son **cinco tiras**: $5x$. La x no cambia, solo cuentas cuántas hay.',
    },
    {
      t: 'Ahora hay tiras y también **cuadritos de 1**. ¿Se pueden juntar $3x$ y $2$?', haz: 'Cambia el largo de x y mira si las tiras y los cuadritos llegan a ser lo mismo.', e: { x: 2, q: 0 }, c: [{ k: 'x', t: 'Largo de x', min: 1, max: 5 }, { b: 'Ya lo vi', hace: () => ({ q: 1 }), no: (s) => s.x === 2 }],
      v: (s, r) => <Lienzo>{lista(3).map((i) => <g key={i}><rect x="30" y={26 + i * 42} width={s.x * 34} height="32" fill={COL.t} /><T x={30 + s.x * 17} y={49 + i * 42} c="var(--card)">x</T></g>)}{lista(2).map((i) => <rect key={i} x={250 + i * 40} y="68" width="34" height="34" fill={COL.m} />)}<T x={200} y={190} s={22}>3x + 2 = 3({r.x}) + 2 = {3 * r.x + 2}</T><T x={200} y={222} s={19} w={500}>¿Y 5x? Daría {5 * r.x}{r.x === 1 ? ' (solo coincide aquí)' : ''}</T></Lienzo>, ok: (s) => s.q === 1, sol: { x: 4, q: 1 }, i: '$3x + 2$ **se queda así**: tiras con tiras, cuadritos con cuadritos.',
    },
    {
      t: 'El signo va pegado al término. $-2x$ son dos tiras que **quitan**.', haz: 'Cancela: $5x - 2x$.', e: { p: 0 }, c: [paso(2, 'Cancelar un par')],
      v: (s, r) => <Lienzo>{lista(5).map((i) => <g key={i} opacity={i >= 5 - r.p ? 0.12 : 1}><rect x={40 + i * 66} y="26" width="52" height="68" fill={COL.t} /><T x={66 + i * 66} y={69} s={24} c="var(--card)">x</T></g>)}{lista(2).map((i) => <g key={i} opacity={1 - entre(s.p - i) * 0.88}><rect x={304 - i * 66} y="106" width="52" height="68" fill="#f3b0c4" strokeDasharray="6 5" /><T x={330 - i * 66} y={149} s={22} c="#10262b">−x</T></g>)}<T x={200} y={226} s={28}>5x − 2x = {r.p === 2 ? '3x' : '…'}</T></Lienzo>, ok: (s) => s.p === 2, sol: { p: 2 }, i: 'Una tira y su opuesta **suman cero**. Quedan $3x$.',
    },
    {
      t: '¿Cuánto es $(x + 3)(x + 2)$? Es el **área de un rectángulo** con esos lados.', haz: 'Llena los cuatro pedazos.', e: { p: 0 }, c: [paso(4, 'Llenar un pedazo')],
      v: (_, r) => { const q: [number, number, number, number, string, string][] = [[90, 38, 104, 104, COL.t, 'x²'], [194, 38, 78, 104, COL.a, '3x'], [90, 142, 104, 52, COL.m, '2x'], [194, 142, 78, 52, '#9ccb6b', '6']]; return <Lienzo><T x={142} y={28}>x</T><T x={233} y={28}>3</T><T x={70} y={96}>x</T><T x={70} y={174}>2</T>{q.map(([x, y, w, h, c, t], i) => <g key={i}><rect x={x} y={y} width={w} height={h} fill={i < r.p ? c : COL.g} />{i < r.p && <T x={x + w / 2} y={y + h / 2 + 8} s={24} c={i ? '#10262b' : 'var(--card)'}>{t}</T>}</g>)}<T x={200} y={236} s={23}>{r.p === 4 ? 'x² + 5x + 6' : ' '}</T></Lienzo> }, ok: (s) => s.p === 4, sol: { p: 4 }, i: '$x^2 + 3x + 2x + 6$ = $x^2 + 5x + 6$. **Todos con todos**, y luego junta los parecidos.',
    },
    {
      t: '¿Cuánto es $4x + 5 - x + 2$?', v: () => <Lienzo><Tiras x={4} u={0} y={20} /><g transform="translate(200 0)"><Tiras x={1} u={0} y={20} cx="#f3b0c4" menos /></g><g transform="translate(0 90)"><Tiras x={0} u={7} y={20} /></g></Lienzo>,
      op: [['$10x$', 'Mezclaste tiras con cuadritos. Son cosas distintas.'], ['$3x + 7$', 'Cuatro tiras menos una son 3, y 5 + 2 = 7.', true], ['$4x + 7$', 'Olvidaste la $-x$: quita una tira.']], i: 'Primero las $x$, después los números, y **cada uno con su signo**.',
    },
  ],
  'C2.3b': [
    {
      t: 'Juntar términos es como **ordenar tu mochila**: cuadernos con cuadernos y lapiceros con lapiceros. Aquí $c$ y $l$ solo son etiquetas para no mezclarlos.', haz: 'Junta lo igual con lo igual.', e: { p: 0 }, c: [paso(1, 'Ordenar')],
      v: (s, r) => <Lienzo>{['c', 'c', 'c', 'l', 'l', 'c', 'c', 'l'].map((q, i) => { const o = [0, 1, 2, 0, 1, 3, 4, 2][i]; const x1 = 16 + i * 47; const y1 = 80; const x2 = 40 + o * 60; const y2 = q === 'c' ? 26 : 112; const x = x1 + (x2 - x1) * s.p; const y = y1 + (y2 - y1) * s.p; return q === 'c' ? <g key={i}><rect x={x} y={y} width="36" height="50" fill={COL.t} /><path d={`M${x + 8} ${y}v50`} /></g> : <path key={i} d={`M${x + 10} ${y}h14v42l-7 12-7-12z`} fill={COL.m} /> })}<T x={200} y={224} s={26}>{r.p ? '5c + 3l' : '3c + 2l + 2c + l'}</T></Lienzo>, ok: (s) => s.p === 1, sol: { p: 1 }, i: '5 cuadernos y 3 lapiceros: $5c + 3l$. **No son 8 «cuadernolapiceros».** Con $x$ y los números pasa igual.',
    },
    {
      t: 'Con $x$ es igual: $3x + 5 + 2x + 1$.', haz: 'Simplifica paso a paso.', e: { p: 0 }, c: [paso(2)], v: (_, r) => <Pizarra p={r.p} s={<Lienzo h={80}>{r.p ? <Tiras x={5} u={6} y={10} /> : <g transform="scale(.9)"><Tiras x={3} u={5} y={10} /><g transform="translate(270 0)"><Tiras x={2} u={1} y={10} /></g></g>}</Lienzo>} r={['$3x$ + 5 + $2x$ + 1', 'Las x: $3x$ + $2x$ = $5x$', 'Los números: 5 + 1 = 6 → $5x$ + 6']} />, ok: (s) => s.p === 2, sol: { p: 2 }, i: 'Subraya con un color las $x$ y con otro los números. **Suma por colores.**',
    },
    { t: '¿Cuánto es $2x + 4 + 3x$?', v: () => <Lienzo><Tiras x={2} u={4} y={30} /><g transform="translate(0 84)"><Tiras x={3} u={0} y={30} cx={COL.a} /></g></Lienzo>, op: [['$9x$', 'El 4 no tiene x: son cuadritos sueltos.'], ['$5x + 4$', '2 tiras + 3 tiras = 5 tiras, y quedan 4 cuadritos.', true], ['$5x^2 + 4$', 'Al **sumar** tiras siguen siendo tiras. $x^2$ aparece al multiplicar.']], i: 'Iguales con iguales. Lo demás **se deja como está**.' },
  ],
  'C2.4': [
    {
      t: 'Una ecuación es una **balanza en equilibrio**. Aquí: $3x + 4 = 19$. Queremos dejar las $x$ solas.', haz: 'Quita 4 pesas **de cada lado**.', e: { a: 4, b: 19 }, c: [{ k: 'a', t: 'Pesas a la izquierda', min: 0, max: 4 }, { k: 'b', t: 'Pesas a la derecha', min: 10, max: 19 }],
      v: (s, r) => <Balanza x={5} izq={[3, s.a]} der={[0, s.b]} abajo={`3x ${r.a ? `+ ${r.a} ` : ''}${15 + r.a === r.b ? '=' : '≠'} ${r.b}`} />, ok: (s) => s.a === 0 && s.b === 15, sol: { a: 0, b: 15 }, i: 'Si quitas solo de un lado, se inclina. **Lo que haces a un lado, lo haces al otro.**',
    },
    {
      t: 'Queda $3x = 15$: tres cajas iguales pesan 15.', haz: 'Reparte 15 entre las 3 cajas.', e: { p: 0 }, c: [paso(1, 'Dividir entre 3')],
      v: (_, r) => <Balanza x={5} izq={[r.p ? 1 : 3, 0]} der={[0, r.p ? 5 : 15]} abajo={r.p ? 'x = 5' : '3x = 15'} />, ok: (s) => s.p === 1, sol: { p: 1 }, i: 'Cada caja pesa **5**. Dividiste **los dos lados** entre 3.',
    },
    {
      t: 'Si hay $x$ en los dos lados, **quita cajas de ambos**. Aquí: $5x + 2 = 2x + 14$.', haz: 'Avanza hasta dejar una caja sola.', e: { p: 0 }, c: [{ b: 'Siguiente paso', hace: (s) => ({ p: s.p + 1 }), no: (s) => s.p >= 3 }],
      v: (_, r) => { const e: [[number, number], [number, number], string][] = [[[5, 2], [2, 14], '5x + 2 = 2x + 14'], [[3, 2], [0, 14], '3x + 2 = 14'], [[3, 0], [0, 12], '3x = 12'], [[1, 0], [0, 4], 'x = 4']]; const q = e[r.p]; return <Balanza x={4} izq={q[0]} der={q[1]} abajo={q[2]} /> }, ok: (s) => s.p === 3, sol: { p: 3 }, i: 'Quitaste $2x$, luego 2, y repartiste entre 3. La balanza **nunca se inclinó**.',
    },
    {
      t: '¿Cómo sabes que está bien? **Pon tu respuesta en la ecuación** del inicio.', haz: 'Comprueba $x = 4$ en $5x + 2 = 2x + 14$.', e: { x: 1 }, c: [{ k: 'x', t: 'Valor de x', min: 0, max: 8 }],
      v: (s, r) => <Lienzo><T x={105} y={40} s={19}>5({r.x}) + 2 = {5 * r.x + 2}</T><T x={300} y={40} s={19}>2({r.x}) + 14 = {2 * r.x + 14}</T><rect x="60" y={215 - s.x * 18.5 - 7.4} width="90" height={s.x * 18.5 + 7.4} transform="translate(0 0)" fill={COL.t} /><rect x="255" y={215 - s.x * 7.4 - 51.8} width="90" height={s.x * 7.4 + 51.8} fill={COL.m} /><path d="M30 215h340" strokeWidth="4" /><T x={202} y={150} s={40}>{r.x === 4 ? '=' : '≠'}</T></Lienzo>, ok: (s) => s.x === 4, sol: { x: 4 }, i: 'Los dos lados dan **22**. Si salen iguales, tu respuesta es correcta y nadie tiene que decírtelo.',
    },
    {
      t: '¿Qué valor de $x$ cumple $2x + 3 = 2x + 8$?', v: () => <Balanza x={3} izq={[2, 3]} der={[2, 8]} abajo="2x + 3 = 2x + 8 ?" />,
      op: [['$x = 5$', 'Prueba: 2(5) + 3 = 13 y 2(5) + 8 = 18. No son iguales.'], ['Ninguno', 'Quita $2x$ de cada lado: queda 3 = 8, y eso nunca es verdad.', true], ['Cualquiera', 'Eso pasaría si quedara algo cierto, como 3 = 3.']], i: 'Queda algo falso (3 = 8): **ninguna solución**. Queda algo cierto (3 = 3): **todas** sirven.',
    },
  ],
  'C2.4b': [
    {
      t: 'Una ecuación cuenta un camino: **pensé un número, lo multipliqué por 4, le sumé 3 y salió 23**.', haz: 'Regresa por el camino, del final al principio.', e: { p: 0 }, c: [paso(2, 'Retroceder')],
      v: (_, r) => <Lienzo>{[['x', r.p > 1 ? '5' : '?'], ['4x', r.p > 0 ? '20' : '?'], ['4x + 3', '23']].map(([a, b], i) => <g key={i}><rect x={16 + i * 134} y="70" width="100" height="74" fill={b === '?' ? COL.g : i ? COL.t : COL.m} /><T x={66 + i * 134} y={118} s={32} c={b === '?' ? undefined : i ? 'var(--card)' : '#10262b'}>{b}</T><T x={66 + i * 134} y={58}>{a}</T></g>)}<T x={133} y={40} s={17}>× 4 →</T><T x={267} y={40} s={17}>+ 3 →</T><T x={267} y={186} s={22} o={r.p > 0 ? 1 : 0.2}>← − 3</T><T x={133} y={186} s={22} o={r.p > 1 ? 1 : 0.2}>← ÷ 4</T></Lienzo>, ok: (s) => s.p === 2, sol: { p: 2 }, i: '23 − 3 = 20, y 20 ÷ 4 = **5**. Se deshace **primero lo último** que se hizo.',
    },
    { t: 'Pensé un número, lo multipliqué por 5 y le quité 2. Salió 28. ¿Cuál era?', v: () => <Lienzo><T x={200} y={90} s={30}>5x − 2 = 28</T><T x={200} y={150} s={24}>? → × 5 → − 2 → 28</T></Lienzo>, op: [['6', '28 + 2 = 30, y 30 ÷ 5 = 6.', true], ['5.2', 'Restaste 2 otra vez. Lo contrario de quitar es **sumar**.'], ['150', 'Multiplicaste al regresar. Lo contrario de × 5 es ÷ 5.']], i: 'Lo contrario de sumar es restar; lo contrario de multiplicar es **dividir**.' },
  ],
  'C2.5': [
    {
      t: 'La quinua cuesta S/ 9 el kilo. Si compras más, pagas más, **al mismo ritmo**.', haz: 'Compra 6 kilos.', e: { x: 1 }, c: [{ k: 'x', t: 'Kilos', min: 0, max: 6 }],
      v: (s, r) => <Plano x1={6} y1={60} py={10} ex="kg" ey="S/" f={[[(x) => 9 * x, COL.t]]} p={[[s.x, 9 * s.x, `S/ ${9 * r.x}`]]} />, ok: (s) => s.x === 6, sol: { x: 6 }, i: '9 ÷ 1, 27 ÷ 3, 54 ÷ 6: **la división siempre da 9**. Eso es proporcionalidad directa: $y = 9x$.',
    },
    {
      t: '¿Toda recta que sube es proporcional? Un taxi cobra S/ 4 de base más S/ 2 por km.', haz: 'Cambia la base hasta que sí sea proporcional.', e: { b: 4 }, c: [{ k: 'b', t: 'Cobro de base', min: 0, max: 6, ver: (v) => `S/ ${v}` }],
      v: (s) => <Plano x1={6} y1={20} py={5} ex="km" ey="S/" f={[[(x) => 2 * x + s.b, COL.t]]} p={[[2, 4 + s.b], [4, 8 + s.b], [0, s.b, s.b > 0.1 ? 'empieza aquí' : 'pasa por el 0']]} />, ok: (s) => s.b === 0, sol: { b: 0 }, i: 'Solo es proporcional si la recta **pasa por el 0**: con cero kilómetros se paga cero.',
    },
    {
      t: '6 obreros construyen un muro en 10 días. Si hay **más obreros**, demoran **menos**.', haz: 'Termina el muro en 5 días.', e: { x: 6 }, c: [{ k: 'x', t: 'Obreros', op: [[4, '4'], [6, '6'], [10, '10'], [12, '12'], [15, '15']] }],
      v: (s) => <Plano x1={16} y1={16} px={4} py={4} ex="obreros" ey="días" f={[[(x) => (x < 3 ? NaN : 60 / x), COL.t]]} p={[[s.x, 60 / s.x, `${N(60 / s.x, 0)} días`]]}>{(X, Y) => <path d={`M${X(0)} ${Y(60 / s.x)}H${X(s.x)}V${Y(0)}H${X(0)}z`} fill={COL.t} fillOpacity=".25" stroke="none" />}</Plano>, ok: (s) => s.x === 12, sol: { x: 12 }, i: '6 × 10 = 60 y 12 × 5 = 60. **La multiplicación no cambia**: proporcionalidad inversa.',
    },
    {
      t: 'En una proporción, las multiplicaciones **en cruz** son iguales.', haz: 'Si 3 kg cuestan S/ 12, ¿cuánto cuestan 5 kg?', e: { p: 12 }, c: [{ k: 'p', t: 'Precio de 5 kg', min: 12, max: 24, ver: (v) => `S/ ${v}` }],
      v: (_, r) => <Lienzo><path d="M150 85L250 165" stroke={COL.t} strokeWidth="6" /><path d="M150 165L250 85" stroke={COL.r} strokeWidth="6" /><T x={110} y={88} s={36}>3</T><T x={290} y={88} s={36}>5</T><path d="M75 118h70M255 118h70" strokeWidth="4" /><T x={110} y={170} s={36}>12</T><T x={290} y={170} s={36}>{r.p}</T><T x={112} y={36} s={18}>3 × {r.p} = {3 * r.p}</T><T x={292} y={36} s={18}>12 × 5 = 60</T><T x={200} y={222} s={24}>{r.p === 20 ? '60 = 60 ✓' : `${3 * r.p} ≠ 60`}</T></Lienzo>, ok: (s) => s.p === 20, sol: { p: 20 }, i: '3 × 20 = 12 × 5. Los 5 kg cuestan **S/ 20**.',
    },
    {
      t: 'Una impresora imprime 15 hojas en 3 minutos. ¿Cuántas en 8 minutos?', v: () => <Tabla cab={['Minutos', '3', '8']} filas={[['Hojas', '15', <Hueco key="h" v="¿?" />]]} />,
      op: [['20', 'Sumaste 5 a los dos. En una proporción se **multiplica**, no se suma.'], ['40', 'En 1 minuto, 5 hojas. En 8 minutos, 8 × 5 = 40.', true], ['5.6', 'Eso saldría si fuera inversa, pero con más tiempo se imprime **más**.']], i: 'Pregunta primero: si una crece, **¿la otra crece o baja?**',
    },
  ],
  'C2.5b': [
    {
      t: 'El camino más seguro: averigua cuánto vale **uno solo**.', haz: '5 kg cuestan S/ 35. Halla lo que cuestan 8 kg.', e: { p: 0 }, c: [paso(2)],
      v: (_, r) => <Pizarra p={r.p} s={<Lienzo h={64}><Fichas x={24} y={8} n={[5, 1, 8][r.p]} cols={8} d={45} c={() => COL.m} texto={() => (r.p ? '7' : 'kg')} /></Lienzo>} r={['5 kg → S/ 35', '1 kg → 35 ÷ 5 = S/ 7', '8 kg → 8 × 7 = S/ 56']} />, ok: (s) => s.p === 2, sol: { p: 2 }, i: 'Baja hasta **uno** dividiendo y sube hasta lo que te piden multiplicando.',
    },
    {
      t: 'Pero si **más personas demoran menos**, piensa al revés: ¿cuánto demoraría **una sola**?', haz: '4 personas demoran 6 horas. ¿Y 3 personas?', e: { p: 0 }, c: [paso(2)], v: (_, r) => <Pizarra p={r.p} s={<Lienzo h={70}><Fichas x={[120, 185, 145][r.p]} y={14} n={[4, 1, 3][r.p]} cols={4} d={42} redonda c={() => COL.t} /></Lienzo>} r={['4 personas → 6 horas', '1 persona → 4 × 6 = 24 horas', '3 personas → 24 ÷ 3 = 8 horas']} />, ok: (s) => s.p === 2, sol: { p: 2 }, i: 'Una sola haría todo: **multiplica**. Entre tres se reparte: **divide**.',
    },
    { t: '6 cuadernos cuestan S/ 18. ¿Cuánto cuestan 10?', v: () => <Lienzo><Fichas x={30} y={50} n={10} cols={5} d={68} c={(i) => (i < 6 ? COL.t : COL.g)} /></Lienzo>, op: [['S/ 22', 'Sumaste 4 soles por 4 cuadernos, pero cada uno cuesta más de S/ 1.'], ['S/ 30', '18 ÷ 6 = S/ 3 cada uno, y 10 × 3 = 30.', true], ['S/ 180', 'Multiplicaste 18 por 10, pero S/ 18 son **seis** cuadernos.']], i: 'Siempre pasa por **uno**.' },
  ],
}
