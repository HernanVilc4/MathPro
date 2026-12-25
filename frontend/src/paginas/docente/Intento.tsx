import { useParams } from 'react-router'

import { Volver } from '@/comun/bloques'
import { Datos } from '@/comun/estados'
import { useDatos } from '@/lib/datos'
import type { Resultado } from '@/lib/tipos'
import { VerResultado } from '../estudiante/Resultado'

export default function Intento() {
  const { id } = useParams()
  const consulta = useDatos<Resultado & { nombre: string; estudiante: number }>(`/intentos/${id}/detalle`)
  return (
    <Datos consulta={consulta}>
      {(r) => (
        <>
          <Volver a={`/estudiantes/${r.estudiante}`}>Ficha de {r.nombre}</Volver>
          <VerResultado r={r} nombre={r.nombre} />
        </>
      )}
    </Datos>
  )
}
