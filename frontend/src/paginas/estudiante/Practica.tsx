import { ArrowRight, BookOpen, Camera, Check, CircleAlert, Lightbulb, RotateCcw, X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { Link, useParams } from 'react-router'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Reflexion } from '@/comun/Reflexion'
import { Enunciado, Respuesta, respondida, type Valor } from '@/comun/Respuesta'
import { Apartados, ErrorFoto, FotoMarcada, RevisarFoto, useFoto, type Foto, type Revision } from '@/comun/RevisarFoto'
import { Solucion } from '@/comun/Solucion'
import { Texto } from '@/comun/Texto'
import { Tutor } from '@/comun/Tutor'
import { celebrar } from '@/comun/celebrar'
import { CodigoDesempeno, COMPETENCIAS, Nivel } from '@/comun/competencias'
import { Datos, Girando } from '@/comun/estados'
import { celdas } from '@/comun/telares'
import { api } from '@/lib/api'
import { cliente, refrescar, useAccion, useDatos } from '@/lib/datos'
import { DIFICULTADES, nota, plural, PRACTICAS } from '@/lib/formato'
import type { CierrePractica, CodigoC, Ejercicio, Practica as DatosPractica, RespuestaEjercicio, RespuestaPaso } from '@/lib/tipos'
import { cn } from '@/lib/utils'
import { Visual } from '@/visuales/Visual'
import { EmpezarPractica } from './acciones'

const ESTADOS: Record<Ejercicio['estado'], string> = {
  pendiente: 'Pendiente', primer_intento: 'Correcto al primer intento', con_ayuda: 'Correcto con ayuda', no_resuelto: 'Lo retomarás después',
}

const ANCHA = 'font-heading [font-stretch:125%]'
/** Un intento y sin ayudas. */
const SIN_AYUDA = ['corta', 'salida']
const PRINCIPAL = 'h-15 w-full justify-between'

/** Un ejercicio resuelto es un motivo tejido; con ayuda, medio motivo. */
function Motivo({ estado, className }: { estado: Ejercicio['estado']; className?: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden shapeRendering="crispEdges" className={className}>
      {(estado === 'primer_intento' || estado === 'con_ayuda') && <path fill="currentColor" d={`M8 16h4v4h-4zM4 12h12v4h-12zM0 8h8v4h-8zM12 8h8v4h-8z${estado === 'primer_intento' ? 'M4 4h12v4h-12zM8 0h4v4h-4z' : ''}`} />}
    </svg>
  )
}

const FRANJAS: { codigo: CodigoC; y: number; filas: number; color: string }[] = [
  { codigo: 'C4', y: 0, filas: 10, color: 'var(--c4)' },
  { codigo: 'C2', y: 11, filas: 12, color: 'var(--c2)' },
  { codigo: 'C1', y: 24, filas: 12, color: 'var(--c1)' },
  { codigo: 'C3', y: 37, filas: 14, color: 'var(--maiz)' },
]
/** Tela con los cuatro tejidos, para celebrar. Siempre va sobre petróleo, por eso usa los tonos claros del modo oscuro. */
function Tela({ className }: { className?: string }) {
  const id = useId()
  return (
    <svg viewBox="0 0 48 51" preserveAspectRatio="xMidYMax slice" aria-hidden shapeRendering="crispEdges" className={cn('dark block size-full bg-petroleo', className)}>
      {FRANJAS.map(({ codigo, y, filas, color }) => (
        <g key={codigo}>
          <pattern id={id + codigo} y={y} width="12" height={filas} patternUnits="userSpaceOnUse">
            <path fill={color} d={celdas(codigo, filas).filter(([c]) => c < 12).map(([c, f]) => `M${c} ${filas - 1 - f}h1v1h-1z`).join('')} />
          </pattern>
          <rect y={y} width="48" height={filas} fill={`url(#${id + codigo})`} />
          {y > 0 && <rect y={y - 0.7} width="48" height=".4" fill="white" />}
        </g>
      ))}
    </svg>
  )
}

