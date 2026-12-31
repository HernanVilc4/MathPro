import { Fragment, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { Campo, Encabezado, Panel, Selector, Volver, useConfirmar } from '@/comun/bloques'
import { Datos, Girando, Vacio } from '@/comun/estados'
import { api, consulta as url } from '@/lib/api'
import { useAccion, useDatos } from '@/lib/datos'
import { fecha, plural, porc } from '@/lib/formato'
import type { Pagina } from '@/lib/tipos'
import { TIPOS_ACTIVIDAD, opcionesDe, type Asignacion, type DatosPanel } from '@/lib/tiposPersonal'
import { cn } from '@/lib/utils'
import { ClaseIA } from './ConIA'
import { FiltroSeccion, useFiltros } from './comunes'

interface Grupo { codigo: string; nombre: string; estudiantes: { id: number; nombre: string; dominio: number }[] }

/** Un grupo por desempeño con quienes están en nivel inicial, primero el más numeroso. */
function agrupar(d: DatosPanel): Grupo[] {
  return d.desempenos
    .map(({ codigo, nombre }) => ({
      codigo, nombre,
      estudiantes: d.estudiantes
        .flatMap((e) => { const v = e.dominio[codigo]; return typeof v === 'number' && v < d.umbrales.en_proceso ? [{ id: e.id, nombre: e.nombre, dominio: v }] : [] })
        .sort((a, b) => a.dominio - b.dominio),
    }))
    .filter((g) => g.estudiantes.length)
    .sort((a, b) => b.estudiantes.length - a.estudiantes.length)
}

function Detalle({ g }: { g: Grupo }) {
  const [fuera, setFuera] = useState<number[]>([])
  const [tipo, setTipo] = useState('recuperacion')
  const [dias, setDias] = useState('7')
  const { confirmar, dialogo } = useConfirmar()
  // shortcut: solo mira las 100 asignaciones más recientes; si alguien acumula más, pedir al servidor las abiertas del desempeño.
  const asignaciones = useDatos<Pagina<Asignacion>>('/asignaciones?tamano=100')
  const [ahora] = useState(Date.now)
  const abiertas = new Map(
    (asignaciones.data?.results ?? []).filter((a) => a.desempeno === g.codigo && new Date(a.vence).getTime() > ahora)
      .flatMap((a) => a.destinatarios.filter((x) => !x.completada).map((x) => [x.estudiante, a.vence] as const)),
  )
  const marcados = g.estudiantes.filter((e) => !fuera.includes(e.id))
  const repetidos = marcados.filter((e) => abiertas.has(e.id)).length
  const asignar = useAccion(() => {
    const vence = new Date()
    vence.setDate(vence.getDate() + Number(dias))
    vence.setHours(23, 59, 0, 0)
    return api.post<Asignacion>('/asignaciones', { estudiantes: marcados.map((e) => e.id), desempeno: g.codigo, tipo, vence: vence.toISOString() })
  }, { exito: 'Actividad asignada', refresca: ['/asignaciones', '/panel'] })
  // `isPending` llega en el dibujo siguiente: sin esto, un doble clic asigna dos veces.
  const enviando = useRef(false)
  const estado = useRef<HTMLParagraphElement>(null)
  const enviar = () => {
    if (enviando.current) return
    enviando.current = true
    asignar.mutate(undefined, {
      onSettled: () => {
        enviando.current = false
        estado.current?.focus() // el botón se desactivó mientras enviaba y perdió el foco
      },
    })
  }
  const pedir = () => repetidos
    ? confirmar({
      titulo: 'Asignar otra actividad', aceptar: 'Asignar otra',
      texto: `${repetidos === 1 ? 'Un estudiante marcado ya tiene' : `${repetidos} estudiantes marcados ya tienen`} una actividad de ${g.codigo} sin terminar. ¿Asignas otra?`, alAceptar: enviar,
    })
    : enviar()
  return (
    <Panel titulo={`${g.codigo} ${g.nombre}`} className="lg:sticky lg:top-5 lg:max-h-[calc(100dvh-2.5rem)] lg:overflow-y-auto lg:col-start-2 lg:row-[1/-1]">
      <fieldset>
        <legend className="sr-only">Quiénes van en el grupo</legend>
        {g.estudiantes.map((e) => (
          <label key={e.id} className="flex min-h-12 cursor-pointer items-center gap-3.5 border-t-[1.5px] py-1.5">
            <input
              type="checkbox" className="size-5.5 shrink-0 accent-ring" checked={!fuera.includes(e.id)}
              onChange={() => setFuera(fuera.includes(e.id) ? fuera.filter((x) => x !== e.id) : [...fuera, e.id])}
            />
            <span className="min-w-0 flex-1 break-words">{e.nombre}{abiertas.has(e.id) && <span className="block text-sm text-muted-foreground">Ya tiene una actividad hasta el {fecha(abiertas.get(e.id))}</span>}</span>
            <strong className="whitespace-nowrap tabular-nums"><span className="sr-only">Dominio: </span>{porc(e.dominio, 1)}</strong>
          </label>
        ))}
      </fieldset>
      <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
        <Campo etiqueta="Actividad" ayuda={tipo === 'leccion' ? undefined : 'Con ejercicios de nivel básico.'}>
          {(p) => <Selector {...p} value={tipo} onChange={(e) => setTipo(e.target.value)}>{opcionesDe(TIPOS_ACTIVIDAD).map((o) => <option key={o.valor} value={o.valor}>{o.texto}</option>)}</Selector>}
        </Campo>
        <Campo etiqueta="Plazo">
          {(p) => <Selector {...p} value={dias} onChange={(e) => setDias(e.target.value)}>{[3, 7, 14].map((n) => <option key={n} value={n}>{n} días</option>)}</Selector>}
        </Campo>
      </div>
      <Button className="mt-5 h-14 w-full text-lg whitespace-normal max-sm:text-base" disabled={!marcados.length || asignar.isPending || asignaciones.isFetching} onClick={pedir}>
        {asignar.isPending && <Girando />} {marcados.length ? `Asignar refuerzo a ${plural(marcados.length, 'estudiante')}` : 'Asignar refuerzo'}
      </Button>
      <p ref={estado} tabIndex={-1} role="status" className="mt-3 min-h-6 font-semibold">
        {!marcados.length ? 'Marca al menos a un estudiante.' : asignar.data && (
          <span className="text-exito">
            {asignar.data.tipo_texto} asignada a {plural(asignar.data.destinatarios.length, 'estudiante')}, hasta el {fecha(asignar.data.vence, 'larga')}. <Link to="/actividades" className="underline underline-offset-3">Ver en Actividades</Link>
          </span>
        )}
      </p>
      <ClaseIA className="mt-2 w-full" desempeno={g.codigo} nombre={g.nombre} estudiantes={marcados.map((e) => e.id)} disabled={!marcados.length} />
      {dialogo}
    </Panel>
  )
}

function Grupos({ d }: { d: DatosPanel }) {
  const f = useFiltros()
  const grupos = agrupar(d)
  const elegido = grupos.find((g) => g.codigo === f.valores.desempeno) ?? grupos[0]
  const boton = useRef<HTMLButtonElement>(null)
  // En una columna, el grupo recién elegido sube para que se vea su detalle, que se abre debajo.
  useEffect(() => { boton.current?.scrollIntoView({ block: window.innerWidth < 1024 ? 'start' : 'nearest' }) }, [elegido?.codigo])
  if (!elegido) {
    return d.estudiantes.some((e) => e.dominio_promedio !== null)
      ? <Vacio titulo="Nadie está en nivel inicial">Por ahora no hace falta formar grupos de apoyo aquí.</Vacio>
      : <Vacio titulo="Todavía no hay datos de dominio">Los grupos aparecen cuando los estudiantes rinden el diagnóstico o practican.</Vacio>
  }
  return (
    // El detalle va justo después de su grupo: debajo en el teléfono, a la derecha en pantallas anchas. La última fila absorbe su alto para que los grupos no se separen.
    <div className="grid items-start gap-2.5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.54fr)] lg:gap-x-5" style={{ gridTemplateRows: `repeat(${grupos.length}, auto) 1fr` }}>
      {grupos.map((g) => (
        <Fragment key={g.codigo}>
          <button
            type="button" aria-pressed={g === elegido} onClick={(e) => { boton.current = e.currentTarget; f.poner({ desempeno: g.codigo }) }}
            className={cn('grid scroll-mt-20 gap-1 border-3 bg-card px-5 py-4.5 text-left hover:underline lg:col-start-1', g === elegido ? 'border-foreground' : 'border-transparent')}
          >
            <span className="text-[0.95rem] font-bold">{g.codigo}</span>
            <span className="text-lg leading-6 font-bold">{g.nombre}</span>
            <span className="text-[0.95rem]">{plural(g.estudiantes.length, 'estudiante')}</span>
          </button>
          {g === elegido && <Detalle g={g} />}
        </Fragment>
      ))}
    </div>
  )
}

export default function GruposDeApoyo() {
  const f = useFiltros()
  const { seccion } = f.valores
  const consulta = useDatos<DatosPanel>(`/panel${url({ seccion })}`)
  return (
    <>
      <Volver a={`/${url({ seccion })}`}>Volver al panel</Volver>
      <Encabezado titulo="Grupos de apoyo" acciones={<FiltroSeccion f={f} />}>Reúnen a quienes están en nivel inicial en un mismo desempeño. Tú decides quiénes van.</Encabezado>
      <Datos consulta={consulta}>{(d) => <Grupos key={seccion} d={d} />}</Datos>
    </>
  )
}
