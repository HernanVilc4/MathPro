import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { Button } from '@/components/ui/button'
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
          <Button asChild variant="link" className="mb-2 px-0"><Link to={`/estudiantes/${r.estudiante}`}><ArrowLeft /> Ficha de {r.nombre}</Link></Button>
          <VerResultado r={r} nombre={r.nombre} />
        </>
      )}
    </Datos>
  )
}