/** Dos mitades de borde a borde: la portada con lo que se lee y, al lado o debajo, lo que se hace. */
function Mitades({ portada, children }: { portada: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-[calc(var(--margen)*-1)] grid lg:min-h-[calc(100dvh-4.75rem)] @3xl:grid-cols-2">
      {portada}
      {children}
    </div>
  )
}
const PORTADA = 'min-w-0 bg-portada px-(--margen) py-6 text-portada-texto @3xl:py-12 @3xl:pr-12'
const LADO = 'grid min-w-0 content-start gap-6 px-(--margen) py-6 @3xl:py-12 @3xl:pl-12'

/** Práctica guiada: el estudiante calcula cada valor intermedio y el servidor lo comprueba antes de mostrar el siguiente paso. */
function Pasos({ ejercicio: e, alCambiar }: { ejercicio: Ejercicio; alCambiar: (nuevo: Ejercicio) => void }) {
  const [valor, setValor] = useState('')
  const [aviso, setAviso] = useState<RespuestaPaso | null>(null)
  const id = useId()
  const comprobar = useAccion(() => api.post<RespuestaPaso>(`/mi/ejercicios/${e.id}/paso`, { valor }), {
    alTerminar: (r) => { setAviso(r); setValor(''); alCambiar(r.ejercicio) },
  })
  return (
    <section aria-labelledby={`${id}-titulo`} className="grid gap-3 border-b-3 border-foreground pb-5">
      <div>
        <h2 id={`${id}-titulo`} className="text-xl font-extrabold tracking-tight">Resuélvelo paso a paso</h2>
        <p className="mt-1 text-muted-foreground">Calcula cada valor. Si te equivocas dos veces, te lo mostramos y sigues.</p>
      </div>
      <ol>
        {e.pasos?.map((p, i) => (
          <li key={i} className={cn('flex gap-3 py-3', 'antes' in p ? 'border-3 border-foreground bg-card p-4' : 'border-t')}>
            <span className={cn('grid size-8 shrink-0 place-items-center bg-muted font-bold', 'acerto' in p && p.acerto && 'bg-exito text-card', 'acerto' in p && p.acerto === false && 'bg-aviso-suave text-aviso')}>
              <span className="sr-only">Paso </span>{i + 1}
            </span>
            {'antes' in p
              ? (
                <form onSubmit={(ev) => { ev.preventDefault(); if (valor.trim()) comprobar.mutate() }} className="grid min-w-0 flex-1 gap-3">
                  <Texto linea className="text-[1.05rem] font-bold">{p.antes}</Texto>
                  <div className="flex flex-wrap items-center gap-2.5">
                  <span className="flex items-center gap-2">
                    <Input
                      className="w-32 text-lg font-bold tabular-nums" inputMode="text" autoComplete="off" maxLength={40} aria-label={`Valor del paso ${i + 1}`}
                      value={valor} onChange={(ev) => setValor(ev.target.value)} disabled={comprobar.isPending} autoFocus={aviso !== null}
                    />
                    {p.despues && <Texto linea>{p.despues}</Texto>}
                  </span>
                  <Button type="submit" className="flex-auto" disabled={!valor.trim() || comprobar.isPending}>{comprobar.isPending && <Girando />} Comprobar paso</Button>
                  </div>
                </form>
              )
              : (
                <div className="min-w-0 flex-1">
                  <Texto>{p.texto}</Texto>
                  {typeof p.acerto === 'boolean' && <p className={cn('text-sm font-bold', p.acerto ? 'text-exito' : 'text-aviso')}>{p.acerto ? 'Correcto' : 'Te lo mostramos'}</p>}
                </div>
              )}
          </li>
        ))}
      </ol>
      {aviso && <p role="status" className={cn('p-3.5 font-bold', aviso.correcta ? 'bg-exito-suave text-exito' : 'bg-aviso-suave text-aviso')}>{aviso.mensaje}</p>}
    </section>
  )
}

