import { ChartNoAxesColumn, ChartSpline, Divide, Triangle, type LucideIcon } from 'lucide-react'

import { NIVELES } from '@/lib/formato'
import type { CodigoC, Nivel } from '@/lib/tipos'
import { cn } from '@/lib/utils'

export const COMPETENCIAS: Record<CodigoC, { nombre: string; completo: string; icono: LucideIcon; color: string }> = {
  C1: { nombre: 'Cantidad', completo: 'Resuelve problemas de cantidad', icono: Divide, color: 'var(--c1)' },
  C2: { nombre: 'Regularidad y cambio', completo: 'Resuelve problemas de regularidad, equivalencia y cambio', icono: ChartSpline, color: 'var(--c2)' },
  C3: { nombre: 'Forma y localización', completo: 'Resuelve problemas de forma, movimiento y localización', icono: Triangle, color: 'var(--c3)' },
  C4: { nombre: 'Datos e incertidumbre', completo: 'Resuelve problemas de gestión de datos e incertidumbre', icono: ChartNoAxesColumn, color: 'var(--c4)' },
}
/** Los 20 temas en palabras de estudiante. El nombre repite `nombre_corto` de la base (lo comprueba una prueba del backend);
 * la idea reemplaza, solo para el estudiante, la descripción oficial del currículo. */
export const TEMAS: Record<string, { nombre: string; idea: string }> = {
  'C1.1': { nombre: 'Fracciones y porcentajes', idea: 'Pasar de una fracción a un porcentaje y al revés: ¾ es lo mismo que 75\u00a0%.' },
  'C1.2': { nombre: 'Relaciones porcentuales', idea: 'Calcular descuentos, aumentos y porcentajes de otra cantidad, como en una tienda.' },
  'C1.3': { nombre: 'Racionales y decimales', idea: 'Escribir fracciones como decimales y comprobar si lo que dice un decimal es verdad.' },
  'C1.4': { nombre: 'Operaciones básicas', idea: 'Resolver problemas del día a día eligiendo si sumar, restar, multiplicar o dividir.' },
  'C1.5': { nombre: 'La fracción como razón', idea: 'Comparar dos cantidades con una razón: «por cada 2 de esto, hay 3 de aquello».' },
  'C2.1': { nombre: 'Ecuaciones con dos incógnitas', idea: 'Encontrar dos valores desconocidos que cumplen dos ecuaciones a la vez.' },
  'C2.2': { nombre: 'Formación de funciones', idea: 'Descubrir la regla que une dos cantidades, como los kilos que compras y lo que pagas.' },
  'C2.3': { nombre: 'Métodos gráficos para reducir', idea: 'Simplificar expresiones con letras usando baldosas y dibujos de áreas.' },
  'C2.4': { nombre: 'Soluciones de ecuaciones lineales', idea: 'Hallar el valor de x manteniendo el equilibrio, como en una balanza.' },
  'C2.5': { nombre: 'Álgebra y proporciones', idea: 'Reconocer cuándo dos cantidades crecen juntas o cuándo una baja si la otra sube.' },
  'C3.1': { nombre: 'Formas geométricas', idea: 'Reconocer figuras por sus lados y ángulos a partir de una descripción o un dibujo.' },
  'C3.2': { nombre: 'Volúmenes', idea: 'Calcular cuánto cabe en una caja, un cilindro o un cono.' },
  'C3.3': { nombre: 'Relaciones en el triángulo', idea: 'Usar triángulos para hallar alturas, distancias y ángulos de objetos reales.' },
  'C3.4': { nombre: 'Área de formas seccionales', idea: 'Calcular el área de figuras compuestas cortando, sumando y restando partes.' },
  'C3.5': { nombre: 'Vistas y cuerpos 3D', idea: 'Ver un objeto de frente, de costado y desde arriba, y armarlo a partir de sus vistas.' },
  'C4.1': { nombre: 'Probabilidad en números', idea: 'Expresar qué tan probable es algo con una fracción, un decimal o un porcentaje.' },
  'C4.2': { nombre: 'Datos en tablas', idea: 'Sacar totales, porcentajes y promedios de los datos de una tabla.' },
  'C4.3': { nombre: 'Significado de la probabilidad', idea: 'Entender qué significa una probabilidad: de 0 (imposible) a 1 (seguro).' },
  'C4.4': { nombre: 'Gráficos de líneas', idea: 'Leer gráficos de líneas: cuándo sube, cuándo baja y hacia dónde va.' },
  'C4.5': { nombre: 'Comparar probabilidades', idea: 'Decidir qué es más probable comparando casos favorables y fracciones.' },
}
export const CODIGOS = Object.keys(COMPETENCIAS) as CodigoC[]
export const competenciaDe = (codigo: string) => codigo.slice(0, 2) as CodigoC

/** El color nunca va solo: naranja y verde se confunden con daltonismo, por eso siempre hay icono o código. */
export function IconoCompetencia({ codigo, className }: { codigo: CodigoC; className?: string }) {
  const { icono: Icono, color } = COMPETENCIAS[codigo]
  return (
    <span className={cn('grid size-10 shrink-0 place-items-center rounded-lg text-card', className)} style={{ background: color }} aria-hidden>
      <Icono className="size-1/2" strokeWidth={2.4} />
    </span>
  )
}

export function CodigoDesempeno({ codigo, className }: { codigo: string; className?: string }) {
  const { icono: Icono, color } = COMPETENCIAS[competenciaDe(codigo)]
  return (
    <span
      className={cn('inline-flex shrink-0 items-center gap-1 font-heading text-sm font-bold tabular-nums', className)}
      style={{ color }}
    >
      <Icono className="size-3.5" strokeWidth={2.6} aria-hidden />
      {codigo}
    </span>
  )
}

const ESTILO_NIVEL: Record<Nivel, string> = {
  inicial: 'border-input bg-card text-foreground',
  en_proceso: 'bg-aviso-suave text-aviso',
  logrado: 'bg-exito-suave text-exito',
  destacado: 'border-white/60 bg-petroleo text-white',
}
const ORDEN: Nivel[] = ['inicial', 'en_proceso', 'logrado', 'destacado']

const SIGNIFICA: Record<Nivel, string> = { inicial: 'recién empiezas', en_proceso: 'vas en camino', logrado: 'ya lo dominas', destacado: 'lo dominas muy bien' }

/** Qué quiere decir cada nivel, para quien no conoce la escala del colegio. */
export function LeyendaNiveles() {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground" aria-label="Qué significa cada nivel">
      {ORDEN.map((n) => <li key={n} className="flex items-center gap-2"><Nivel nivel={n} />{SIGNIFICA[n]}</li>)}
    </ul>
  )
}

/** Nivel con hilos: se llenan de abajo hacia arriba, así se distingue también sin color. */
export function Nivel({ nivel, className }: { nivel: Nivel | null | undefined; className?: string }) {
  if (!nivel) return <span className={cn('text-sm text-muted-foreground', className)}>Sin datos</span>
  const n = ORDEN.indexOf(nivel)
  return (
    <span className={cn('inline-flex items-center gap-1.5 border border-current px-2 py-0.5 text-xs font-semibold whitespace-nowrap', ESTILO_NIVEL[nivel], className)}>
      <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
        {ORDEN.map((_, i) => <rect key={i} x="1" y={12.5 - i * 4} width="14" height={i <= n ? 2.5 : 0.8} fill="currentColor" />)}
      </svg>
      {NIVELES[nivel]}
    </span>
  )
}
