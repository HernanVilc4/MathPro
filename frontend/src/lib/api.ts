export class ErrorApi extends Error {
  estado: number
  codigo: string
  campos: Record<string, string>

  constructor(estado: number, codigo: string, mensaje: string, campos: Record<string, string> = {}) {
    super(mensaje)
    this.estado = estado
    this.codigo = codigo
    this.campos = campos
  }
}

/** Aplana los errores de validación de DRF: { contenido: { respuesta: ["..."] } } → { "contenido.respuesta": "..." } */
function aplanar(datos: unknown, ruta = ''): Record<string, string> {
  if (typeof datos === 'string') return { [ruta || 'general']: datos }
  if (Array.isArray(datos)) {
    if (datos.every((d) => typeof d === 'string')) return datos.length ? { [ruta || 'general']: datos.join(' ') } : {}
    return Object.assign({}, ...datos.map((d, i) => aplanar(d, `${ruta}.${i}`)))
  }
  if (datos && typeof datos === 'object') {
    return Object.assign({}, ...Object.entries(datos).map(([c, v]) => aplanar(v, ruta ? `${ruta}.${c}` : c)))
  }
  return {}
}

function cookie(nombre: string) {
  return document.cookie.split('; ').find((c) => c.startsWith(`${nombre}=`))?.split('=')[1] ?? ''
}

async function enviar(metodo: string, ruta: string, cuerpo?: unknown, keepalive = false) {
  const esFormulario = cuerpo instanceof FormData
  let respuesta: Response
  try {
    respuesta = await fetch(`/api${ruta}`, {
      method: metodo,
      credentials: 'same-origin',
      keepalive,
      headers: {
        Accept: 'application/json',
        ...(metodo === 'GET' ? {} : { 'X-CSRFToken': cookie('csrftoken') }),
        ...(cuerpo === undefined || esFormulario ? {} : { 'Content-Type': 'application/json' }),
      },
      body: cuerpo === undefined ? undefined : esFormulario ? cuerpo : JSON.stringify(cuerpo),
    })
  } catch {
    throw new ErrorApi(0, 'sin_conexion', 'No hay conexión con el servidor. Revisa tu internet e inténtalo otra vez.')
  }
  if (respuesta.ok) return respuesta
  const datos = await respuesta.json().catch(() => null)
  const error = respuesta.status >= 500 || !datos
    ? new ErrorApi(respuesta.status, 'servidor', 'El servidor no pudo completar la operación. Inténtalo en unos minutos.')
    : typeof datos.detail === 'string'
      ? new ErrorApi(respuesta.status, datos.codigo, datos.detail)
      : new ErrorApi(respuesta.status, 'validacion', Object.values(aplanar(datos)).join(' '), aplanar(datos))
  if (error.codigo === 'not_authenticated') window.dispatchEvent(new Event('sesion-vencida'))
  throw error
}

async function pedir<T>(metodo: string, ruta: string, cuerpo?: unknown): Promise<T> {
  const respuesta = await enviar(metodo, ruta, cuerpo)
  return respuesta.status === 204 ? (undefined as T) : respuesta.json()
}

export const api = {
  get: <T>(ruta: string) => pedir<T>('GET', ruta),
  post: <T>(ruta: string, cuerpo: unknown = {}) => pedir<T>('POST', ruta, cuerpo),
  put: <T>(ruta: string, cuerpo: unknown) => pedir<T>('PUT', ruta, cuerpo),
  patch: <T>(ruta: string, cuerpo: unknown) => pedir<T>('PATCH', ruta, cuerpo),
  borrar: <T>(ruta: string) => pedir<T>('DELETE', ruta),
  /** Envío que el navegador completa aunque se cierre la pestaña. */
  despedida: (ruta: string, cuerpo: unknown) => void enviar('POST', ruta, cuerpo, true).catch(() => {}),
}

export async function pedirArchivo(ruta: string) {
  const respuesta = await enviar('GET', ruta)
  const nombre = /filename="([^"]+)"/.exec(respuesta.headers.get('Content-Disposition') ?? '')?.[1] ?? 'mathpro'
  const datos = await respuesta.blob()
  return new File([datos], nombre, { type: datos.type })
}

export function guardarArchivo(archivo: File) {
  const enlace = document.createElement('a')
  enlace.href = URL.createObjectURL(archivo)
  enlace.download = archivo.name
  enlace.click()
  setTimeout(() => URL.revokeObjectURL(enlace.href), 10_000)
}

export const descargar = async (ruta: string) => guardarArchivo(await pedirArchivo(ruta))

export function consulta(parametros: Record<string, string | number | boolean | null | undefined>) {
  const q = new URLSearchParams()
  for (const [c, v] of Object.entries(parametros)) if (v !== undefined && v !== null && v !== '') q.set(c, String(v))
  return q.size ? `?${q}` : ''
}