/** Lo que la IA vio en la foto. La práctica sigue montada detrás, con la respuesta a medias. */
function RevisionFoto({ revision, foto, ejercicio: e, alVolver }: { revision: Revision; foto: Foto; ejercicio: Ejercicio; alVolver: () => void }) {
  const [proporcion, setProporcion] = useState(0)
  const resultado = useRef<HTMLDivElement>(null)
  useEffect(() => {
    document.getElementById('contenido')?.scrollIntoView()
    resultado.current?.focus({ preventScroll: true })
  }, [])
  // Algunos navegadores no giran la foto como el servidor: sin la misma forma, los recuadros caerían en otro sitio.
  const zonas = Math.abs(proporcion / revision.proporcion - 1) < 0.02 ? revision.zonas : []
  return (
    <Mitades
      portada={(
        <section aria-label="Tu foto" className="grid min-w-0 content-start gap-6 bg-muted @3xl:px-(--margen) @3xl:py-10 @3xl:pr-12">
          <Texto className="hidden text-lg font-semibold @3xl:grid">{e.enunciado}</Texto>
          <FotoMarcada url={revision.url} zonas={zonas} alCargar={setProporcion} />
        </section>
      )}
    >
      <div className="grid min-w-0 content-start gap-5 pb-6 @3xl:px-(--margen) @3xl:py-10 @3xl:pl-12">
        <div ref={resultado} tabIndex={-1} role="status" className="grid gap-0.5">
          <h2 className="sr-only">Revisión de tu foto</h2>
          <Apartados revision={revision} zonas={zonas} />
        </div>
        <div className="grid gap-5 @max-3xl:px-(--margen)">
          <ErrorFoto foto={foto} />
          <div className="flex flex-wrap gap-3 @max-3xl:*:w-full">
            <Button size="lg" className="h-15 justify-between" onClick={alVolver}>{e.estado === 'pendiente' ? 'Corregir mi respuesta' : 'Volver al ejercicio'} <ArrowRight /></Button>
            <Button variant="outline" className="h-15 text-base" disabled={foto.revisando} onClick={foto.elegir}>{foto.revisando ? <Girando /> : <Camera />} {foto.revisando ? 'Revisando tu foto…' : 'Subir otra foto'}</Button>
          </div>
          <p className="text-sm text-muted-foreground">Revisión con inteligencia artificial: puede equivocarse. Si algo no te cuadra, pregúntale a tu docente.</p>
        </div>
      </div>
    </Mitades>
  )
}

