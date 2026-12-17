import { Button } from '@heroui/react/button';
import type { ColorFormat } from '@heroui/react';

const COLORES = ['#fde68a', '#bfdbfe', '#bbf7d0', '#fecaca', '#e9d5ff', '#e5e7eb'];

export interface SelectorColorNotaProps {
  color: { toString: (format?: 'css' | ColorFormat) => string };
  onChange: (color: unknown) => void;
  textColorChoice: string;
  onTextColorChange: (color: string) => void;
  previewText: string;
  mostrarAvanzado: boolean;
  onMostrarAvanzado: () => void;
}

export default function SelectorColorNota({
  color,
  onChange,
  textColorChoice,
  onTextColorChange,
  previewText,
  mostrarAvanzado,
  onMostrarAvanzado,
}: SelectorColorNotaProps) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {COLORES.map((hex) => (
          <button
            key={hex}
            type="button"
            title={`Color ${hex}`}
            aria-label={`Color ${hex}`}
            onClick={() => onChange(hex)}
            className="size-8 rounded-lg border border-divider shadow-sm transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-focus"
            style={{ backgroundColor: hex }}
          />
        ))}
        {!mostrarAvanzado && (
          <Button size="sm" variant="tertiary" onPress={onMostrarAvanzado}>
            Personalizado
          </Button>
        )}
      </div>
      <div
        className="flex h-12 w-full items-center justify-center overflow-hidden break-words rounded border border-divider px-2 text-center text-xs font-medium"
        style={{ backgroundColor: color.toString('css'), color: textColorChoice }}
        title={previewText}
      >
        {previewText}
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-foreground-500">Texto:</span>
        <button
          type="button"
          className={`size-8 rounded border ${textColorChoice === '#000000' ? 'border-accent ring-2 ring-accent' : 'border-divider'} bg-black`}
          title="Texto negro"
          aria-label="Texto negro"
          onClick={() => onTextColorChange('#000000')}
        />
        <button
          type="button"
          className={`size-8 rounded border ${textColorChoice === '#ffffff' ? 'border-accent ring-2 ring-accent' : 'border-divider'} bg-white`}
          title="Texto blanco"
          aria-label="Texto blanco"
          onClick={() => onTextColorChange('#ffffff')}
        />
      </div>
    </div>
  );
}
