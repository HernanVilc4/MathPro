import { ArrowRight, Check, CircleHelp, Lightbulb, ListOrdered, PartyPopper, RotateCcw, Sparkles } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useId, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Enunciado, Respuesta, respondida, type Valor } from '@/comun/Respuesta'
import { RevisarFoto } from '@/comun/RevisarFoto'
import { Solucion } from '@/comun/Solucion'
import { Texto } from '@/comun/Texto'
import { Tutor } from '@/comun/Tutor'
import { Anillo, Encabezado, Panel } from '@/comun/bloques'
import { celebrar } from '@/comun/celebrar'
import { CodigoDesempeno, Nivel } from '@/comun/competencias'
import { Datos, Girando } from '@/comun/estados'
import { api } from '@/lib/api'
import { cliente, refrescar, useAccion, useDatos } from '@/lib/datos'
import { DIFICULTADES, plural, porc, PRACTICAS } from '@/lib/formato'
import type { CierrePractica, Ejercicio, Practica as DatosPractica, RespuestaEjercicio, RespuestaPaso } from '@/lib/tipos'
import { cn } from '@/lib/utils'
import { EmpezarPractica } from './acciones'

const ESTADOS: Record<Ejercicio['estado'], { texto: string; clase: string }> = {
  pendiente: { texto: 'Pendiente', clase: 'bg-card' },
  primer_intento: { texto: 'Correcto al primer intento', clase: 'border-transparent bg-exito text-card' },
  con_ayuda: { texto: 'Correcto con ayuda', clase: 'border-exito bg-exito-suave text-exito' },
  no_resuelto: { texto: 'Lo retomarás después', clase: 'border-aviso bg-aviso-suave text-aviso' },
}

/** Práctica guiada: el estudiante calcula cada valor intermedio y el servidor lo comprueba antes de mostrar el siguiente paso. */
function Pasos({ ejercicio: e, alCambiar }: { ejercicio: Ejercicio; alCambiar: (nuevo: Ejercicio) => void }) {
  const [valor, setValor] = useState('')
  const [aviso, setAviso] = useState<RespuestaPaso | null>(null)
  const id = useId()
  const comprobar = useAccion(() => api.post<RespuestaPaso>(`/mi/ejercicios/${e.id}/paso`, { valor }), {
    alTerminar: (r) => { setAviso(r); setValor(''); alCambiar(r.ejercicio) },
  })
  return (
    <section aria-labelledby={`${id}-titulo`} className="grid gap-3 rounded-lg border p-4">
      <div>
        <h2 id={`${id}-titulo`} className="flex items-center gap-2 font-heading font-medium"><ListOrdered className="size-5 text-primary" aria-hidden /> Resuélvelo paso a paso</h2>
        <p className="mt-1 text-sm text-muted-foreground">Calcula cada valor. Si te equivocas dos veces, te lo mostramos y sigues. Puedes responder cuando quieras.</p>
      </div>
      <ol className="grid gap-2.5">
        {e.pasos?.map((p, i) => (
          <li key={i} className="flex gap-3">
            <span className={cn('grid size-6 shrink-0 place-items-center bg-muted font-heading text-xs font-medium', 'acerto' in p && p.acerto && 'bg-exito text-card', 'acerto' in p && p.acerto === false && 'bg-aviso-suave text-aviso')}>
              {'acerto' in p && p.acerto ? <Check className="size-3.5" aria-label={`Paso ${i + 1}, correcto`} /> : i + 1}
              {'acerto' in p && p.acerto === false && <span className="sr-only">, te lo mostramos</span>}
            </span>
            {'antes' in p
              ? (
                <form onSubmit={(ev) => { ev.preventDefault(); if (valor.trim()) comprobar.mutate() }} className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                  <Texto linea>{p.antes}</Texto>
                  <span className="flex items-center gap-2">
                    <Input
                      className="w-28 tabular-nums" inputMode="text" autoComplete="off" maxLength={40} aria-label={`Valor del paso ${i + 1}`}
                      value={valor} onChange={(ev) => setValor(ev.target.value)} disabled={comprobar.isPending} autoFocus={aviso !== null}
                    />
                    {p.despues && <Texto linea>{p.despues}</Texto>}
                  </span>
                  <Button type="submit" variant="outline" disabled={!valor.trim() || comprobar.isPending}>{comprobar.isPending ? <Girando /> : <Check />} Comprobar paso</Button>
                </form>
              )
              : <Texto className="min-w-0 flex-1">{p.texto}</Texto>}
          </li>
        ))}
      </ol>
      {aviso && <p role="status" className={cn('rounded-lg p-3 text-sm font-medium', aviso.correcta ? 'bg-exito-suave text-exito' : 'bg-aviso-suave text-aviso')}>{aviso.mensaje}</p>}
    </section>
  )
}

