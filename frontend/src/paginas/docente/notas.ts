/** Qué hace cada control, por el texto que se ve en pantalla. `notas.test.ts` avisa si ese texto cambia o desaparece. */
export const NOTAS: Record<string, string> = {
  // Menú
  Panel: 'Resumen de tu salón: quién necesita apoyo, alertas y avance.',
  Estudiantes: 'Lista de tus estudiantes. Toca un nombre para ver su ficha completa.',
  Alertas: 'Avisos automáticos: quién no ingresa, no practica o tiene dificultades, y qué puedes hacer. El número son las pendientes.',
  Actividades: 'Asigna lecciones o prácticas con fecha límite y mira quién las terminó.',
  'Clase en vivo': 'Tu salón resuelve a la vez, solo o por equipos, y tú ves quién necesita ayuda.',
  Evaluaciones: 'Crea exámenes, prográmalos para una sección y revisa sus resultados.',
  'Banco de preguntas': 'Todas las preguntas. Búscalas, créalas, genéralas y apruébalas antes de usarlas.',
  'Lecciones y materiales': 'Revisa las lecciones y agrega videos, archivos PDF o imágenes para tus estudiantes.',
  Investigación: 'Estadísticas de pretest y postest, y descarga de datos sin nombres.',
  'Mi cuenta': 'Cambia tu contraseña y elige el modo claro u oscuro.',
  // Filtros
  Sección: 'Muestra solo una de tus secciones.',
  Competencia: 'Muestra solo una de las cuatro competencias de Matemática.',
  Desempeño: 'Cada uno de los 20 temas que se miden, como C1.1 o C3.2.',
  Nivel: 'Inicial, en proceso, logrado o destacado, según el dominio.',
  'Más filtros': 'Abre más opciones: nivel, desempeño, periodo, fechas y otras.',
  'Quitar filtros': 'Borra los filtros y vuelve a mostrar todo.',
  Buscar: 'Escribe una parte de lo que buscas y la lista cambia.',
  'Ordenar por': 'Cambia el orden de la lista.',
  // Descargas
  'Reporte PDF': 'Descarga un informe del grupo, con los filtros que elegiste, para imprimir o enviar.',
  Excel: 'Descarga los datos en una hoja de cálculo.',
  'Resumen semanal': 'Descarga una hoja para imprimir: qué hacer, quién necesita apoyo y espacio para tus notas. Elige antes una sección.',
  // Panel
  'Necesitan apoyo': 'Estudiantes que conviene atender primero. Tócalo para ver quiénes son.',
  'Alertas pendientes': 'Avisos que todavía no atendiste.',
  'Qué hacer hoy': 'Hasta tres tareas, primero la más urgente. Cada una desaparece cuando la atiendes.',
  'Dominio promedio': 'Cuánto dominan los temas, de 0 a 20, según sus respuestas en la práctica.',
  'Estudiantes activos': 'Cuántos ingresaron en los últimos días.',
  'Actividades hechas': 'Porcentaje de lo que asignaste que ya terminaron.',
  'Tiempo promedio': 'Tiempo de estudio dentro de MathPro, por estudiante.',
  'Estudiantes por nivel': 'Cuántos estudiantes hay en cada nivel, según su dominio promedio.',
  'Desempeños con más dificultad': 'Los temas donde el grupo tiene el dominio más bajo. Sirven para decidir qué repasar en clase.',
  'Formar grupos de apoyo': 'Reúne a quienes están en nivel inicial en el mismo tema, para asignarles la misma actividad.',
  'Dominio por estudiante y desempeño': 'Cada fila es un estudiante y cada columna, un tema. El número es su dominio, de 0 a 20.',
  'Exámenes y evolución': 'Compara el examen de entrada con el de salida y muestra el avance por semana.',
  'Promedio del pretest': 'Nota media del examen de entrada, de 0 a 20.',
  'Promedio del postest': 'Nota media del examen de salida, de 0 a 20.',
  'Mejora promedio': 'Puntos que subió la nota entre el pretest y el postest, solo de quienes rindieron ambos.',
  'Errores de la semana': 'La IA resume los errores más comunes de los últimos 7 días y qué repasar.',
  // Estudiantes
  'Agregar estudiante': 'Registra a un estudiante en tu sección. Su código y su clave se crean solos.',
  'Importar lista': 'Registra a toda una sección desde un archivo de Excel.',
  // Alertas y ficha
  Prioridad: 'Qué tan urgente es la alerta.',
  Anotar: 'Escribe qué hiciste y marca la alerta en seguimiento o atendida.',
  'Asignar refuerzo': 'Abre una actividad ya preparada para este estudiante y este tema.',
  'Ver ficha': 'Abre todo lo que se sabe de este estudiante.',
  'Agregar WhatsApp': 'Registra el número del apoderado para poder comunicarte.',
  'WhatsApp del apoderado': 'Abre el chat con el apoderado. MathPro no envía mensajes por su cuenta.',
  'Redactar mensaje': 'La IA escribe un mensaje para el apoderado. Tú lo corriges y lo envías.',
  'Informe para la familia': 'Una hoja sencilla para el apoderado, lista para enviar por WhatsApp.',
  'Resumen con IA': 'La IA explica cómo va, en qué falla y qué conviene reforzar.',
  'Restablecer clave': 'Crea una clave temporal si el estudiante olvidó la suya.',
  'Asignar actividad': 'Envía una lección o práctica con fecha límite.',
  Priorizar: 'Elige qué temas van primero en la ruta de este estudiante.',
  'Orden automático': 'MathPro vuelve a ordenar la ruta según sus resultados.',
  'Indicar otra': 'Cambia la recomendación automática por la tuya.',
  'Desempeños en nivel inicial': 'Cuántos temas tiene todavía en el nivel más bajo.',
  'Último ingreso': 'La última vez que entró a MathPro.',
  'Al primer intento': 'Ejercicios que resolvió bien en su primer intento.',
  'Resueltos con ayuda': 'Ejercicios que logró usando pistas.',
  'Progreso general': 'Cuánto le falta al estudiante para llegar al nivel Logrado.',
  Observaciones: 'Tus notas sobre el estudiante. Solo las ve el personal docente.',
  'Ruta de aprendizaje': 'El orden en que el estudiante trabaja sus temas.',
  'Cómo resuelve': 'Cada ejercicio con sus respuestas y el paso donde se equivocó.',
  Pretest: 'Examen de entrada, antes de estudiar.',
  Postest: 'Examen de salida, para comparar con el de entrada.',
  'Dominio actual': 'Cuánto domina hoy, según sus prácticas.',
  // Actividades y grupos
  'Fecha límite': 'Último día para completar la actividad.',
  'Ver estudiantes': 'Muestra quién terminó y quién falta.',
  'Preparar clase': 'La IA arma una sesión de 45 minutos y una ficha de 5 ejercicios para imprimir.',
  // Clase en vivo
  'MathPro los mezcla': 'Arma equipos de 3 o 4 con quienes van mejor y quienes necesitan apoyo.',
  'Los elijo yo': 'Empieza sin equipos para que elijas tú, por ejemplo por afinidad.',
  'Repetir los de la última clase': 'Usa los mismos equipos de la clase anterior.',
  'Empezar clase': 'Avisa a los estudiantes presentes. Desde ese momento pueden resolver.',
  Pausar: 'Cubre la pantalla de tus estudiantes para que te miren. No se pierde nada.',
  'Pregunta de salida': 'Tres ejercicios individuales y sin pistas para saber qué se llevan. Cuenta para el dominio.',
  'El error de hoy': 'Los errores más repetidos, sin nombres, listos para proyectar.',
  'Terminar clase': 'Guarda las notas de 0 a 20. Después puedes corregirlas.',
  'Dejar tarea': 'Asigna una práctica del mismo tema a toda la sección.',
  'Notas en Excel': 'Descarga las notas de todas las clases de la sección.',
  // Evaluaciones
  'Crear evaluación': 'Arma tu propio examen en tres pasos: temas, preguntas y programación.',
  Programar: 'Elige la sección, las fechas, la duración y los intentos.',
  Habilitada: 'Si está marcada, los estudiantes pueden rendirla dentro de sus fechas.',
  Resultados: 'Notas de cada estudiante y sus respuestas.',
  'Mezclar el orden de preguntas y alternativas': 'Todos reciben las mismas preguntas, pero en distinto orden, para dificultar la copia.',
  // Banco y materiales
  'Crear pregunta': 'Escribe una pregunta desde cero, con su solución.',
  'Generar preguntas': 'Crea varias preguntas de un tema. Quedan pendientes hasta que las revises.',
  'Desde una foto': 'La IA copia hasta 5 preguntas de una foto de tu libro o examen.',
  'Cambiar con IA': 'Crea otra pregunta más fácil, más difícil o distinta. La original no cambia.',
  'Crear mi versión': 'Copia la pregunta para tu institución, así puedes editarla.',
  'Elegir las de esta página': 'Marca todas las preguntas visibles para aprobarlas juntas.',
  Aprobar: 'Confirma que la revisaste y que está lista para tus estudiantes.',
  Observar: 'Señala que algo debe corregirse y explica qué.',
  Dificultad: 'Básica, intermedia o avanzada.',
  Banco: 'Para qué se usa la pregunta: práctica, tus evaluaciones o un examen oficial.',
  'Agregar material': 'Sube un archivo o pega el enlace de un video.',
}