function Resolver({ ejercicio: e, practica, foto, alResponder, alSeguir, ultimo }: {
  ejercicio: Ejercicio
  practica: DatosPractica
  foto: Foto
  alResponder: (r: RespuestaEjercicio) => void
  alSeguir: () => void
  ultimo: boolean
}) {
  const [valor, setValor] = useState<Valor>({ alternativa: null, valor: '' })
  const [resultado, setResultado] = useState<RespuestaEjercicio | null>(null)
  const [pensado, setPensado] = useState(false)
  const aviso = useRef<HTMLDivElement>(null)
  // Primero piensa qué hizo; después aparecen la pista o el procedimiento.
  const pensando = Boolean(resultado?.reflexion) && !pensado
  const cerrado = e.estado !== 'pendiente'
  const cerrar = (nuevo: Ejercicio) => cliente.setQueryData<DatosPractica>([`/mi/practicas/${practica.id}`], (p) => p && { ...p, ejercicios: p.ejercicios.map((x) => (x.id === nuevo.id ? nuevo : x)) })
  const responder = useAccion(() => api.post<RespuestaEjercicio>(`/mi/ejercicios/${e.id}/responder`, valor), {
    alTerminar: (r) => {
      setResultado(r)
      cerrar(r.ejercicio)
      if (r.xp) void refrescar('/mi/inicio', '/mi/logros')
      alResponder(r)
    },
  })
  const reflexionar = useAccion((texto: string) => api.post(`/mi/ejercicios/${e.id}/reflexion`, { texto }))
  const pista = useAccion(() => api.post<Ejercicio>(`/mi/ejercicios/${e.id}/pista`), { alTerminar: cerrar })
  useEffect(() => { if (resultado) aviso.current?.focus() }, [resultado])
  const quedan = e.pistas_totales - e.pistas.length
  const ultimaRespuesta = e.intentos.at(-1)
  const mostrado = cerrado && !resultado && ultimaRespuesta ? { alternativa: ultimaRespuesta.alternativa, valor: ultimaRespuesta.valor } : valor
  const acierto = resultado?.correcta
  const { codigo, competencia, nombre } = practica.desempeno
  const seguir = <Button size="lg" className={cn(PRINCIPAL, 'max-w-105')} onClick={alSeguir}>{ultimo ? 'Ver mi resultado' : 'Siguiente ejercicio'} <ArrowRight /></Button>
  const respuesta = (
    <Respuesta
      pregunta={e} valor={mostrado} bloqueada={cerrado || pensando || responder.isPending} correcta={resultado && resultado.ejercicio.intentos.length === e.intentos.length ? resultado.correcta : cerrado ? ultimaRespuesta?.es_correcta : undefined}
      descartadas={e.intentos.filter((i) => !i.es_correcta).map((i) => i.alternativa)}
      alCambiar={(v) => { setValor(v); setResultado(null) }}
    />
  )
  const tema = <p className="mb-3 font-bold">{codigo} {nombre}</p>
  const intentos = e.estado === 'no_resuelto' ? e.intentos.map((i) => i.valor ? (e.unidad && !i.valor.includes(e.unidad) ? `${i.valor} ${e.unidad}` : i.valor) : e.alternativas.find((a) => a.id === i.alternativa)?.texto) : []
  const enTexto = intentos.length > 0 && intentos.every(Boolean) // las alternativas dibujadas se siguen mostrando

  if (acierto && e.solucion) {
    return (
      <>
        <Mitades
          portada={(
            <div ref={aviso} tabIndex={-1} role="status" className={cn(PORTADA, 'grid content-center gap-6')}>
              <h2 className="text-[3.6rem] leading-[.98] font-black tracking-[-0.03em] @3xl:text-[5rem]">¡Lo tejiste!</h2>
              <p className="text-lg @3xl:text-xl">{resultado.mensaje} Sumaste un hilo a <strong>{competencia} {COMPETENCIAS[competencia].nombre}</strong>.{resultado.xp > 0 && ` Ganaste ${plural(resultado.xp, 'punto')}.`}</p>
              {e.solucion.respuesta.texto && <Texto className={cn(ANCHA, 'font-black', e.solucion.respuesta.texto.length > 16 ? 'text-2xl' : 'text-3xl @3xl:text-[2.6rem]')}>{e.solucion.respuesta.texto}</Texto>}
              {seguir}
            </div>
          )}
        ><div className="relative @max-3xl:order-first @max-3xl:h-44"><Tela className="absolute inset-0" /></div></Mitades>
        <section aria-labelledby="repaso" className="grid items-start gap-6 pt-8 lg:pb-10 @3xl:grid-cols-2 @3xl:gap-12">
          <h2 id="repaso" className="text-2xl font-extrabold tracking-tight @3xl:col-span-2">Repasa el ejercicio</h2>
          <div className="grid gap-5">{tema}<Texto className="text-lg">{e.enunciado}</Texto>{e.visual && <Visual datos={e.visual} />}{respuesta}</div>
          <div className="grid gap-6"><Solucion solucion={e.solucion} /><RevisarFoto foto={foto} /></div>
        </section>
      </>
    )
  }
  return (
    <Mitades portada={<section aria-label="Enunciado" className={PORTADA}>{tema}<Enunciado pregunta={e} />{enTexto && <p className="mt-6">{intentos.length > 1 ? 'Tus intentos: ' : 'Tu respuesta: '}{intentos.map((t, i) => <span key={i}>{i > 0 && (i === intentos.length - 1 ? ' y ' : ', ')}<strong><Texto linea>{t!}</Texto></strong></span>)}</p>}</section>}>
      <div className={LADO}>
        {(resultado || (e.pistas.length > 0 && !cerrado)) && (
          <div className="grid gap-0.5 @max-3xl:-mx-(--margen) @max-3xl:-mt-6 @max-3xl:*:px-(--margen)">
            {resultado && (
              <div ref={aviso} tabIndex={-1} role="status" className="bg-aviso-suave p-4.5">
                <p className="flex items-start gap-2.5 text-lg leading-6 font-bold text-aviso">{cerrado ? <><RotateCcw className="mt-px size-5.5 shrink-0" aria-hidden />Lo retomarás después</> : <><CircleAlert className="mt-px size-5.5 shrink-0" aria-hidden />{resultado.mensaje}</>}</p>
                {cerrado && <p className="mt-1.5">{resultado.mensaje}</p>}
                {resultado.posible_error && !resultado.reflexion && <p className="mt-1.5">Podría ser un {resultado.posible_error.toLowerCase()}. Revisa esa parte.</p>}
              </div>
            )}
            {resultado?.reflexion && <div className="@max-3xl:px-0!"><Reflexion datos={resultado.reflexion} alElegir={(texto) => { setPensado(true); reflexionar.mutate(texto) }} /></div>}
            {!cerrado && !pensando && <div aria-live="polite" className="grid gap-0.5 @max-3xl:px-0!">{e.pistas.map((p, i) => <div key={i} className="flex gap-2.5 bg-aviso-suave p-4.5 @max-3xl:px-(--margen)"><Lightbulb className="mt-0.5 size-5.5 shrink-0" aria-hidden /><Texto className="min-w-0 flex-1">{`**Pista ${i + 1}:** ${p}`}</Texto></div>)}</div>}
          </div>
        )}
        {e.pasos && !cerrado && <Pasos ejercicio={e} alCambiar={cerrar} />}
        <form onSubmit={(ev) => { ev.preventDefault(); if (respondida(valor)) responder.mutate() }} className="grid gap-5">
          {!enTexto && respuesta}
          {e.pasos && !cerrado && <p className="-mt-3 text-[0.95rem] text-muted-foreground">Puedes responder cuando quieras, aunque no termines los pasos.</p>}
          {!cerrado && (
            <div className="grid gap-2.5">
              <Button type="submit" size="lg" className="h-15" disabled={!respondida(valor) || responder.isPending || Boolean(resultado)}>{responder.isPending ? <Girando /> : <Check />} Comprobar</Button>
              <div className="flex flex-wrap gap-2.5 empty:hidden *:h-13 *:flex-auto *:px-2">
                {quedan > 0 && !pensando && <Button type="button" variant="outline" disabled={pista.isPending} onClick={() => pista.mutate()}><Lightbulb /> Pedir pista ({quedan})</Button>}
                {!SIN_AYUDA.includes(practica.tipo) && <Tutor desempeno={practica.desempeno} ejercicio={e.id} />}
                {!SIN_AYUDA.includes(practica.tipo) && <Button asChild variant="outline"><Link to={`/lecciones?desempeno=${codigo}`}><BookOpen /> Nunca he visto esto</Link></Button>}
              </div>
            </div>
          )}
        </form>
        {cerrado && !pensando && e.solucion && <><Solucion solucion={e.solucion} />{seguir}</>}
        {((cerrado && !pensando) || (!cerrado && !SIN_AYUDA.includes(practica.tipo))) && <RevisarFoto foto={foto} />}
        {!cerrado && PRACTICAS[practica.tipo] && <p className="text-[0.95rem] text-muted-foreground">{PRACTICAS[practica.tipo]}</p>}
      </div>
    </Mitades>
  )
}

