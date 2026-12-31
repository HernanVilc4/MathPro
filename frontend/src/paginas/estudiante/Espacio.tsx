import {
  Award, BookOpen, ClipboardCheck, Compass, FlaskConical, House, Map as Mapa, NotebookPen, Pencil, Presentation, Puzzle, RotateCcw, UserRound,
} from 'lucide-react'
import { lazy, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useMatch, useNavigate } from 'react-router'

import { Button } from '@/components/ui/button'
import { Avatar } from '@/comun/Avatar'
import { Marco, type Enlace } from '@/comun/Marco'
import { CargaInicial, ErrorCarga, Vacio } from '@/comun/estados'
import { Celebraciones } from '@/comun/celebrar'
import { useUsuario } from '@/comun/sesion'
import { Tiempo, useTiempoActivo } from '@/comun/tiempo'
import { refrescar, useDatos } from '@/lib/datos'
import Bienvenida, { bienvenidaVista } from './Bienvenida'
import { AvisoClase, Pausa } from './Clase'
import Inicio from './Inicio'
import { useClase } from './claseVivo'
import type { Inicio as DatosInicio } from './datos'

const Ruta = lazy(() => import('./Ruta'))
const Competencias = lazy(() => import('./Competencias'))
const Lecciones = lazy(() => import('./Lecciones'))
const Leccion = lazy(() => import('./Leccion'))
const Practicas = lazy(() => import('./Practicas'))
const Practica = lazy(() => import('./Practica'))
const Laboratorio = lazy(() => import('./Laboratorio'))
const Juego = lazy(() => import('./Juego'))
const Errores = lazy(() => import('./Errores'))
const Evaluaciones = lazy(() => import('./Evaluaciones'))
const Rendir = lazy(() => import('./Rendir'))
const Clase = lazy(() => import('./Clase'))
const Notas = lazy(() => import('./Notas'))
const Logros = lazy(() => import('./Logros'))
const Progreso = lazy(() => import('./Progreso'))
const Perfil = lazy(() => import('./Perfil'))

const CONTEXTOS: Record<string, string> = {
  lecciones: 'leccion', practicas: 'practica', laboratorio: 'laboratorio', evaluaciones: 'evaluacion', rendir: 'evaluacion', errores: 'errores',
}

/** Explica por qué una sección aún no está disponible y lleva a lo que falta. El servidor aplica la misma regla. */
function Puerta({ inicio, children }: { inicio: DatosInicio; children: ReactNode }) {
  if (inicio.intento_en_curso) {
    return (
      <Vacio titulo="Tienes una evaluación en curso" icono={ClipboardCheck}>
        <p className="mb-4">Mientras rindes «{inicio.intento_en_curso.titulo}» no hay lecciones ni ayudas. El tiempo sigue corriendo.</p>
        <Button asChild><Link to={`/rendir/${inicio.intento_en_curso.id}`}>Continuar la evaluación</Link></Button>
      </Vacio>
    )
  }
  if (inicio.diagnostico_pendiente) {
    return (
      <Vacio titulo="Primero, tu diagnóstico" icono={Compass}>
        <p className="mb-4">Con tus respuestas armamos una ruta hecha para ti. No necesitas estudiar antes: solo muestra lo que sabes hoy.</p>
        <Button asChild><Link to="/evaluaciones">Ir al examen diagnóstico</Link></Button>
      </Vacio>
    )
  }
  return children
}

export default function Espacio() {
  const { pathname } = useLocation()
  const navegar = useNavigate()
  const { id } = useUsuario()
  const [saludar, setSaludar] = useState(() => !bienvenidaVista(id))
  const seccion = pathname.split('/')[1]
  const { data: inicio, error, refetch } = useDatos<DatosInicio>('/mi/inicio')
  if (error) return <ErrorCarga error={error} reintentar={refetch} className="min-h-dvh" />
  if (!inicio) return <CargaInicial />

  // El examen lleva su propio contador de tiempo: aquí no debe montarse otro.
  if (seccion === 'rendir') {
    return <Routes><Route path="/rendir/:id/:vista?" element={<Rendir enMarco={(pagina) => <Paginas inicio={inicio} seccion={seccion}>{pagina}</Paginas>} />} /></Routes>
  }
  if (saludar && !seccion && inicio.diagnostico_pendiente && !inicio.intento_en_curso) {
    return <Bienvenida usuario={id} nombre={inicio.nombre} alEmpezar={() => { setSaludar(false); navegar('/evaluaciones') }} />
  }
  return <Paginas inicio={inicio} seccion={seccion} />
}

