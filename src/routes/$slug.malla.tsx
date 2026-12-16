import { createFileRoute, notFound } from '@tanstack/react-router'
import MallaApp from '@/components/malla/MallaApp'
import { getCarrera } from '@/data'

export const Route = createFileRoute('/$slug/malla')({
  loader: ({ params }) => {
    const carrera = getCarrera(params.slug)
    if (!carrera) throw notFound()
    return carrera
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `Malla Curricular - ${loaderData.nombre}` },
          {
            name: 'description',
            content: `Malla curricular interactiva y prerrequisitos para ${loaderData.nombre}`,
          },
        ]
      : [{ title: 'Malla no encontrada' }],
  }),
  component: MallaPage,
})

function MallaPage() {
  const carrera = Route.useLoaderData()
  return <MallaApp carrera={carrera} />
}