function Cierre({ c, practica }: { c: CierrePractica; practica: DatosPractica }) {
  const { codigo, nombre } = practica.desempeno
  const accion = c.decision?.accion
  const cuantos = (x: Ejercicio['estado']) => practica.ejercicios.filter((e) => e.estado === x).length
  const boton = (principal: boolean) => (principal ? { size: 'lg', className: PRINCIPAL } as const : { variant: 'outline', className: 'h-13 w-full text-base' } as const)
  const flecha = (principal: boolean) => principal && <ArrowRight />
  const otra = <EmpezarPractica {...boton(accion === 'practica')} cuerpo={{ desempeno: codigo }}>Otra práctica de este tema {flecha(accion === 'practica')}</EmpezarPractica>
  const aRuta = accion === 'avanzar' || !accion
  return (
    <Mitades
      portada={(
        <section className={PORTADA}>
          <h2 className="text-[2.9rem] leading-[1.02] font-black tracking-[-0.03em] break-words @3xl:text-[4rem]">{c.porcentaje >= 80 ? '¡Muy buen trabajo!' : c.porcentaje >= 50 ? '¡Vas avanzando!' : 'Cada intento enseña algo'}</h2>
          <p className="mt-2.5 mb-4.5 text-lg">Tu nota: <strong>{nota(c.porcentaje)} de 20</strong>. Resolviste {c.aciertos} de {c.total} al primer intento{c.con_ayuda > 0 && ` y ${c.con_ayuda} más con ayuda`}.</p>
          <div role="img" aria-label={`${cuantos('primer_intento')} al primer intento, ${cuantos('con_ayuda')} con ayuda y ${cuantos('no_resuelto')} para retomar`} className="grid max-w-md grid-cols-5 gap-2">
            {practica.ejercicios.map((e) => <Motivo key={e.id} estado={e.estado} className={cn('block w-full border-2 border-portada-texto', e.estado === 'primer_intento' && 'bg-primary text-portada')} />)}
          </div>
          <p className="mt-3 text-[0.95rem]">Tejido completo: al primer intento. Medio tejido: con ayuda. Vacío: lo retomarás después.</p>
        </section>
      )}
    >
      <div className={LADO}>
        <div>
          <p className="font-bold">Tu avance en {nombre}</p>
          <p className={cn(ANCHA, 'mt-1.5 flex items-center gap-3 tabular-nums')}>
            {c.dominio_anterior !== null && <><span className="text-[1.6rem] font-extrabold text-muted-foreground">{nota(c.dominio_anterior)}</span><ArrowRight className="size-6" aria-label="pasó a" /></>}
            <span className="text-[2.4rem] leading-tight font-black">{nota(c.dominio)}<span className="text-lg font-bold"> de 20</span></span>
          </p>
          <Nivel nivel={c.nivel} className="mt-2 text-sm" />
          {!c.evidencia_suficiente && <p className="mt-2 text-[0.95rem] text-muted-foreground">Aún es pronto: con más ejercicios tu nivel será más seguro.</p>}
        </div>
        {c.decision && (
          <div className="bg-muted p-4">
            <p className="text-lg leading-6 font-bold">{c.decision.mensaje}</p>
            <p className="mt-1.5 text-[0.95rem]"><strong>Por qué:</strong> <Texto linea>{c.decision.motivo}</Texto></p>
          </div>
        )}
        {(practica.tipo === 'clase' || practica.tipo === 'salida') && <Button asChild {...boton(true)}><Link to="/clase">Volver a la clase {flecha(true)}</Link></Button>}
        <div className={cn('grid max-w-105 gap-2.5', (practica.tipo === 'clase' || practica.tipo === 'salida') && 'hidden')}>
          {accion === 'alternativa' && <Button asChild {...boton(true)}><Link to={`/lecciones?desempeno=${codigo}`}>Ver la otra lección {flecha(true)}</Link></Button>}
          {accion === 'reto' && <EmpezarPractica {...boton(true)} cuerpo={{ desempeno: codigo, tipo: 'reto' }}>Aceptar el reto {flecha(true)}</EmpezarPractica>}
          {accion === 'practica' && otra}
          {(accion === 'refuerzo' || accion === 'alternativa' || accion === 'practica') && <EmpezarPractica {...boton(accion === 'refuerzo')} cuerpo={{ desempeno: codigo, tipo: 'guiada' }}>Práctica guiada {flecha(accion === 'refuerzo')}</EmpezarPractica>}
          <Button asChild {...boton(aRuta)}><Link to="/ruta">Ir a mi ruta {flecha(aRuta)}</Link></Button>
          {accion !== 'practica' && otra}
        </div>
      </div>
    </Mitades>
  )
}

