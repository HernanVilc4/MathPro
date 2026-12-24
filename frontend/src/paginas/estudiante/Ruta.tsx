import { ArrowRight, Check, Flag, MapPin, Pin } from 'lucide-react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { Barra, Encabezado, Panel } from '@/comun/bloques'
import { CodigoDesempeno, COMPETENCIAS, Nivel } from '@/comun/competencias'
import { Datos } from '@/comun/estados'
import { useDatos } from '@/lib/datos'
import { plural, porc } from '@/lib/formato'
import type { Repaso } from '@/lib/tipos'
import { cn } from '@/lib/utils'
import { EmpezarPractica } from './acciones'
import type { PasoRuta } from './datos'

/** Sendero de 20 estaciones hasta la cumbre. La lista de abajo tiene la misma información en texto. */
function Sendero({ pasos, actual }: { pasos: PasoRuta[]; actual?: PasoRuta }) {
  const n = Math.max(1, pasos.length - 1)
  const punto = (i: number) => [30 + (i / n) * 720, 196 - (i / n) * 150 - Math.sin(i * 1.15) * 14] as const
  return (
    <svg viewBox="0 0 800 230" className="w-full min-w-xl" aria-hidden>
      <path d="M0 230V205Q140 150 250 165T470 110 620 70L752 30l48 34v166z" fill="var(--accent)" />
      <path d="M0 230V215Q220 190 400 190T800 150v80z" fill="var(--secondary)" />
      <polyline points={pasos.map((_, i) => punto(i).join(',')).join(' ')} fill="none" stroke="var(--input)" strokeWidth="3" strokeDasharray="2 8" strokeLinecap="round" />
      {pasos.map((p, i) => {
        const [x, y] = punto(i)
        const hecho = p.estado === 'completado'
        const aqui = p === actual
        return (
          <g key={p.desempeno.codigo} transform={`translate(${x} ${y})`}>
            <circle r={aqui ? 15 : 11} fill={hecho ? 'var(--exito)' : aqui ? 'var(--primary)' : 'var(--card)'} stroke={COMPETENCIAS[p.desempeno.competencia].color} strokeWidth="3" />
            {hecho && <path d="M-4.5 0l3 3.5 6-7" fill="none" stroke="var(--card)" strokeWidth="2.6" strokeLinecap="round" />}
            {aqui && <path d="M0 -34l-8 -14a9 9 0 1 1 16 0z" fill="var(--primary)" />}
            <text y={i % 2 ? 27 : 29} textAnchor="middle" fontSize="11" fill="currentColor">{p.desempeno.codigo}</text>
          </g>
        )
      })}
      <path d="M770 46V12l22 8-22 8" fill="var(--serie-actual)" stroke="currentColor" strokeWidth="2" />
    </svg>
  )
}

function Paso({ p, destacado }: { p: PasoRuta; destacado?: boolean }) {
  const hecho = p.estado === 'completado'
  return (
    <li className={cn('grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-[auto_1fr_auto] sm:items-center', destacado && 'border-2 border-primary')}>
      <span className={cn('hidden size-9 place-items-center rounded-full border font-heading sm:grid', hecho && 'border-transparent bg-exito text-card')}>
        {hecho ? <Check className="size-5" aria-label="Completado" /> : p.orden}
      </span>
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-2">
          <CodigoDesempeno codigo={p.desempeno.codigo} />
          <span className="font-medium">{p.desempeno.nombre}</span>
          <Nivel nivel={p.nivel} />
          {p.fijado && <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Pin className="size-3.5" aria-hidden /> Priorizado por tu docente</span>}
        </p>
        <p className="mt-1.5 text-sm text-muted-foreground">{p.mensaje ?? p.motivo}</p>
        {!p.evidencia_suficiente && !hecho && <p className="mt-1 text-sm text-muted-foreground">Aún es pronto: practica para confirmar tu nivel.</p>}
        <div className="mt-3 flex items-center gap-3">
          <Barra valor={p.dominio ?? 0} color={COMPETENCIAS[p.desempeno.competencia].color} etiqueta={`Avance en ${p.desempeno.nombre}`} className="max-w-72 flex-1" />
          <span className="text-sm tabular-nums">{porc(p.dominio)}</span>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 sm:justify-end">
        {p.leccion && <Button asChild size="sm" variant={destacado ? 'default' : 'outline'}><Link to={`/lecciones/${p.leccion}`}>Lección{destacado && <ArrowRight />}</Link></Button>}
        <EmpezarPractica size="sm" variant="outline" cuerpo={{ desempeno: p.desempeno.codigo, tipo: p.accion === 'reto' ? 'reto' : 'independiente' }}>{p.accion === 'reto' ? 'Reto' : 'Practicar'}</EmpezarPractica>
      </div>
    </li>
  )
}