function Resolver({ ejercicio: e, practica, alResponder, alSeguir, ultimo }: {
  ejercicio: Ejercicio
  practica: DatosPractica
  alResponder: (r: RespuestaEjercicio) => void
  alSeguir: () => void
  ultimo: boolean
}) {
  const [valor, setValor] = useState<Valor>({ alternativa: null, valor: '' })
  const [resultado, setResultado] = useState<RespuestaEjercicio | null>(null)
  const aviso = useRef<HTMLDivElement>(null)
  const cerrado = e.estado !== 'pendiente'
  const cerrar = (nuevo: Ejercicio) => cliente.setQueryData<DatosPractica>([`/mi/practicas/${practica.id}`], (p) => p && { ...p, ejercicios: p.ejercicios.map((x) => (x.id === nuevo.id ? nuevo : x)) })
  const responder = useAccion(() => api.post<RespuestaEjercicio>(`/mi/ejercicios/${e.id}/responder`, valor), {
    alTerminar: (r) => {
      setResultado(r)
      cerrar(r.ejercicio)
      celebrar({ xp: r.xp })
      alResponder(r)
    },
  })
  const pista = useAccion(() => api.post<Ejercicio>(`/mi/ejercicios/${e.id}/pista`), { alTerminar: cerrar })
  useEffect(() => { if (resultado) aviso.current?.focus() }, [resultado])
  const quedan = e.pistas_totales - e.pistas.length
  const ultimaRespuesta = e.intentos.at(-1)
  const mostrado = cerrado && !resultado && ultimaRespuesta ? { alternativa: ultimaRespuesta.alternativa, valor: ultimaRespuesta.valor } : valor
  return (
    <div className="grid gap-6">
      <p className="text-sm text-muted-foreground">{e.tipo_texto} · {DIFICULTADES[e.dificultad]}</p>
      <Enunciado pregunta={e} />
      {e.pasos && !cerrado && <Pasos ejercicio={e} alCambiar={cerrar} />}
      <form onSubmit={(ev) => { ev.preventDefault(); if (respondida(valor)) responder.mutate() }} className="grid gap-5">
        <Respuesta
          pregunta={e} valor={mostrado} bloqueada={cerrado || responder.isPending} correcta={resultado && resultado.ejercicio.intentos.length === e.intentos.length ? resultado.correcta : cerrado ? ultimaRespuesta?.es_correcta : undefined}
          descartadas={e.intentos.filter((i) => !i.es_correcta).map((i) => i.alternativa)}
          alCambiar={(v) => { setValor(v); setResultado(null) }}
        />
        {e.pistas.length > 0 && !cerrado && (
          <div className="grid gap-2 rounded-lg bg-aviso-suave p-4" aria-live="polite">
            {e.pistas.map((p, i) => <div key={i} className="flex gap-2.5 text-sm"><Lightbulb className="mt-0.5 size-4 shrink-0 text-aviso" aria-hidden /><Texto>{p}</Texto></div>)}
          </div>
        )}
        {resultado && (
          <div ref={aviso} tabIndex={-1} role="status" className={cn('rounded-lg p-4 ', resultado.correcta ? 'bg-exito-suave text-exito' : 'bg-aviso-suave text-aviso')}>
            <p className="flex items-center gap-2 font-medium">{resultado.correcta ? <PartyPopper className="size-5" aria-hidden /> : <CircleHelp className="size-5" aria-hidden />}{resultado.mensaje}</p>
            {resultado.posible_error && <p className="mt-1 text-sm">Podría ser un {resultado.posible_error.toLowerCase()}. Revisa esa parte.</p>}
          </div>
        )}
        {!cerrado && (
          <div className="flex flex-wrap gap-3">
            <Button type="submit" size="lg" disabled={!respondida(valor) || responder.isPending || Boolean(resultado)}>{responder.isPending ? <Girando /> : <Check />} Comprobar</Button>
            {quedan > 0 && <Button type="button" variant="outline" size="lg" disabled={pista.isPending} onClick={() => pista.mutate()}><Lightbulb /> Pedir pista ({quedan})</Button>}
            {practica.tipo !== 'corta' && <Tutor desempeno={practica.desempeno} ejercicio={e.id} />}
          </div>
        )}
      </form>
      {(cerrado || practica.tipo !== 'corta') && <RevisarFoto ejercicio={e.id} />}
      {cerrado && e.solucion && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="grid gap-4">
          <Solucion solucion={e.solucion} />
          <Button size="lg" className="justify-self-start" onClick={alSeguir}>{ultimo ? 'Ver mi resultado' : 'Siguiente ejercicio'} <ArrowRight /></Button>
        </motion.div>
      )}
    </div>
  )
}

