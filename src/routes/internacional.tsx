import { createFileRoute, Outlet, useRouterState } from '@tanstack/react-router'
import InternacionalApp from '@/features/internacional/InternacionalApp'

export const Route = createFileRoute('/internacional')({
  validateSearch: (search: Record<string, unknown>) => ({
    from: typeof search.from === 'string' ? search.from : undefined,
  }),
  head: () => ({
    meta: [
      { title: 'Electivos Internacionales - Horarios ESAN' },
      {
        name: 'description',
        content: 'Generador y planificador de horarios para Electivos Internacionales de ESAN.',
      },
    ],
  }),
  component: InternacionalPage,
})

function InternacionalPage() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  return pathname === '/internacional' ? <InternacionalApp /> : <Outlet />
}