export const PAGINAS: { ruta: string; titulo: string; texto: string; pasos: string[] }[] = [
  { ruta: '/estudiantes/', titulo: 'Ficha del estudiante', texto: 'Todo sobre una persona: qué domina, en qué se equivoca y qué hiciste.', pasos: ['Empieza por «Resumen».', 'Abre «Cómo resuelve» para ver el paso donde falla.', 'Usa «Asignar actividad» para reforzar.'] },
  { ruta: '/estudiantes', titulo: 'Estudiantes', texto: 'Tu lista completa, con el avance de cada uno.', pasos: ['Elige tu sección.', 'En «Mostrar», elige «Necesitan apoyo» para ver a quién atender primero.', 'Toca un nombre para abrir su ficha.'] },
  { ruta: '/alertas', titulo: 'Alertas', texto: 'MathPro te avisa cuando alguien necesita atención.', pasos: ['Empieza por el primer estudiante: es el más urgente.', 'Asigna un refuerzo o escribe al apoderado.', 'Toca «Anotar» para dejar constancia.'] },
  { ruta: '/actividades/grupos', titulo: 'Grupos de apoyo', texto: 'Estudiantes que necesitan reforzar el mismo tema.', pasos: ['Elige un grupo.', 'Desmarca a quien no corresponda.', 'Asigna la misma actividad a todos.'] },
  { ruta: '/actividades', titulo: 'Actividades', texto: 'Las tareas que asignaste y quién las terminó.', pasos: ['En «Asignar actividad», elige la sección y el tema.', 'Pon una fecha límite.', 'Se marca sola cuando el estudiante termina.'] },
  { ruta: '/clases', titulo: 'Clase en vivo', texto: 'Trabaja un tema con todo el salón a la vez.', pasos: ['Elige la sección, el tema y si trabajarán por equipos.', 'Desmarca a quien faltó y toca «Empezar clase».', 'Acércate primero a las tarjetas de arriba.', 'Al final toca «Terminar clase»: las notas se guardan solas.'] },
  { ruta: '/evaluaciones', titulo: 'Evaluaciones', texto: 'Exámenes de entrada y de salida, y los que tú crees.', pasos: ['Toca «Crear evaluación»: eliges los temas y MathPro propone las preguntas.', 'Para una que ya existe, toca «Programar».', 'Después del examen, abre «Resultados».'] },
  { ruta: '/preguntas', titulo: 'Banco de preguntas', texto: 'Las preguntas que puedes usar en tus evaluaciones.', pasos: ['Búscalas por tema o por palabras.', 'Crea o genera las que te falten.', 'Léelas y apruébalas antes de usarlas.'] },
  { ruta: '/contenidos', titulo: 'Lecciones y materiales', texto: 'Lo que leen y miran tus estudiantes.', pasos: ['Revisa una lección y apruébala u obsérvala.', 'Con «Agregar material» sumas videos o archivos.'] },
  { ruta: '/investigacion', titulo: 'Investigación', texto: 'Estadísticas para comparar la entrada y la salida.', pasos: ['Elige el grupo en los filtros.', 'Descarga los datos: salen sin nombres.'] },
  { ruta: '/intentos', titulo: 'Respuestas de un examen', texto: 'Lo que respondió un estudiante en cada pregunta.', pasos: ['Compara su respuesta con la correcta.'] },
  { ruta: '/cuenta', titulo: 'Mi cuenta', texto: 'Tu contraseña y la apariencia de MathPro.', pasos: ['Elige una contraseña que solo tú conozcas.'] },
  { ruta: '/', titulo: 'Panel', texto: 'Lo primero que conviene mirar cada día.', pasos: ['Empieza por «Qué hacer hoy».', 'Revisa quiénes necesitan apoyo.', 'Mira qué temas cuestan más, para tu próxima clase.'] },
]
export const paginaDe = (ruta: string) => PAGINAS.find((p) => (p.ruta === '/' ? true : ruta.startsWith(p.ruta)))!