function Cierre({ c, practica }: { c: CierrePractica; practica: DatosPractica }) {
  const codigo = practica.desempeno.codigo
  const accion = c.decision?.accion
  return (
    <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}>
      <Panel className="grid gap-6 p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-6">
          <Anillo valor={c.porcentaje} color={c.porcentaje >= 70 ? 'var(--exito)' : 'var(--aviso)'} etiqueta="Aciertos al primer intento" className="size-32" />
          <div className="min-w-56 flex-1">
            <h2 className="text-2xl font-semibold">{c.porcentaje >= 80 ? '¡Muy buen trabajo!' : c.porcentaje >= 50 ? '¡Vas avanzando!' : 'Cada intento enseña algo'}</h2>
            <p className="mt-1 text-muted-foreground">{c.aciertos} de {c.total} al primer intento{c.con_ayuda > 0 && ` y ${c.con_ayuda} más con ayuda`}.</p>
            <p className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              Tu avance en {practica.desempeno.nombre}: {c.dominio_anterior !== null && <><span className="tabular-nums">{porc(c.dominio_anterior)}</span><ArrowRight className="size-4" aria-label="pasó a" /></>}
              <span className="font-heading font-medium tabular-nums">{porc(c.dominio)}</span> <Nivel nivel={c.nivel} />
            </p>
            {!c.evidencia_suficiente && <p className="mt-1 text-sm text-muted-foreground">Aún es pronto: con más ejercicios tu nivel será más seguro.</p>}
          </div>
        </div>
        {c.decision && (
          <div className="rounded-lg bg-secondary p-4 text-secondary-foreground">
            <p className="flex items-start gap-2 font-medium"><Sparkles className="mt-0.5 size-5 shrink-0" aria-hidden />{c.decision.mensaje}</p>
            <p className="mt-1.5 text-sm opacity-85">Por qué: {c.decision.motivo}</p>
          </div>
        )}
        <div className="flex flex-wrap gap-3">
          {accion === 'alternativa' && <Button asChild><Link to={`/lecciones?desempeno=${codigo}`}>Ver la otra lección</Link></Button>}
          {accion === 'reto' && <EmpezarPractica cuerpo={{ desempeno: codigo, tipo: 'reto' }}>Aceptar el reto</EmpezarPractica>}
          {(accion === 'refuerzo' || accion === 'alternativa') && <EmpezarPractica variant={accion === 'refuerzo' ? 'default' : 'outline'} cuerpo={{ desempeno: codigo, tipo: 'guiada' }}>Práctica guiada</EmpezarPractica>}
          <Button asChild variant={accion === 'avanzar' || !accion ? 'default' : 'outline'}><Link to="/ruta">Ir a mi ruta</Link></Button>
          <EmpezarPractica variant="outline" cuerpo={{ desempeno: codigo }}><RotateCcw /> Otra práctica de este tema</EmpezarPractica>
        </div>
      </Panel>
    </motion.div>
  )
}

