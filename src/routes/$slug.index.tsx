import { createFileRoute, notFound } from '@tanstack/react-router'
import { getCarrera } from '@/data'
import HorarioApp from '@/features/horario/HorarioApp'

export const Route = createFileRoute('/$slug/')({
  loader: ({ params }) => {
    const carrera = getCarrera(params.slug)
    if (!carrera) throw notFound()
    return carrera
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `Horarios - ${loaderData.nombre}` },
          {
            name: 'description',
            content: `Creador de horarios para ${loaderData.nombre}`,
          },
        ]
      : [{ title: 'No encontrado' }],
  }),
  component: CarreraPage,
})

function CarreraPage() {
  const carrera = Route.useLoaderData()
  return <HorarioApp carrera={carrera} />
}
