import type { Simulador } from './tipos'

export const CATALOGO = [
  ['fracciones', 'C1.1', 'Fracciones y porcentajes', 'Divide, pinta y compara fracciones.'],
  ['descuentos', 'C1.2', 'Tienda de descuentos', 'Aplica descuentos e impuestos y mira cómo cambia el precio.'],
  ['conversor', 'C1.3', 'Conversor de números', 'Pasa entre fracción, decimal y porcentaje en la recta.'],
  ['mercado', 'C1.4', 'Mercado', 'Arma una compra con un presupuesto y calcula el vuelto.'],
  ['razones', 'C1.5', 'Mezcla de razones', 'Combina dos ingredientes y descubre razones equivalentes.'],
  ['sistemas', 'C2.1', 'Intersección de rectas', 'Mueve dos rectas y encuentra la solución del sistema.'],
  ['funciones', 'C2.2', 'Máquina de funciones', 'Cambia la regla y observa la tabla y el plano cartesiano.'],
  ['baldosas', 'C2.3', 'Baldosas algebraicas', 'Reduce expresiones juntando y cancelando piezas.'],
  ['balanza', 'C2.4', 'Balanza de ecuaciones', 'Resuelve ecuaciones manteniendo el equilibrio.'],
  ['proporcionalidad', 'C2.5', 'Proporcionalidad', 'Compara relaciones directas e inversas.'],
  ['figuras', 'C3.1', 'Constructor de figuras', 'Mueve vértices y mide lados, ángulos, perímetro y área.'],
  ['volumenes', 'C3.2', 'Volúmenes', 'Llena y gira cuerpos en 3D para entender su volumen.'],
  ['triangulos', 'C3.3', 'Triángulos', 'Arrastra los vértices y descubre relaciones.'],
  ['secciones', 'C3.4', 'Secciones y cortes', 'Corta cuerpos con un plano y calcula el área del corte.'],
  ['vistas', 'C3.5', 'Vistas de cuerpos', 'Construye con cubos y compara las vistas.'],
  ['ruleta', 'C4.1', 'Ruleta', 'Diseña una ruleta y compara teoría y experimento.'],
  ['tablas', 'C4.2', 'Tabla de datos', 'Edita una tabla y mira cómo cambian las medidas.'],
  ['monedas', 'C4.3', 'Lanzamiento de monedas', 'Repite el experimento y observa la frecuencia.'],
  ['lineas', 'C4.4', 'Gráfico de líneas', 'Mueve los puntos e interpreta el cambio.'],
  ['dados', 'C4.5', 'Dados y sucesos', 'Compara qué suceso es más probable.'],
].map(([id, desempeno, titulo, resumen]) => ({ id, desempeno, titulo, resumen }))

/** Cada competencia es un paquete aparte: Three.js solo se descarga al abrir un simulador 3D. */
export const CARGADORES: Record<string, () => Promise<{ default: Simulador[] }>> = {
  C1: () => import('./c1'),
  C2: () => import('./c2'),
  C3: () => import('./c3'),
  C4: () => import('./c4'),
}
