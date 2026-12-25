import {
  Award, Bell, BookOpen, Building2, ChartNoAxesColumn, ClipboardCheck, FileQuestion, GraduationCap, History, Layers, LayoutDashboard, Settings2, UserRound, UsersRound,
} from 'lucide-react'
import { lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router'

import { Marco, type Enlace } from '@/comun/Marco'
import { Encabezado, Panel } from '@/comun/bloques'
import { useUsuario } from '@/comun/sesion'
import { api } from '@/lib/api'
import { cliente, useDatos } from '@/lib/datos'
import type { Usuario } from '@/lib/tipos'
import { FormularioClave } from '../CambiarClave'

const PanelDocente = lazy(() => import('./Panel'))
const Estudiantes = lazy(() => import('./Estudiantes'))
const Ficha = lazy(() => import('./Ficha'))
const Alertas = lazy(() => import('./Alertas'))
const Actividades = lazy(() => import('./Actividades'))
const Evaluaciones = lazy(() => import('./Evaluaciones'))
const Instrumento = lazy(() => import('./Instrumento'))
const Resultados = lazy(() => import('./Resultados'))
const Intento = lazy(() => import('./Intento'))
const Preguntas = lazy(() => import('./Preguntas'))
const EditorPregunta = lazy(() => import('./EditorPregunta'))
const Contenidos = lazy(() => import('./Contenidos'))
const LeccionPersonal = lazy(() => import('./LeccionPersonal'))
const Investigacion = lazy(() => import('./Investigacion'))
const Usuarios = lazy(() => import('../admin/Usuarios'))
const Organizacion = lazy(() => import('../admin/Organizacion'))
const Desempenos = lazy(() => import('../admin/Desempenos'))
const Parametros = lazy(() => import('../admin/Parametros'))
const Auditoria = lazy(() => import('../admin/Auditoria'))

const APARIENCIA: Record<Usuario['tema'], string> = { claro: 'Claro', oscuro: 'Oscuro', sistema: 'Como el equipo' }

function Cuenta() {
  const usuario = useUsuario()
  // El proveedor de la sesión aplica el tema en cuanto cambia el usuario guardado.
  const elegir = (tema: Usuario['tema']) => {
    cliente.setQueryData<{ usuario: Usuario }>(['/auth/yo'], (d) => d && { usuario: { ...d.usuario, tema } })
    api.patch('/auth/preferencias', { tema }).catch(() => {})
  }
  return (
    <>
      <Encabezado titulo="Mi cuenta">{[usuario.nombre, usuario.institucion_nombre].filter(Boolean).join(', ')}</Encabezado>
      <div className="grid max-w-240 items-start gap-5 lg:grid-cols-[minmax(0,1.24fr)_minmax(0,1fr)]">
        <Panel titulo="Cambiar contraseña"><FormularioClave /></Panel>
        <Panel titulo="Apariencia">
          <fieldset>
            <legend className="mb-1">Cómo ver MathPro</legend>
            {(Object.keys(APARIENCIA) as Usuario['tema'][]).map((t) => <label key={t} className="flex min-h-12 cursor-pointer items-center gap-3"><input type="radio" name="tema" className="size-5.5 accent-ring" checked={usuario.tema === t} onChange={() => elegir(t)} />{APARIENCIA[t]}</label>)}
          </fieldset>
        </Panel>
      </div>
    </>
  )
}

/** Docentes y administración comparten las páginas de seguimiento; el servidor limita los datos de cada quien. */
export default function Espacio() {
  const admin = useUsuario().rol === 'administrador'
  const { data: alertas } = useDatos<{ count: number }>('/alertas?estado=pendiente&tamano=1')
  const enlaces: Enlace[] = [
    { a: '/', texto: admin ? 'Panel general' : 'Panel', icono: LayoutDashboard, corto: 'Panel' },
    { a: '/estudiantes', texto: 'Estudiantes', icono: GraduationCap, corto: 'Estudiantes' },
    { a: '/alertas', texto: 'Alertas', icono: Bell, corto: 'Alertas', aviso: alertas?.count },
    { a: '/actividades', texto: 'Actividades', icono: ClipboardCheck, corto: 'Actividades' },
    { a: '/evaluaciones', texto: 'Evaluaciones', icono: Award },
    { a: '/preguntas', texto: 'Banco de preguntas', icono: FileQuestion },
    { a: '/contenidos', texto: 'Lecciones y materiales', icono: BookOpen },
    { a: '/investigacion', texto: 'Investigación', icono: ChartNoAxesColumn },
    ...(admin
      ? [
          { a: '/usuarios', texto: 'Usuarios', icono: UsersRound },
          { a: '/organizacion', texto: 'Instituciones y secciones', icono: Building2 },
          { a: '/desempenos', texto: 'Competencias', icono: Layers },
          { a: '/parametros', texto: 'Parámetros', icono: Settings2 },
          { a: '/auditoria', texto: 'Auditoría', icono: History },
        ]
      : []),
    { a: '/cuenta', texto: 'Mi cuenta', icono: UserRound },
  ]
  return (
    <Marco enlaces={enlaces}>
      <Routes>
        <Route index element={<PanelDocente />} />
        <Route path="estudiantes" element={<Estudiantes />} />
        <Route path="estudiantes/:id" element={<Ficha />} />
        <Route path="alertas" element={<Alertas />} />
        <Route path="actividades" element={<Actividades />} />
        <Route path="evaluaciones" element={<Evaluaciones />} />
        <Route path="evaluaciones/aplicaciones/:id" element={<Resultados />} />
        <Route path="evaluaciones/:id" element={<Instrumento />} />
        <Route path="intentos/:id" element={<Intento />} />
        <Route path="preguntas" element={<Preguntas />} />
        <Route path="preguntas/:id" element={<EditorPregunta />} />
        <Route path="contenidos" element={<Contenidos />} />
        <Route path="contenidos/:id" element={<LeccionPersonal />} />
        <Route path="investigacion" element={<Investigacion />} />
        {admin && (
          <>
            <Route path="usuarios" element={<Usuarios />} />
            <Route path="organizacion" element={<Organizacion />} />
            <Route path="desempenos" element={<Desempenos />} />
            <Route path="parametros" element={<Parametros />} />
            <Route path="auditoria" element={<Auditoria />} />
          </>
        )}
        <Route path="cuenta" element={<Cuenta />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Marco>
  )
}
