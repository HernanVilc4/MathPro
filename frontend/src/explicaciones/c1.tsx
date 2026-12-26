import { Barra, Bolsa, Cien, COL, entre, Fichas, Frac, Hueco, Lienzo, lista, N, Pizarra, SO, T, Tabla, Torta, Vaso } from './dibujos'
import type { Control, Escena } from './tipos'

const paso = (max: number, b = 'Siguiente paso'): Control => ({ b, hace: (s) => ({ p: s.p + 1 }), no: (s) => s.p >= max })
/** División con sus residuos: cada cifra nace de repartir lo que sobró. */
const Division = ({ a, b, p, cifras }: { a: number; b: number; p: number; cifras: [number, number][] }) => (
  <Lienzo>
    <T x={200} y={40} s={24}>{a} ÷ {b} = 0.{cifras.slice(0, Math.round(p)).map((c) => c[0]).join('') || '?'}{p > 0 && cifras[Math.round(p) - 1][1] ? '…' : ''}</T>
    {cifras.slice(Math.round(p)).map((_, i) => <path key={`v${i}`} d={`M${26 + (i + Math.round(p)) * 90} 70h78v66h-78z`} strokeDasharray="7 7" strokeOpacity=".5" />)}
    {cifras.slice(0, Math.round(p)).map(([c, q], i) => (
      <g key={i}><rect x={26 + i * 90} y={70} width="78" height="66" fill={COL.t} /><T x={65 + i * 90} y={116} s={40} c="var(--card)">{c}</T><rect x={26 + i * 90} y={150} width="78" height="62" fill={q === 0 ? '#9ccb6b' : COL.g} /><T x={65 + i * 90} y={174} s={14} w={500} c={q === 0 ? '#10262b' : undefined}>sobra</T><T x={65 + i * 90} y={202} s={24} c={q === 0 ? '#10262b' : undefined}>{q}</T></g>
    ))}
  </Lienzo>
)
const Moneda = ({ x, y, r, t, c }: { x: number; y: number; r: number; t: string; c: string }) => <g><circle cx={x} cy={y} r={r} fill={c} strokeWidth="2.5" /><T x={x} y={y + r * 0.35} s={r * 0.95} c="#10262b">{t}</T></g>