/** `claves`: otras palabras con que alguien lo buscaría. */
export const TAREAS: { titulo: string; como: string; a: string; claves?: string }[] = [
  { titulo: 'Ver quién necesita ayuda', como: 'Abre la lista con el filtro «Necesitan apoyo».', a: '/estudiantes?apoyo=1', claves: 'refuerzo bajo riesgo dificultad mal' },
  { titulo: 'Registrar a mis estudiantes', como: 'Toca «Agregar estudiante», o «Importar lista» si tienes un Excel.', a: '/estudiantes', claves: 'crear alumno nuevo matricular cuenta usuario codigo' },
  { titulo: 'Dejar una tarea a mi salón', como: 'En «Asignar actividad», elige la sección, el tema y la fecha límite.', a: '/actividades', claves: 'asignar actividad practica leccion' },
  { titulo: 'Reforzar a varios con el mismo problema', como: 'Elige un grupo y asígnales la misma actividad.', a: '/actividades/grupos', claves: 'grupos apoyo tarea' },
  { titulo: 'Dar una clase con celulares', como: 'Elige la sección y el tema, marca la asistencia y toca «Empezar clase».', a: '/clases', claves: 'vivo equipos grupos asistencia nota salon' },
  { titulo: 'Crear un examen', como: 'Toca «Crear evaluación», elige los temas, revisa las preguntas y ponle fecha.', a: '/evaluaciones', claves: 'evaluacion prueba control' },
  { titulo: 'Abrir el examen de salida', como: 'En «Programadas por sección», marca «Habilitada» en la fila del postest.', a: '/evaluaciones', claves: 'postest habilitar activar pretest' },
  { titulo: 'Ver las notas de un examen', como: 'Toca «Resultados» en la fila de la evaluación.', a: '/evaluaciones', claves: 'resultados calificaciones respuestas' },
  { titulo: 'Crear preguntas rápido', como: 'Toca «Generar preguntas», elige el tema y cuántas quieres. Luego revísalas.', a: '/preguntas', claves: 'banco ia plantillas foto generar' },
  { titulo: 'Enviar un informe a la familia', como: 'Entra a la ficha del estudiante y toca «Informe para la familia».', a: '/estudiantes', claves: 'apoderado padres madre reporte pdf whatsapp' },
  { titulo: 'Escribir al apoderado', como: 'Entra a la ficha del estudiante y busca «WhatsApp del apoderado».', a: '/estudiantes', claves: 'padre madre familia tutor mensaje celular whatsapp' },
  { titulo: 'Saber quién no está ingresando', como: 'Las alertas muestran a quien lleva días sin ingresar o sin practicar.', a: '/alertas?estado=pendiente', claves: 'inactivo falta conexion' },
  { titulo: 'Dar una clave nueva a un estudiante', como: 'Entra a su ficha y toca «Restablecer clave».', a: '/estudiantes', claves: 'contraseña olvido acceso usuario' },
  { titulo: 'Ver en qué se equivoca un estudiante', como: 'En su ficha, abre la pestaña «Cómo resuelve».', a: '/estudiantes', claves: 'errores pasos procedimiento' },
  { titulo: 'Imprimir un resumen de mi salón', como: 'Elige tu sección en el Panel y toca «Resumen semanal».', a: '/', claves: 'reporte pdf excel descargar informe' },
  { titulo: 'Agregar un video o un PDF', como: 'Toca «Agregar material» y pega el enlace o sube el archivo.', a: '/contenidos', claves: 'material leccion archivo youtube' },
  { titulo: 'Cambiar mi contraseña', como: 'Escribe la actual y la nueva.', a: '/cuenta', claves: 'clave seguridad oscuro' },
]