function Vista({ p }: { p: DatosPractica }) {
  const total = p.ejercicios.length
  const [actual, setActual] = useState(() => Math.max(0, p.ejercicios.findIndex((e) => e.estado === 'pendiente')))
  const [cierre, setCierre] = useState<CierrePractica | null>(null)
  const [verCierre, setVerCierre] = useState(false)
  const e = p.ejercicios[actual]
  const pendiente = p.ejercicios.findIndex((x, i) => x.estado === 'pendiente' && i !== actual)
  const seguir = () => {
    if (cierre) setVerCierre(true)
    else if (pendiente >= 0) setActual(p.ejercicios.findIndex((x, i) => x.estado === 'pendiente' && i > actual) > 0 ? p.ejercicios.findIndex((x, i) => x.estado === 'pendiente' && i > actual) : pendiente)
    else setActual(Math.min(total - 1, actual + 1))
    document.getElementById('contenido')?.scrollIntoView()
  }
  return (
    <div className="mx-auto max-w-3xl">
      <Encabezado titulo={p.tipo_texto}>
        <p className="flex flex-wrap items-center gap-2"><CodigoDesempeno codigo={p.desempeno.codigo} />{p.desempeno.nombre}</p>
        {PRACTICAS[p.tipo] && <p className="mt-1 text-sm">{PRACTICAS[p.tipo]}</p>}
      </Encabezado>
      {verCierre && cierre
        ? <Cierre c={cierre} practica={p} />
        : (
          <>
            {p.terminada && !cierre && <p className="mb-4 rounded-lg bg-muted p-3 text-sm">Práctica terminada con {porc(p.porcentaje)} al primer intento. Puedes revisar cada solución.</p>}
            <ol className="mb-4 flex flex-wrap gap-1.5" aria-label={plural(total, 'ejercicio')}>
              {p.ejercicios.map((x, i) => (
                <li key={x.id}>
                  <button
                    type="button" onClick={() => setActual(i)} aria-current={i === actual ? 'step' : undefined} aria-label={`Ejercicio ${i + 1}: ${ESTADOS[x.estado].texto}`}
                    className={cn('grid size-9 place-items-center rounded-lg border font-heading text-sm ', ESTADOS[x.estado].clase, i === actual && 'ring-2 ring-primary ring-offset-2 ring-offset-background')}
                  >{i + 1}</button>
                </li>
              ))}
            </ol>
            <Panel className="p-5 sm:p-7">
              <Resolver
                key={e.id} ejercicio={e} practica={p} alSeguir={seguir} ultimo={Boolean(cierre)}
                alResponder={(r) => {
                  if (!r.practica) return
                  setCierre(r.practica)
                  celebrar({ insignias: r.practica.insignias })
                  void refrescar('/mi/inicio', '/mi/ruta', '/mi/progreso', '/mi/errores', '/mi/logros', '/mi/lecciones')
                }}
              />
            </Panel>
          </>
        )}
    </div>
  )
}

export default function Practica() {
  const { id } = useParams()
  const consulta = useDatos<DatosPractica>(`/mi/practicas/${id}`)
  return <Datos consulta={consulta}>{(p) => <Vista key={p.id} p={p} />}</Datos>
}
