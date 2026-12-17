import { memo } from 'react';
import { Dropdown } from '@heroui/react/dropdown';
import { Label } from '@heroui/react/label';
import { useHydrated } from '@tanstack/react-router';
import { useConfigHorario } from '@/hooks/useConfigHorario';
import { NotaCelda } from '@/hooks/useNotas';

export interface CeldaVaciaProps {
    nota?: NotaCelda;
    onAbrirNota: () => void;
    onEditarNota: () => void;
    onQuitarNota: () => void;
}

/** Celda vacía o nota de texto. Las celdas vacías abren el editor directamente. */
function CeldaVacia({ nota, onAbrirNota, onEditarNota, onQuitarNota }: CeldaVaciaProps) {
    const { config } = useConfigHorario();
    const hydrated = useHydrated();
    const bgClass = config.imagenFondo
        ? 'bg-transparent hover:bg-white/10'
        : 'bg-surface hover:bg-surface-secondary';

    return (
        <div className={`relative h-full rounded border-2 border-dashed border-transparent transition-colors hover:border-accent ${bgClass}`}>
            {nota ? (
                <Dropdown>
                    <Dropdown.Trigger
                        {...{
                            variant: 'light',
                            className: 'relative flex h-full w-full min-w-0 cursor-pointer items-center justify-center overflow-hidden rounded border border-divider p-1 text-center',
                            style: { backgroundColor: nota.color, color: nota.textColor ?? '#111827' },
                            title: nota.texto,
                        } as any}
                    >
                        <span className="w-full max-w-full whitespace-normal break-words px-2 text-center text-xs leading-tight md:text-sm">
                            {nota.texto}
                        </span>
                    </Dropdown.Trigger>
                    <Dropdown.Popover className="max-w-sm">
                        <Dropdown.Menu aria-label="Opciones de nota">
                            <Dropdown.Item key="editar" id="editar" textValue="Editar texto" onPress={onEditarNota}>
                                <Label>Editar texto</Label>
                            </Dropdown.Item>
                            <Dropdown.Item key="quitar" id="quitar" textValue="Quitar texto" variant="danger" onPress={onQuitarNota}>
                                <Label>Quitar texto</Label>
                            </Dropdown.Item>
                        </Dropdown.Menu>
                    </Dropdown.Popover>
                </Dropdown>
            ) : (
                <button
                    type="button"
                    aria-label="Agregar nota"
                    title="Agregar texto"
                    disabled={!hydrated}
                    aria-busy={!hydrated}
                    onClick={onAbrirNota}
                    className="absolute inset-0 h-full min-w-0 cursor-pointer rounded p-0 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus"
                />
            )}
        </div>
    );
}

export default memo(CeldaVacia);