const simple = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
/** Tareas que contienen todas las palabras escritas, sin importar tildes ni orden. */
export function buscarTareas(texto: string) {
  const palabras = simple(texto).split(/\s+/).filter(Boolean)
  return TAREAS.filter((t) => { const todo = simple(`${t.titulo} ${t.como} ${t.claves ?? ''}`); return palabras.every((p) => todo.includes(p)) })
}

const limpio = (s: string | null | undefined) => (s ?? '').replace(/\s*\(\d+\)$|(: )?\d+$/, '').trim()
const nota = (s: string | null | undefined) => (Object.hasOwn(NOTAS, limpio(s)) ? NOTAS[limpio(s)] : undefined)

/** Nota del control que está bajo el cursor. Sube pocos niveles y se detiene en el primer control: así nunca muestra la nota del vecino. */
export function notaDe(origen: Element): { el: Element; texto: string } | null {
  let el: Element | null = origen
  for (let i = 0; el && i < 5; i++, el = el.parentElement) {
    const primero = el.firstElementChild
    const texto = nota(el.getAttribute('aria-label')) ?? nota(el.textContent) ?? (primero?.matches('p, label, span, dt') ? nota(primero.textContent) : undefined)
    if (texto) {
      // La nota se apoya en el control o el recuadro completo, para no tapar su cifra.
      const caja = el.closest('button, a, th') ?? (el.matches('p:first-child, span:first-child') ? el.parentElement! : el)
      return { el: caja, texto }
    }
    if (el.matches('button, a, th, td, li, tr, section, nav, main')) return null
  }
  return null
}
