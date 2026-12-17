import { DragEvent } from 'react';
import { Table } from '@heroui/react/table';
import { diasSemana, generarHorarios } from '@/lib/horario';
import { useConfigHorario } from '@/hooks/useConfigHorario';
import CeldaAsignada from './CeldaAsignada';
import CeldaVacia from './CeldaVacia';
import { CursoItem } from '@/hooks/useCursos';
import { ColorCelda } from '@/lib/colores';
import { NotaCelda } from '@/hooks/useNotas';

const horariosDelDia = generarHorarios();

export interface TablaHorarioProps {
    horarioPersonal: Record<string, CursoItem | CursoItem[]>;
    coloresAsignados: Map<string, ColorCelda>;
    coloresActuales: ColorCelda[];
    notesCelda?: Record<string, NotaCelda>;
    notasCelda: Record<string, NotaCelda>;
    onRemover: (dia: string, horario: string, cursoId?: string) => void;
    onDragOver: (event: DragEvent<HTMLElement>) => void;
    onDrop: (event: DragEvent<HTMLElement>, dia: string, horario: string) => void;
    onAbrirNota: (key: string) => void;
    onQuitarNota: (key: string) => void;
}

/** Grilla semanal interactiva construida con los componentes accesibles de HeroUI. */
function TablaHorario({
    horarioPersonal,
    coloresAsignados,
    coloresActuales,
    notasCelda,
    onRemover,
    onDragOver,
    onDrop,
    onAbrirNota,
    onQuitarNota,
}: TablaHorarioProps) {
    const { config } = useConfigHorario();

    const getClases = (key: string): CursoItem[] => {
        const val = horarioPersonal[key];
        if (!val) return [];
        return Array.isArray(val) ? val : [val];
    };

    let filasVisibles = horariosDelDia;
    if (config.ocultarFilasVacias) {
        let ultimaFilaOcupada = -1;
        for (let i = horariosDelDia.length - 1; i >= 0; i--) {
            const horario = horariosDelDia[i];
            const tieneAlgo = diasSemana.some((dia) => {
                const key = `${dia}-${horario}`;
                return getClases(key).length > 0 || notasCelda[key];
            });
            if (tieneAlgo) {
                ultimaFilaOcupada = i;
                break;
            }
        }
        const corte = Math.max(ultimaFilaOcupada + 1, 6);
        filasVisibles = horariosDelDia.slice(0, Math.min(corte, horariosDelDia.length));
    }

    const fondoImagen = config.imagenFondo;
    const opacidad = (config.opacidadFondo ?? 35) / 100;
    const tieneFondo = !!fondoImagen;

    return (
        <div id="tabla-horario" className="relative min-w-0">
            {fondoImagen && (
                <div
                    className="pointer-events-none absolute inset-0 z-0 rounded-2xl"
                    style={{
                        backgroundImage: `url(${fondoImagen})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        backgroundRepeat: 'no-repeat',
                        opacity: opacidad,
                    }}
                />
            )}
            <Table
                variant="primary"
                className="horario-table relative z-[1] rounded-2xl border border-divider/70 bg-surface-secondary/70 p-1 shadow-sm"
            >
                <Table.ScrollContainer className="rounded-xl">
                    <Table.Content
                        aria-label="Horario semanal"
                        className={`horario-table-content w-full min-w-[720px] table-fixed md:min-w-[900px] ${tieneFondo ? 'bg-transparent' : ''}`}
                    >
                        <Table.Header className="horario-table-header">
                            <Table.Column
                                isRowHeader
                                id="hora"
                                className="horario-hour-column w-24 text-center md:w-28"
                            >
                                <span className="inline-flex items-center justify-center gap-1.5">Hora</span>
                            </Table.Column>
                            {diasSemana.map((dia) => (
                                <Table.Column key={dia} id={dia} className="text-center">
                                    <span className="block md:hidden">{dia.substring(0, 3)}</span>
                                    <span className="hidden md:block">{dia}</span>
                                </Table.Column>
                            ))}
                        </Table.Header>
                        <Table.Body>
                            {filasVisibles.map((horario) => (
                                <Table.Row key={horario} id={horario} className="horario-table-row">
                                    <Table.Cell className="horario-hour-cell w-24 p-1 text-center md:w-28 md:p-2">
                                        <span className="block text-[11px] font-semibold tracking-tight text-foreground md:hidden">
                                            {horario.split('-')[0]}
                                        </span>
                                        <span className="hidden text-xs font-semibold tracking-tight text-foreground md:block">
                                            {horario}
                                        </span>
                                    </Table.Cell>
                                    {diasSemana.map((dia) => {
                                        const key = `${dia}-${horario}`;
                                        const clases = getClases(key);
                                        const nota = notasCelda[key];

                                        return (
                                            <Table.Cell
                                                key={key}
                                                className="horario-cell h-11 p-0.5 align-middle md:h-14 md:p-1"
                                                {...{ onDragOver, onDrop: (event: DragEvent<HTMLElement>) => onDrop(event, dia, horario) } as any}
                                            >
                                                {clases.length > 0 ? (
                                                    <div className={`flex h-full w-full flex-col justify-stretch gap-0.5 ${clases.length > 1 ? 'max-h-24 overflow-y-auto md:max-h-32' : ''}`}>
                                                        {clases.map((clase) => (
                                                            <CeldaAsignada
                                                                key={clase.id}
                                                                clase={clase}
                                                                color={coloresAsignados.get(clase.id) ?? coloresActuales[0]}
                                                                onRemover={() => onRemover(dia, horario, clase.id)}
                                                                esConflicto={clases.length > 1}
                                                            />
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <CeldaVacia
                                                        nota={nota}
                                                        onAbrirNota={() => onAbrirNota(key)}
                                                        onEditarNota={() => onAbrirNota(key)}
                                                        onQuitarNota={() => onQuitarNota(key)}
                                                    />
                                                )}
                                            </Table.Cell>
                                        );
                                    })}
                                </Table.Row>
                            ))}
                        </Table.Body>
                    </Table.Content>
                </Table.ScrollContainer>
            </Table>
        </div>
    );
}

export default TablaHorario;