function Vista({ p }: { p: DatosPractica }) {
  const total = p.ejercicios.length
  const [actual, setActual] = useState(() => Math.max(0, p.ejercicios.findIndex((e) => e.estado === 'pendiente')))
  const [cierre, setCierre] = useState<CierrePractica | null>(null)
  const [verCierre, setVerCierre] = useState(false)
  const e = p.ejercicios[actual]
  const foto = useFoto(e.id)
  const { revision } = foto
  const pendiente = p.ejercicios.findIndex((x, i) => x.estado === 'pendiente' && i !== actual)
  const seguir = () => {
    if (cierre) {
      setVerCierre(true)
      if (!verCierre) celebrar({ insignias: cierre.insignias })
    }
    else if (pendiente >= 0) setActual(p.ejercicios.findIndex((x, i) => x.estado === 'pendiente' && i > actual) > 0 ? p.ejercicios.findIndex((x, i) => x.estado === 'pendiente' && i > actual) : pendiente)
    else setActual(Math.min(total - 1, actual + 1))
    const contenido = document.getElementById('contenido')
    contenido?.scrollIntoView()
    contenido?.focus({ preventScroll: true })
  }
  const volver = () => {
    flushSync(foto.cerrar) // el campo tiene que estar visible para recibir el foco
    const destino = document.querySelector<HTMLElement>('[data-respuesta] input:enabled:checked') ?? document.querySelector<HTMLElement>('[data-respuesta] input:enabled') ?? document.getElementById('contenido')
    destino?.focus()
  }
  useEffect(() => { document.title = `${p.tipo_texto} · MathPro` }, [p.tipo_texto])
  const fin = verCierre && cierre
  return (
    <div className="lg:-mt-(--arriba) lg:-mb-10 xl:has-[[data-tutor][data-state=open]]:pr-112">
      {foto.entrada}
      <header className="flex min-h-19 flex-wrap items-center gap-x-6 gap-y-1 pb-2 lg:py-2">
        <div className="flex min-w-0 flex-[1_1_18rem] items-center gap-2">
          <Button asChild variant="ghost" size="icon" className="-ml-2.5"><Link to="/practicas" aria-label="Salir de la práctica"><X className="size-6.5" /></Link></Button>
          <div className="min-w-0 flex-1">
            <h1 className="text-[1.05rem] leading-5.5 font-bold [font-stretch:100%]">{fin ? 'Práctica terminada' : revision ? 'Revisión de tu foto' : p.tipo_texto}</h1>
            {!fin && <p className="text-[0.95rem] leading-5 text-muted-foreground">{DIFICULTADES[e.dificultad]}, ejercicio {actual + 1} de {total}</p>}
          </div>
          {fin && <CodigoDesempeno codigo={p.desempeno.codigo} className="text-base" />}
        </div>
        {!fin && (
          <ol className="grid flex-[2_1_20rem] auto-cols-fr grid-flow-col gap-1" aria-label={plural(total, 'ejercicio')}>
            {p.ejercicios.map((x, i) => (
              <li key={x.id}>
                <button type="button" onClick={() => setActual(i)} aria-current={i === actual ? 'step' : undefined} aria-label={`Ejercicio ${i + 1}: ${ESTADOS[x.estado]}`} title={ESTADOS[x.estado]} className="flex h-11 w-full items-center">
                  <span
                    style={{ '--tono': COMPETENCIAS[p.desempeno.competencia].color } as CSSProperties}
                    className={cn(
                      'grid h-6 w-full place-items-center border border-input',
                      x.estado === 'primer_intento' && 'border-(--tono) bg-(--tono) text-background',
                      x.estado === 'con_ayuda' && 'border-(--tono) text-(--tono)',
                      x.estado === 'no_resuelto' && 'border-2 border-dashed border-aviso bg-aviso-suave',
                      i === actual && 'border-3 border-solid border-foreground', i === actual && x.estado === 'pendiente' && 'bg-maiz',
                    )}
                  ><Motivo estado={x.estado} className="size-4.5" /></span>
                </button>
              </li>
            ))}
          </ol>
        )}
      </header>
      {p.terminada && !cierre && <p className="mb-4 bg-muted p-3.5">Práctica terminada. Tu nota: {nota(p.porcentaje)} de 20. Puedes revisar cada solución.</p>}
      {fin
        ? <Cierre c={fin} practica={p} />
        : (
          <>
            {revision && <RevisionFoto key={revision.url} revision={revision} foto={foto} ejercicio={e} alVolver={volver} />}
            <div hidden={Boolean(revision)}>
              <Resolver
                key={e.id} ejercicio={e} practica={p} foto={foto} alSeguir={seguir} ultimo={Boolean(cierre)}
                alResponder={(r) => {
                  if (!r.practica) return
                  setCierre(r.practica)
                  void refrescar('/mi/inicio', '/mi/ruta', '/mi/progreso', '/mi/errores', '/mi/logros', '/mi/lecciones')
                }}
              />
            </div>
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