export default function Ruta() {
  const consulta = useDatos<{ pasos: PasoRuta[]; repasos: Repaso[] }>('/mi/ruta')
  return (
    <>
      <Encabezado titulo="Mi ruta de aprendizaje">Se ordena según tu diagnóstico y se ajusta con cada práctica. Puedes ver por qué te toca cada tema.</Encabezado>
      <Datos consulta={consulta}>
        {({ pasos, repasos }) => {
          const actual = pasos.find((p) => p.estado !== 'completado')
          const proximos = pasos.filter((p) => p.estado !== 'completado' && p !== actual)
          const hechos = pasos.filter((p) => p.estado === 'completado')
          return (
            <div className="grid gap-8">
              <Panel className="p-3"><div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Mapa de mi ruta"><Sendero pasos={pasos} actual={actual} /></div></Panel>
              {actual
                ? (
                  <section aria-labelledby="estas-aqui">
                    <h2 id="estas-aqui" className="mb-3 flex items-center gap-2 text-lg font-medium"><MapPin className="size-5 text-primary" aria-hidden /> Estás aquí</h2>
                    <ol><Paso p={actual} destacado /></ol>
                  </section>
                )
                : (
                  <div className="flex flex-wrap items-center gap-4 rounded-xl bg-exito-suave p-5 text-exito">
                    <Flag className="size-8" aria-hidden />
                    <p className="min-w-56 flex-1 font-medium">¡Llegaste a la cumbre! Lograste los 20 temas. Los repasos evitan que se olviden.</p>
                  </div>
                )}
              {repasos.length > 0 && (
                <section aria-labelledby="repasos">
                  <h2 id="repasos" className="mb-3 text-lg font-medium">Repasos de hoy</h2>
                  <ul className="flex flex-wrap gap-3">
                    {repasos.map((r) => (
                      <li key={r.desempeno.codigo} className="flex items-center gap-3 rounded-xl border bg-card p-3">
                        <CodigoDesempeno codigo={r.desempeno.codigo} /><span className="text-sm"><span className="block font-medium">{r.desempeno.nombre}</span>{plural(r.cantidad, 'ejercicio')}</span>
                        <EmpezarPractica size="sm" variant="outline" cuerpo={{ desempeno: r.desempeno.codigo, tipo: 'repaso' }}>Repasar</EmpezarPractica>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {proximos.length > 0 && <section aria-labelledby="proximos"><h2 id="proximos" className="mb-3 text-lg font-medium">Lo que sigue</h2><ol className="grid gap-3">{proximos.map((p) => <Paso key={p.orden} p={p} />)}</ol></section>}
              {hechos.length > 0 && <section aria-labelledby="hechos"><h2 id="hechos" className="mb-3 text-lg font-medium">Completados ({hechos.length})</h2><ol className="grid gap-3">{hechos.map((p) => <Paso key={p.orden} p={p} />)}</ol></section>}
            </div>
          )
        }}
      </Datos>
    </>
  )
}
