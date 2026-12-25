import type { Simulador } from './tipos'

export const CATALOGO = [
  ['fracciones', 'C1.1', 'Fracciones y porcentajes', 'Divide, pinta y compara fracciones.', 'Divide una barra en partes iguales, pinta algunas y compara la porción con otra fracción.'],
  ['descuentos', 'C1.2', 'Tienda de descuentos', 'Aplica descuentos e impuestos y mira cómo cambia el precio.', 'Aplica uno o dos descuentos y el IGV, y mira cómo cambia el precio paso a paso.'],
  ['conversor', 'C1.3', 'Conversor de números', 'Pasa entre fracción, decimal y porcentaje en la recta.', 'Un mismo punto de la recta puede escribirse como fracción, decimal o porcentaje.'],
  ['mercado', 'C1.4', 'Mercado', 'Arma una compra con un presupuesto y calcula el vuelto.', 'Arma una compra en el mercado, estima el total y calcula el vuelto.'],
  ['razones', 'C1.5', 'Mezcla de razones', 'Combina dos ingredientes y descubre razones equivalentes.', 'Prepara refresco de maracuyá en dos jarras y compara su sabor con razones.'],
  ['sistemas', 'C2.1', 'Intersección de rectas', 'Mueve dos rectas y encuentra la solución del sistema.', 'Cada ecuación es una recta. La solución del sistema es el punto que pertenece a las dos.'],
  ['funciones', 'C2.2', 'Máquina de funciones', 'Cambia la regla y observa la tabla y el plano cartesiano.', 'Entra un número, la máquina aplica la regla y sale otro. Cada entrada tiene una sola salida.'],
  ['baldosas', 'C2.3', 'Baldosas algebraicas', 'Reduce expresiones juntando y cancelando piezas.', 'Representa una expresión con fichas y redúcela juntando las iguales y cancelando las opuestas.'],
  ['balanza', 'C2.4', 'Balanza de ecuaciones', 'Resuelve ecuaciones manteniendo el equilibrio.', 'Una ecuación es una balanza en equilibrio: lo que haces en un lado, hazlo también en el otro.'],
  ['proporcionalidad', 'C2.5', 'Proporcionalidad', 'Compara relaciones directas e inversas.', 'Compara dos relaciones: una crece al mismo ritmo y la otra disminuye para conservar un producto.'],
  ['figuras', 'C3.1', 'Constructor de figuras', 'Mueve vértices y mide lados, ángulos, perímetro y área.', 'Mueve los vértices sobre la cuadrícula y mira cómo cambian la figura y sus medidas.'],
  ['volumenes', 'C3.2', 'Volúmenes', 'Llena y gira cuerpos en 3D para entender su volumen.', 'Elige un cuerpo, cambia sus medidas y llénalo capa por capa.'],
  ['triangulos', 'C3.3', 'Triángulos', 'Mueve los vértices y descubre relaciones.', 'Mueve los vértices y descubre qué relaciones se cumplen siempre en un triángulo.'],
  ['secciones', 'C3.4', 'Secciones y cortes', 'Corta cuerpos con un plano y calcula el área del corte.', 'Corta un cuerpo con un plano paralelo a la base y estudia la figura que aparece.'],
  ['vistas', 'C3.5', 'Vistas de cuerpos', 'Construye con cubos y compara las vistas.', 'Construye con cubos y compara lo que se ve de frente, desde arriba y desde la derecha.'],
  ['ruleta', 'C4.1', 'Ruleta', 'Diseña una ruleta y compara teoría y experimento.', 'Diseña una ruleta, gírala muchas veces y compara lo que esperabas con lo que salió.'],
  ['tablas', 'C4.2', 'Tabla de datos', 'Edita una tabla y mira cómo cambian las medidas.', 'Estos son los vasos de emoliente que vendió un puesto cada día. Cambia los datos y mira qué medidas se mueven.'],
  ['monedas', 'C4.3', 'Lanzamiento de monedas', 'Repite el experimento y observa la frecuencia.', 'Lanza monedas, elige un suceso y observa cómo su frecuencia se estabiliza.'],
  ['lineas', 'C4.4', 'Gráfico de líneas', 'Mueve los puntos e interpreta el cambio.', 'Rosa y Luis venden artesanías. Mueve los puntos de sus ventas mensuales (en soles) e interpreta los cambios.'],
  ['dados', 'C4.5', 'Dados y sucesos', 'Compara qué suceso es más probable.', 'Elige dos sucesos, cuenta sus casos favorables y comprueba cuál ocurre más.'],
].map(([id, desempeno, titulo, resumen, descripcion]) => ({ id, desempeno, titulo, resumen, descripcion }))

/** Cada competencia es un paquete aparte: Three.js solo se descarga al abrir un simulador 3D. */
export const CARGADORES: Record<string, () => Promise<{ default: Simulador[] }>> = {
  C1: () => import('./c1'),
  C2: () => import('./c2'),
  C3: () => import('./c3'),
  C4: () => import('./c4'),
}