/** `children`: una página ya resuelta; sin él, elige la página según la dirección. */
function Paginas({ inicio, seccion, children }: { inicio: DatosInicio; seccion: string; children?: ReactNode }) {
  const clase = useClase().data?.clase
  const { pathname } = useLocation()
  const navegar = useNavigate()
  // Al terminar la clase, su práctica ya no admite respuestas: se muestra la nota.
  const habia = useRef(false)
  useEffect(() => {
    if (clase === undefined) return
    if (habia.current && !clase) {
      void refrescar('/mi')
      if (/^\/(clase|practicas\/)/.test(window.location.pathname)) void navegar('/notas')
    }
    habia.current = Boolean(clase)
  }, [clase, navegar])
  const tiempo = <Tiempo {...useTiempoActivo(CONTEXTOS[seccion] ?? 'otro', inicio.minutos_hoy)} meta={inicio.meta_diaria} />
  const enlaces: Enlace[] = [
    { a: '/', texto: 'Inicio', icono: House, corto: 'Inicio', aviso: inicio.asignaciones.length },
    { a: '/ruta', texto: 'Mi ruta y progreso', icono: Mapa, corto: 'Ruta', incluye: ['/competencias', '/progreso'] },
    { a: '/lecciones', texto: 'Mis lecciones', icono: BookOpen, corto: 'Lecciones' },
    { a: '/practicas', texto: 'Practiquemos', icono: Pencil, corto: 'Practicar' },
    { a: '/laboratorio', texto: 'Laboratorio matemático', icono: FlaskConical },
    { a: '/clase', texto: 'Clase en vivo', icono: Presentation, aviso: clase ? 1 : 0 },
    { a: '/juego', texto: 'Crucinúmeros', icono: Puzzle },
    { a: '/errores', texto: 'Mis errores', icono: RotateCcw, aviso: inicio.repasos.reduce((t, r) => t + r.cantidad, 0) },
    { a: '/evaluaciones', texto: 'Evaluaciones', icono: ClipboardCheck, aviso: inicio.evaluaciones_pendientes.length },
    { a: '/notas', texto: 'Mis notas', icono: NotebookPen },
    { a: '/logros', texto: 'Mis logros', icono: Award },
    { a: '/perfil', texto: 'Mi perfil', icono: UserRound },
  ]
  const [enPractica, enNivel] = [useMatch('/practicas/:id'), useMatch('/juego/:nivel')]
  const resolviendo = Boolean(enPractica ?? enNivel)
  const con = (pagina: ReactNode) => <Puerta inicio={inicio}>{pagina}</Puerta>
  const pausada = Boolean(clase?.pausada && clase.presente)
  return (
    <>
    <div inert={pausada}>
    <Marco
      enlaces={enlaces} saludo={!seccion} solo={resolviendo} tiempo={tiempo}
      cabecera={<>{tiempo}<Link to="/perfil" aria-label="Mi perfil"><Avatar avatar={inicio.avatar} /></Link></>}
    >
      {clase && pathname !== '/clase' && <AvisoClase clase={clase} enPractica={Boolean(enPractica && !clase.salida && Number(enPractica.params.id) === clase.practica)} />}
      {children ?? <Routes>
        <Route index element={<Inicio datos={inicio} />} />
        <Route path="ruta" element={con(<Ruta />)} />
        <Route path="competencias" element={con(<Competencias />)} />
        <Route path="lecciones" element={con(<Lecciones />)} />
        <Route path="lecciones/:id" element={con(<Leccion />)} />
        <Route path="practicas" element={con(<Practicas />)} />
        <Route path="practicas/:id" element={con(<Practica />)} />
        <Route path="laboratorio/:id?" element={con(<Laboratorio />)} />
        <Route path="juego/:nivel?" element={con(<Juego />)} />
        <Route path="errores" element={con(<Errores />)} />
        <Route path="evaluaciones" element={<Evaluaciones />} />
        <Route path="clase" element={<Clase />} />
        <Route path="notas" element={<Notas />} />
        <Route path="logros" element={<Logros />} />
        <Route path="progreso" element={<Progreso />} />
        <Route path="perfil" element={<Perfil />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>}
      <Celebraciones />
    </Marco>
    </div>
    {pausada && <Pausa />}
    </>
  )
}