export const C1: Record<string, Escena[]> = {
  'C1.1': [
    {
      t: 'Una fracción nace al **cortar algo en partes iguales** y tomar algunas.', haz: 'Corta en 4 partes y pinta 3.', e: { n: 1, k: 0 },
      c: [{ k: 'n', t: 'Partes', min: 1, max: 8 }, { b: 'Pintar una', hace: (s) => ({ k: Math.min(s.k, s.n) + 1 }), no: (s) => s.k >= s.n }, { b: 'Despintar una', hace: (s) => ({ k: Math.min(s.k, s.n) - 1 }), no: (s) => s.k <= 0 }],
      v: (s, r) => <Lienzo><Torta cx={145} cy={125} r={105} n={r.n} k={s.k} /><Frac x={325} y={125} a={Math.min(r.k, r.n)} b={r.n} s={56} /></Lienzo>,
      ok: (s) => s.n === 4 && s.k === 3, sol: { n: 4, k: 3 }, i: 'El número de **abajo** dice en cuántas partes cortaste. El de **arriba**, cuántas tomaste.',
    },
    {
      t: 'Ahora corta **lo mismo** en 100 cuadritos.', haz: 'Pinta en la cuadrícula tanto como en el círculo.', e: { k: 0 }, c: [{ k: 'k', t: 'Cuadritos pintados', min: 0, max: 100, paso: 5 }],
      v: (s, r) => <Lienzo><Torta cx={95} cy={125} r={72} n={4} k={3} c={COL.m} /><Cien x={195} y={30} l={150} k={s.k} /><T x={95} y={236} s={22}>¾</T><T x={270} y={222} s={28}>{r.k} de 100</T></Lienzo>,
      ok: (s) => s.k === 75, sol: { k: 75 }, i: '¾ son 75 cuadritos de cada 100: el **75 %**. Porcentaje solo quiere decir «de cada 100».',
    },
    {
      t: '¿Y si la fracción es difícil de dibujar? Usa este camino: **divide y multiplica por 100**.', haz: 'Convierte 1/8 paso a paso.', e: { p: 0 }, c: [paso(2)],
      v: (_, r) => <Pizarra p={r.p} r={['$\\frac{1}{8}$ es 1 ÷ 8 = **0.125**', '0.125 × 100 = **12.5**', '$\\frac{1}{8}$ = **12.5 %**']} s={<Lienzo h={64}><Barra y={10} h={44} total={8} tramos={[[1, COL.t]]} />{lista(7).map((i) => <path key={i} d={`M${65 + i * 45} 10v44`} strokeWidth="1.5" />)}</Lienzo>} />,
      ok: (s) => s.p === 2, sol: { p: 2 }, i: 'Divide el de arriba entre el de abajo y multiplica por 100. Sirve para **cualquier** fracción.',
    },
    {
      t: '¿Cuánto es el **35 % de S/ 240**? El 10 % es fácil: S/ 24. La mitad de eso, S/ 12, es el 5 %.', haz: 'Junta pedazos hasta llegar a 35 %.', e: { d: 0, c: 0 },
      c: [{ b: 'Poner 10 %', hace: (s) => ({ d: s.d + 1 }), no: (s) => s.d * 10 + s.c * 5 > 90 }, { b: 'Poner 5 %', hace: (s) => ({ c: s.c + 1 }), no: (s) => s.d * 10 + s.c * 5 > 95 }, { b: 'Borrar', hace: () => ({ d: 0, c: 0 }) }],
      v: (s, r) => <Lienzo><T x={200} y={42} s={20}>Todo: S/ 240 = 100 %</T><Barra y={62} h={70} total={100} s={14} tramos={[...lista(r.d).map((): [number, string, string] => [10, COL.t, '10']), ...lista(r.c).map((): [number, string, string] => [5, COL.m, '5'])]} /><T x={200} y={180} s={30}>{N(s.d * 10 + s.c * 5, 0)} %</T><T x={200} y={222} s={30}>S/ {N(s.d * 24 + s.c * 12, 0)}</T></Lienzo>,
      ok: (s) => s.d * 10 + s.c * 5 === 35, sol: { d: 3, c: 1 }, i: '24 + 24 + 24 + 12 = **S/ 84**. Con 10 % y 5 % puedes calcular mentalmente.',
    },
    {
      t: 'Tienes S/ 100. Gastas el 50 % y después el 50 % **de lo que queda**. ¿Cuánto te queda?', v: () => <Lienzo><Barra y={40} h={50} total={100} tramos={[[50, COL.g, 'gastado'], [50, COL.t, 'queda']]} /><path d="M290 100v34M280 124l10 12 10-12" strokeWidth="3" /><Barra x={200} w={180} y={148} h={50} total={50} tramos={[[25, COL.g, '¿?'], [25, COL.m, '¿?']]} /></Lienzo>,
      op: [['S/ 0', '50 % + 50 % daría 100 % solo si los dos fueran del mismo total. El segundo se calcula sobre S/ 50.'], ['S/ 25', 'El segundo 50 % es la mitad de S/ 50. Pregunta siempre: **¿cuál es el 100 %?**', true], ['S/ 50', 'Eso queda después del primer gasto. Falta quitar la mitad de esos S/ 50.']], i: 'Un porcentaje siempre se toma **de algo**. Antes de calcular, busca cuál es el 100 %.',
    },
  ],
  'C1.1b': [
    {
      t: 'Imagina una tableta de chocolate con **100 cuadritos**. El 1 % es un cuadrito.', haz: 'Toma el 25 % de la tableta.', e: { k: 0 }, c: [{ k: 'k', t: 'Cuadritos', min: 0, max: 100, paso: 5 }],
      v: (s, r) => <Lienzo><Cien x={30} y={22} l={205} k={s.k} /><T x={318} y={120} s={44}>{r.k} %</T><T x={318} y={155} s={17} w={500}>{r.k} cuadritos</T></Lienzo>, ok: (s) => s.k === 25, sol: { k: 25 }, i: 'El porcentaje te dice **cuántos cuadritos** de los 100 tomas.',
    },
    {
      t: 'La misma tableta, ahora en **5 pedazos grandes**. En cada uno caben 100 ÷ 5 = 20 cuadritos.', haz: 'Toma 3 de los 5 pedazos.', e: { k: 0 }, c: [{ k: 'k', t: 'Pedazos', min: 0, max: 5 }],
      v: (s, r) => <Lienzo><Cien x={30} y={22} l={205} k={s.k * 20} /><path d={lista(4).map((i) => `M${71 + i * 41} 22v205`).join('')} strokeWidth="6" /><Frac x={318} y={82} a={r.k} b={5} s={38} /><T x={318} y={195} s={38}>{r.k * 20} %</T></Lienzo>, ok: (s) => s.k === 3, sol: { k: 3 }, i: '3 pedazos de 20 son 60 cuadritos: $\\frac{3}{5}$ es el **60 %**.',
    },
    {
      t: '¿Qué porcentaje es $\\frac{3}{4}$ de la tableta?', v: () => <Lienzo><Cien x={98} y={22} l={205} k={0} /><path d="M200.5 22v205M98 124.5h205" strokeWidth="6" /></Lienzo>,
      op: [['34 %', 'Ahí solo pegaste el 3 y el 4. Reparte los 100 cuadritos entre 4 pedazos.'], ['75 %', '100 ÷ 4 = 25 por pedazo, y 3 pedazos son 75 cuadritos.', true], ['25 %', 'Eso es un solo pedazo. Aquí tomas 3.']], i: 'Dos preguntas bastan: **¿cuántos cuadritos hay en cada parte?** y **¿cuántas partes tomo?**',
    },
  ],
  'C1.2': [
    {
      t: 'Una mochila cuesta **S/ 80** y tiene descuento.', haz: 'Pon un descuento de 25 %.', e: { d: 0 }, c: [{ k: 'd', t: 'Descuento', min: 0, max: 60, paso: 5, ver: (v) => `${v} %` }],
      v: (s) => <Lienzo><T x={200} y={38} s={19}>Precio: S/ 80 = 100 %</T><Barra y={56} h={70} total={100} tramos={[[100 - s.d, COL.t, `pagas ${N(100 - s.d, 0)} %`], [s.d, COL.m, `${N(s.d, 0)} %`]]} /><T x={120} y={182} s={32}>{SO(80 - 0.8 * s.d)}</T><T x={120} y={208} s={15} w={500}>pagas</T><T x={310} y={182} s={26}>{SO(0.8 * s.d)}</T><T x={310} y={208} s={15} w={500}>te descuentan</T></Lienzo>,
      ok: (s) => s.d === 25, sol: { d: 25 }, i: 'Si te quitan 25 %, pagas el **75 %**: 80 × 0.75 = S/ 60. Un solo cálculo.',
    },
    {
      t: 'Un pasaje de **S/ 40** sube de precio.', haz: 'Auméntalo 10 %.', e: { d: 0 }, c: [{ k: 'd', t: 'Aumento', min: 0, max: 50, paso: 5, ver: (v) => `${v} %` }],
      v: (s) => <Lienzo><T x={132} y={40} s={17}>antes: S/ 40 = 100 %</T><Barra y={56} h={34} w={240} total={100} tramos={[[100, COL.g]]} /><Barra y={112} h={60} w={2.4 * (100 + s.d)} total={100 + s.d} tramos={[[100, COL.t, '100 %'], [s.d, COL.m, `${N(s.d, 0)} %`]]} /><T x={200} y={222} s={30}>{N(100 + s.d, 0)} % = {SO(40 + 0.4 * s.d)}</T></Lienzo>,
      ok: (s) => s.d === 10, sol: { d: 10 }, i: 'Ahora cuesta el **110 %**: 40 × 1.10 = S/ 44.',
    },
    {
      t: 'Un precio pasó de **S/ 50** a **S/ 60**. ¿En qué porcentaje subió?', v: () => <Lienzo><Barra y={60} h={50} w={300} total={50} tramos={[[50, COL.g, 'antes: S/ 50']]} /><Barra y={130} h={50} total={60} tramos={[[50, COL.t, 'S/ 50'], [10, COL.m, '+10']]} /></Lienzo>,
      op: [['10 %', 'Subió 10 **soles**. Falta comparar esos 10 con los S/ 50 del inicio.'], ['20 %', '10 ÷ 50 = 0.2, y 0.2 × 100 = 20 %.', true], ['60 %', 'S/ 60 es el precio nuevo, no lo que subió.']], i: 'Divide el cambio entre la cantidad **inicial** y multiplica por 100.',
    },
    {
      t: 'Un precio de S/ 100 baja 20 % y **después** 10 % más. ¿Bajó 30 % en total?', haz: 'Aplica los dos descuentos y mira.', e: { p: 0 }, c: [paso(2, 'Aplicar descuento')],
      v: (s) => { const a = entre(s.p) * 20; const b = entre(s.p - 1) * 8; return <Lienzo><Barra y={34} h={48} total={100} tramos={[[100, COL.g, 'S/ 100']]} /><Barra y={96} h={48} total={100} tramos={[[100 - a, s.p > 0.02 ? COL.t : COL.g, s.p > 0.02 ? 'quedan S/ 80' : ''], [a, COL.m, '−20']]} />{s.p > 1.02 && <Barra y={158} h={48} w={288} total={80} tramos={[[80 - b, COL.t, 'quedan S/ 72'], [b, COL.m, '−8']]} />}<T x={200} y={238} s={20}>{s.p > 1.5 ? 'Bajó S/ 28, no S/ 30' : ' '}</T></Lienzo> },
      ok: (s) => s.p === 2, sol: { p: 2 }, i: 'El segundo descuento es el 10 % **de 80**, no de 100. En total bajó **28 %**.',
    },
    {
      t: 'Pagaste **S/ 90** después de un descuento de 25 %. ¿Cuánto costaba antes?', haz: 'Mueve el precio original hasta que pagues S/ 90.', e: { o: 100 }, c: [{ k: 'o', t: 'Precio original', min: 90, max: 160, paso: 5, ver: (v) => `S/ ${v}` }],
      v: (s, r) => <Lienzo><Barra y={48} h={70} w={2.25 * s.o} total={100} tramos={[[75, COL.t, '75 %: pagas'], [25, COL.m, '25 %']]} /><T x={20} y={36} s={19} a="start">Original: S/ {N(s.o, 0)}</T><T x={200} y={176} s={32}>Pagas {SO(s.o * 0.75)}</T><T x={200} y={214} s={19} c={r.o === 120 ? 'var(--exito)' : undefined}>{r.o === 120 ? '¡Justo S/ 90!' : r.o < 120 ? 'Falta para S/ 90' : 'Te pasaste de S/ 90'}</T></Lienzo>,
      ok: (s) => s.o === 120, sol: { o: 120 }, i: 'S/ 90 es el **75 %** del precio, así que el original es 90 ÷ 0.75 = S/ 120. Sumarle 25 % a 90 no funciona.',
    },
    {
      t: 'Un precio de S/ 100 sube 10 % y luego baja 10 %. ¿Cuánto cuesta al final?', v: () => <Lienzo><Barra y={40} h={46} w={300} total={100} tramos={[[100, COL.g, 'S/ 100']]} /><Barra y={100} h={46} w={330} total={110} tramos={[[110, COL.t, 'S/ 110']]} /><Barra y={160} h={46} w={330} total={110} tramos={[[99, COL.m, '¿?']]} /></Lienzo>,
      op: [['S/ 100, igual que antes', 'Los dos 10 % no son iguales: uno se calcula sobre 100 y el otro sobre 110.'], ['S/ 99', 'Sube a 110. El 10 % de 110 es 11, y 110 − 11 = 99.', true], ['S/ 101', 'Al bajar se quita el 10 % de 110, que es 11: más de lo que subió.']], i: 'En cada cambio, el 100 % es el precio **de ese momento**.',
    },
  ],
  'C1.2b': [
    {
      t: 'El truco: imagina que todo cuesta **100 soles**. Así cada porcentaje son soles.', haz: 'Quita 30 % y después 20 %.', e: { p: 0 }, c: [paso(2, 'Quitar')],
      v: (s) => <Lienzo><Fichas x={24} y={22} n={100} cols={10} d={20} redonda c={(i) => { const q = 100 - i; return q <= entre(s.p) * 30 + entre(s.p - 1) * 14 ? COL.k : COL.m }} /><T x={312} y={92} s={16} w={500}>te quedan</T><T x={312} y={138} s={42}>{N(100 - entre(s.p) * 30 - entre(s.p - 1) * 14, 0)}</T><T x={312} y={176} s={17}>{s.p > 1.5 ? '20 % de 70 = 14' : s.p > 0.5 ? '30 % de 100 = 30' : 'monedas de S/ 1'}</T></Lienzo>,
      ok: (s) => s.p === 2, sol: { p: 2 }, i: 'Quedan 56 de 100: se descontó el **44 %**, no el 50 %.',
    },
    {
      t: 'Con S/ 100 imaginados: aumenta 20 % y luego descuenta 20 %. ¿Cuánto queda?', v: () => <Tabla cab={['Antes', 'Cambio', 'Después']} filas={[['100', '+20 %', '120'], ['120', '−20 %', <Hueco key="h" v="¿?" />]]} />,
      op: [['100', 'El 20 % de 120 es 24, más que los 20 que subió.'], ['96', '20 % de 120 = 24, y 120 − 24 = 96.', true], ['80', 'Ese sería el resultado de descontar sobre 100, pero ya había subido a 120.']], i: 'Haz una tabla: cada fila empieza con el **«después»** de la fila anterior.',
    },
  ],
  'C1.3': [
    {
      t: 'Toda fracción se vuelve decimal **dividiendo**. Reparte 3 entre 8: cada unidad que sobra se cambia por 10 más pequeñas y se vuelve a repartir.', haz: 'Saca cifras hasta que no sobre nada.', e: { p: 0 }, c: [paso(3, 'Siguiente cifra')],
      v: (_, r) => <Division a={3} b={8} p={r.p} cifras={[[3, 6], [7, 4], [5, 0]]} />, ok: (s) => s.p === 3, sol: { p: 3 }, i: 'Sobra 0 y la división termina: 0.375 es un decimal **exacto**.',
    },
    {
      t: 'Ahora 5 ÷ 6. Fíjate en **lo que sobra** cada vez.', haz: 'Saca 4 cifras.', e: { p: 0 }, c: [paso(4, 'Siguiente cifra')],
      v: (_, r) => <Division a={5} b={6} p={r.p} cifras={[[8, 2], [3, 2], [3, 2], [3, 2]]} />, ok: (s) => s.p === 4, sol: { p: 4 }, i: 'Siempre sobra 2, así que el 3 se repite para siempre: $0.8\\overline{3}$. Es **periódico**.',
    },
    {
      t: 'Sin dividir: ¿cuál de estas fracciones da un decimal **exacto**?', v: () => <Tabla cab={['Fracción', 'Factores de abajo']} filas={[['7/20', '2 × 2 × 5'], ['4/15', '3 × 5']]} />,
      op: [['$\\frac{4}{15}$', 'En 15 aparece un 3, así que las cifras se repiten: 0.2666…'], ['$\\frac{7}{20}$', 'En 20 solo hay factores 2 y 5: la división termina en 0.35.', true]], i: 'Con la fracción ya simplificada, mira los factores de abajo: si solo hay 2 y 5, es **exacto**; si aparece otro, es **periódico**.',
    },
    {
      t: '¿Qué es mayor: **0.7** o **0.65**? Míralos en cuadritos.', haz: 'Pinta 0.7 en la primera cuadrícula.', e: { k: 0 }, c: [{ k: 'k', t: 'Pintado', min: 0, max: 100, paso: 5, ver: (v) => N(v / 100) }],
      v: (s, r) => <Lienzo><Cien x={22} y={22} l={165} k={s.k} /><Cien x={213} y={22} l={165} k={65} c={COL.m} /><T x={104} y={226} s={28}>{N(r.k / 100)}</T><T x={295} y={226} s={28}>0.65</T></Lienzo>,
      ok: (s) => s.k === 70, sol: { k: 70 }, i: '0.7 = 0.70, son 70 cuadritos: **gana a 65**. Tener más cifras no hace mayor a un número.',
    },
    {
      t: 'De decimal a fracción: **0.45** son 45 de cada 100.', haz: 'Simplifica paso a paso.', e: { p: 0 }, c: [paso(2)],
      v: (_, r) => <Pizarra p={r.p} s={<Lienzo h={150}><Cien x={130} y={5} l={140} k={45} />{r.p > 0 && <path d={lista(9).map((i) => `M${144 + i * 14} 5v140`).join('') + 'M130 75h140'} strokeWidth="4" />}</Lienzo>} r={['0.45 = $\\frac{45}{100}$', 'Divide arriba y abajo entre 5', '0.45 = $\\frac{9}{20}$']} />, ok: (s) => s.p === 2, sol: { p: 2 }, i: 'Dos cifras decimales van sobre 100; tres, sobre 1000. Después **simplifica**.',
    },
    {
      t: '¿Y si es periódico, como $0.\\overline{36}$? Hay un truco: **haz que las colas iguales se cancelen**.', haz: 'Descubre el truco paso a paso.', e: { p: 0 }, c: [paso(3)],
      v: (_, r) => <Pizarra p={r.p} r={['$x$ = 0.363636…', '$100x$ = 36.363636…', 'Resta: $99x$ = 36', '$x$ = $\\frac{36}{99}$ = $\\frac{4}{11}$']} />, ok: (s) => s.p === 3, sol: { p: 3 }, i: 'Al restar, los decimales infinitos **desaparecen**: $0.\\overline{36}$ = $\\frac{4}{11}$.',
    },
    {
      t: 'Alguien dice: «$\\frac{2}{3}$ es igual a 0.66». ¿Es verdad?', v: () => <Lienzo><T x={200} y={70} s={26}>0.66 + 0.66 + 0.66 = ?</T><Barra y={105} h={56} total={200} tramos={[[66, COL.t, '0.66'], [66, COL.m, '0.66'], [66, COL.t, '0.66']]} /><T x={376} y={196} s={18} a="end">hasta 2 ↑</T></Lienzo>,
      op: [['Sí, son iguales', 'Comprueba: 0.66 × 3 = 1.98. Para ser $\\frac{2}{3}$ tendría que dar 2.'], ['No, 0.66 es solo una aproximación', '0.66 × 3 = 1.98, no 2. El valor exacto es 0.666…', true]], i: 'Para comprobar una afirmación, **multiplica de regreso**.',
    },
  ],
  'C1.3b': [
    {
      t: 'Los decimales son dinero: **0.1** es una moneda de 10 céntimos y **0.01** es un céntimo.', haz: 'Junta S/ 0.65.', e: { d: 1, c: 0 }, c: [{ b: '+ 10 céntimos', hace: (s) => ({ d: s.d + 1 }), no: (s) => s.d > 8 }, { b: '+ 1 céntimo', hace: (s) => ({ c: s.c + 1 }), no: (s) => s.c > 8 }, { b: 'Borrar', hace: () => ({ d: 0, c: 0 }) }],
      v: (_, r) => <Lienzo>{lista(r.d).map((i) => <Moneda key={i} x={40 + i * 40} y={60} r={18} t="10" c={COL.m} />)}{lista(r.c).map((i) => <Moneda key={i} x={40 + i * 40} y={115} r={13} t="1" c="#d6a06c" />)}<T x={200} y={205} s={46}>S/ {((r.d * 10 + r.c) / 100).toFixed(2)}</T></Lienzo>,
      ok: (s) => s.d * 10 + s.c === 65, sol: { d: 6, c: 5 }, i: '0.65 son **6 décimos y 5 centésimos**. Y 0.7 son 7 monedas de 10: 70 céntimos, más que 65.',
    },
    {
      t: 'Reparte **1 sol entre 3** personas.', haz: 'Reparte y mira lo que sobra.', e: { p: 0 }, c: [paso(3, 'Repartir')],
      v: (_, r) => <Pizarra p={r.p} r={['1 sol = 100 céntimos', 'A cada uno: 33 céntimos. **Sobra 1**', 'Corta ese céntimo en 10: a cada uno 3. **Sobra 1**', 'Otra vez sobra 1… 0.3333…']} />, ok: (s) => s.p === 3, sol: { p: 3 }, i: 'Siempre sobra 1, por eso $\\frac{1}{3}$ = $0.\\overline{3}$ **nunca termina**.',
    },
    { t: '¿Cuál es mayor?', v: () => <Lienzo><T x={110} y={140} s={52}>0.8</T><T x={290} y={140} s={52}>0.79</T></Lienzo>, op: [['0.79, porque 79 es más que 8', 'En dinero, 0.8 son 80 céntimos y 0.79 son 79.'], ['0.8', '80 céntimos contra 79 céntimos.', true]], i: 'Para comparar, piensa en **céntimos**.' },
  ],
  'C1.4': [
    {
      t: 'Compras papa a **S/ 2.50 el kilo**. Cada kilo cuesta lo mismo.', haz: 'Compra 3 kilos.', e: { k: 0 }, c: [{ k: 'k', t: 'Kilos', min: 0, max: 5 }],
      v: (_, r) => <Lienzo>{lista(5).map((i) => <g key={i} opacity={i < r.k ? 1 : 0.15}><path d={`M${22 + i * 74} 70q30-14 60 0l6 62q-36 12-72 0z`} fill="#c9925a" /><path d={`M${36 + i * 74} 66q16-22 32 0`} /><T x={52 + i * 74} y={112} s={17} c="#10262b">1 kg</T><T x={52 + i * 74} y={164} s={16}>2.50</T></g>)}<T x={200} y={222} s={28}>{r.k} × 2.50 = {SO(r.k * 2.5)}</T></Lienzo>,
      ok: (s) => s.k === 3, sol: { k: 3 }, i: 'Cantidades iguales que se repiten: **multiplica**.',
    },
    {
      t: 'También llevas tomate a **S/ 4 el kilo** y pagas con un billete de S/ 20.', haz: 'Agrega 2 kilos y mira el vuelto.', e: { k: 0 }, c: [{ k: 'k', t: 'Kilos de tomate', min: 0, max: 3 }],
      v: (s) => <Lienzo><T x={200} y={42} s={19}>Billete de S/ 20</T><Barra y={60} h={76} total={20} tramos={[[7.5, '#c9925a', 'papa 7.50'], [s.k * 4, '#f0736b', s.k > 1.5 ? `tomate ${N(s.k * 4, 0)}` : 'tom.'], [12.5 - s.k * 4, COL.t, 'vuelto']]} /><T x={200} y={188} s={22}>20 − (7.50 + {N(s.k * 4, 0)})</T><T x={200} y={224} s={28}>Vuelto: {SO(12.5 - s.k * 4)}</T></Lienzo>,
      ok: (s) => s.k === 2, sol: { k: 2 }, i: '**Suma** para reunir los gastos y **resta** para hallar el vuelto. Los paréntesis dicen: resta **todo** el gasto.',
    },
    {
      t: 'Tienes **130 paltas** y cajas donde caben **12**.', haz: '¿Cuántas cajas necesitas, como mínimo, para que no quede ninguna afuera?', e: { k: 1 }, c: [{ k: 'k', t: 'Cajas', min: 1, max: 12 }],
      v: (_, r) => <Lienzo>{lista(r.k).map((i) => { const q = entre(130 - i * 12, 0, 12); return <g key={i}><rect x={20 + (i % 6) * 61} y={20 + Math.floor(i / 6) * 78} width="54" height="66" fill={q === 12 ? COL.t : q ? COL.m : COL.g} /><T x={47 + (i % 6) * 61} y={62 + Math.floor(i / 6) * 78} s={24} c={q === 12 ? 'var(--card)' : q ? '#10262b' : undefined}>{q}</T></g> })}<T x={200} y={222} s={24}>Afuera: {Math.max(0, 130 - r.k * 12)} paltas</T></Lienzo>,
      ok: (s) => s.k === 11, sol: { k: 11 }, i: '130 ÷ 12 = 10 y sobran 10. Esas 10 necesitan **otra caja**: son 11. El resultado se interpreta.',
    },
    {
      t: '¿Qué bolsa conviene? No compares el precio de la bolsa, sino el de **1 kilo**.', haz: 'Parte las bolsas en kilos.', e: { p: 0 }, c: [paso(1, 'Partir en kilos')],
      v: (s, r) => <Lienzo><Barra y={52} h={52} w={144} total={2} tramos={[[2, COL.t, r.p ? '' : '2 kg']]} /><Barra y={150} h={52} total={5} tramos={[[5, COL.m, r.p ? '' : '5 kg']]} /><T x={20} y={42} s={18} a="start">2 kg por S/ 8.40</T><T x={20} y={140} s={18} a="start">5 kg por S/ 22.50</T><g opacity={entre(s.p)}><path d="M92 52v52M92 150v52M164 150v52M236 150v52M308 150v52" strokeWidth="4" />{[56, 128].map((x) => <T key={x} x={x} y={84} s={17} c="var(--card)">4.20</T>)}{lista(5).map((i) => <T key={i} x={56 + i * 72} y={182} s={17} c="#10262b">4.50</T>)}</g></Lienzo>,
      ok: (s) => s.p === 1, sol: { p: 1 }, i: 'La bolsa chica cuesta S/ 4.20 el kilo y la grande, S/ 4.50. **Conviene la chica**.',
    },
    {
      t: 'Compras 3 kilos a S/ 4 y pagas con S/ 20. ¿Qué cuenta da el vuelto?', v: () => <Lienzo><Barra y={70} h={76} total={20} tramos={[[4, COL.m, '4'], [4, COL.m, '4'], [4, COL.m, '4'], [8, COL.t, 'vuelto']]} /><T x={200} y={190} s={20}>S/ 20</T></Lienzo>,
      op: [['(20 − 3) × 4', 'Estarías restando kilos a los soles. Primero halla cuánto cuestan los 3 kilos.'], ['20 − 3 × 4', '3 × 4 = 12 es el gasto, y 20 − 12 = S/ 8.', true], ['20 − 3 + 4', 'Tres kilos a S/ 4 es 3 × 4, no una resta y una suma.']], i: 'Antes de operar: **¿qué se repite, qué se junta y qué se quita?**',
    },
  ],
  'C1.4b': [
    {
      t: 'Si hay muchos números, **cuenta la historia**: una caja, flechas que entran y flechas que salen.', haz: 'En una combi, 8 personas pagan S/ 2 y 5 escolares pagan S/ 1. Luego se gastan S/ 10 en combustible.', e: { p: 0 }, c: [paso(3, 'Siguiente movimiento')],
      v: (s, r) => <Lienzo><rect x="140" y="78" width="120" height="96" fill={COL.t} /><T x={200} y={138} s={32} c="var(--card)">S/ {N(entre(s.p) * 16 + entre(s.p - 1) * 5 - entre(s.p - 2) * 10, 0)}</T>{r.p > 0 && <g><path d="M20 60L130 100M112 82l18 18-26 4" strokeWidth="4" /><T x={62} y={44} s={16}>8 × 2 = 16</T></g>}{r.p > 1 && <g><path d="M20 196L130 154M104 150l26 4-18 18" strokeWidth="4" /><T x={62} y={222} s={16}>5 × 1 = 5</T></g>}{r.p > 2 && <g><path d="M270 126h106M356 110l20 16-20 16" strokeWidth="4" stroke={COL.r} /><T x={325} y={98} s={16}>gasta 10</T></g>}</Lienzo>,
      ok: (s) => s.p === 3, sol: { p: 3 }, i: 'Entran 16 y 5, salen 10: 16 + 5 − 10 = **S/ 11**. El dibujo te dice qué sumar y qué restar.',
    },
    { t: 'Tienes S/ 30. Compras 4 cuadernos de S/ 5 y tu tía te da S/ 10. ¿Cuánto tienes?', v: () => <Lienzo><rect x="140" y="78" width="120" height="96" fill={COL.t} /><T x={200} y={138} s={32} c="var(--card)">S/ 30</T><path d="M20 126h106M106 110l20 16-20 16" strokeWidth="4" /><T x={70} y={98}>+10</T><path d="M270 126h106M356 110l20 16-20 16" strokeWidth="4" stroke={COL.r} /><T x={325} y={98}>4 × 5</T></Lienzo>, op: [['S/ 35', 'Son 4 cuadernos: salen 4 × 5 = 20 soles, no 5.'], ['S/ 20', '30 + 10 − 20 = 20.', true], ['S/ 60', 'Los cuadernos son una flecha que **sale**: se resta.']], i: 'Entra: suma. Sale: resta. Se repite: **multiplica primero**.' },
  ],
  'C1.5': [
    {
      t: 'Una **razón** compara dos cantidades. Prepara una limonada.', haz: 'Usa 2 vasos de jugo y 5 de agua.', e: { j: 1, a: 1 }, c: [{ k: 'j', t: 'Jugo', min: 1, max: 5 }, { k: 'a', t: 'Agua', min: 1, max: 6 }],
      v: (s, r) => <Lienzo>{lista(r.j).map((i) => <Vaso key={i} x={20 + i * 44} y={24} c={COL.m} h={58} />)}{lista(r.a).map((i) => <Vaso key={i} x={20 + i * 44} y={106} c={COL.a} h={58} />)}<path d="M300 40l8 120h64l8-120" strokeWidth="3" /><path d="M303 80l5 80h64l5-80z" fill={COL.m} fillOpacity={entre((s.j / (s.j + s.a)) * 1.5, 0.12, 1)} stroke="none" /><T x={340} y={186} s={15} w={500}>mezcla</T><T x={150} y={222} s={32}>{r.j} : {r.a}</T></Lienzo>,
      ok: (s) => s.j === 2 && s.a === 5, sol: { j: 2, a: 5 }, i: 'Por cada 2 de jugo hay 5 de agua: **2 : 5**. El orden importa: 5 : 2 tendría más jugo que agua.',
    },
    {
      t: 'Quieres **más limonada con el mismo sabor**.', haz: 'Usa 4 de jugo. ¿Cuánta agua necesitas?', e: { j: 4, a: 7 }, c: [{ k: 'a', t: 'Agua', min: 1, max: 14 }],
      v: (s, r) => <Lienzo><g><T x={95} y={34}>2 : 5</T><path d="M45 50l10 130h80l10-130z" fill={COL.m} fillOpacity={0.43} /></g><g><T x={300} y={34}>4 : {r.a}</T><path d="M240 50l12 150h96l12-150z" fill={COL.m} fillOpacity={entre((4 / (4 + s.a)) * 1.5, 0.12, 1)} /></g><T x={200} y={236} s={18}>{r.a === 10 ? 'Mismo sabor' : r.a < 10 ? 'Más ácida' : 'Más aguada'}</T></Lienzo>,
      ok: (s) => s.a === 10, sol: { a: 10 }, i: 'Duplicaste el jugo, duplica el agua: 4 : 10. **Multiplica las dos**; sumar lo mismo cambia el sabor.',
    },
    {
      t: '¿Qué **parte de la mezcla** es jugo? Cuidado: compara con **todo**, no con el agua.', haz: 'Elige el total de vasos.', e: { n: 0 }, c: [{ k: 'n', t: 'Vasos en total', op: [[2, '2'], [5, '5'], [7, '7']] }],
      v: (_, r) => <Lienzo>{lista(7).map((i) => <Vaso key={i} x={24 + i * 51} y={56} c={i < 2 ? COL.m : COL.a} h={64} />)}{r.n > 0 && <path d={`M${r.n === 5 ? 122 : 20} 140v14h${r.n === 5 ? 254 : r.n === 2 ? 96 : 356}v-14`} strokeWidth="4" stroke={r.n === 7 ? 'var(--exito)' : COL.r} />}<Frac x={200} y={198} a={2} b={r.n || '?'} s={30} /></Lienzo>,
      ok: (s) => s.n === 7, sol: { n: 7 }, i: '2 + 5 = 7 vasos: el jugo es $\\frac{2}{7}$ de la mezcla. $\\frac{2}{5}$ compara jugo con agua.',
    },
    {
      t: 'En un taller hay **28 estudiantes** y la razón de mujeres a varones es 3 : 4.', haz: 'Cambia el tamaño de cada parte hasta tener 28.', e: { u: 1 }, c: [{ k: 'u', t: 'Estudiantes en cada parte', min: 1, max: 6 }],
      v: (_, r) => <Lienzo>{lista(7).map((i) => <g key={i}><rect x={14 + i * 53} y={40} width="50" height="118" fill={i < 3 ? COL.m : COL.a} fillOpacity=".35" /><Fichas x={20 + i * 53} y={48} n={r.u} cols={2} d={20} redonda c={() => (i < 3 ? COL.m : COL.a)} /></g>)}<T x={92} y={186}>{3 * r.u} mujeres</T><T x={278} y={186}>{4 * r.u} varones</T><T x={200} y={228} s={26}>Total: {7 * r.u}</T></Lienzo>,
      ok: (s) => s.u === 4, sol: { u: 4 }, i: 'Son 3 + 4 = 7 partes y 28 ÷ 7 = 4 en cada una: **12 mujeres y 16 varones**.',
    },
    {
      t: 'Un mapa tiene escala **1 : 50 000**. Dos pueblos están a 6 cm en el mapa. ¿A qué distancia están?', v: () => <Lienzo><rect x="40" y="30" width="320" height="150" fill="#cfe3b4" /><path d="M40 130q90-60 160-10t160-30" stroke={COL.a} strokeWidth="10" /><path d="M90 80L300 110" strokeDasharray="8 8" strokeWidth="3" stroke="#10262b" /><circle cx="90" cy="80" r="9" fill={COL.r} /><circle cx="300" cy="110" r="9" fill={COL.r} /><T x={195} y={78} c="#10262b">6 cm</T><T x={200} y={222}>1 cm = 50 000 cm reales</T></Lienzo>,
      op: [['300 km', 'Son 300 000 **centímetros**. Cámbialos a metros y luego a kilómetros.'], ['3 km', '6 × 50 000 = 300 000 cm = 3 000 m = 3 km.', true], ['300 m', '300 000 cm entre 100 son 3 000 m.']], i: 'Una escala también es una razón: **1 cm del mapa por cada 50 000 cm reales**.',
    },
  ],
  'C1.5b': [
    {
      t: 'Una razón es una **bolsita que se repite**. Cada una trae 2 caramelos de limón y 3 de fresa.', haz: 'Junta 20 caramelos.', e: { n: 1 }, c: [{ k: 'n', t: 'Bolsitas', min: 1, max: 6 }],
      v: (_, r) => <Lienzo>{lista(r.n).map((i) => <g key={i}><rect x={16 + (i % 3) * 126} y={14 + Math.floor(i / 3) * 82} width="116" height="70" fill={COL.g} /><Fichas x={24 + (i % 3) * 126} y={34 + Math.floor(i / 3) * 82} n={5} cols={5} d={21} redonda c={(j) => (j < 2 ? '#d9e84a' : COL.r)} /></g>)}<T x={200} y={212} s={19}>{2 * r.n} de limón y {3 * r.n} de fresa</T><T x={200} y={240} s={21}>Total: {5 * r.n}</T></Lienzo>,
      ok: (s) => s.n === 4, sol: { n: 4 }, i: 'Cada bolsita tiene 5, y 20 ÷ 5 = **4 bolsitas**: 8 de limón y 12 de fresa.',
    },
    { t: 'Hay 18 caramelos **de fresa** en bolsitas de 2 de limón y 3 de fresa. ¿Cuántos son de limón?', v: () => <Lienzo><Bolsa x={125} y={30} colores={['#d9e84a', '#d9e84a', COL.r, COL.r, COL.r]} t="una bolsita" /></Lienzo>, op: [['17', 'No se resta: las bolsitas se **repiten**. ¿Cuántas bolsitas dan 18 de fresa?'], ['12', '18 ÷ 3 = 6 bolsitas, y 6 × 2 = 12.', true], ['27', 'Hay menos de limón que de fresa en cada bolsita.']], i: 'La pregunta clave siempre es: **¿cuántas bolsitas hay?**' },
  ],
}
