import { createFileRoute } from '@tanstack/react-router'
import MallaApp from '@/components/malla/MallaApp'
import { carreraInternacional } from '@/data/internacionales'

export const Route = createFileRoute('/internacional/malla')({
  head: () => ({
    meta: [
      { title: `Malla Curricular - ${carreraInternacional.nombre}` },
      {
        name: 'description',
        content: `Malla curricular interactiva y prerrequisitos para ${carreraInternacional.nombre}`,
      },
    ],
  }),
  component: InternacionalMallaPage,
})

function InternacionalMallaPage() {
  return <MallaApp carrera={carreraInternacional} />
}
