import { ColorArea } from '@heroui/react/color-area';
import { ColorField } from '@heroui/react/color-field';
import { ColorSlider } from '@heroui/react/color-slider';

interface SelectorColorNotaAvanzadoProps {
  color: any;
  onChange: (color: any) => void;
  textColorChoice: string;
  onTextColorChange: (color: string) => void;
  previewText: string;
}

export default function SelectorColorNotaAvanzado({ color, onChange, previewText }: SelectorColorNotaAvanzadoProps) {
  return (
    <div className="flex w-full flex-col gap-4 sm:flex-row sm:items-start">
      <div className="flex flex-col gap-3">
        <ColorArea
          colorSpace="hsb"
          xChannel="saturation"
          yChannel="brightness"
          value={color}
          onChange={onChange}
          className="h-[200px] w-full max-w-[220px] rounded sm:w-[200px] sm:shrink-0"
        >
          <ColorArea.Thumb />
        </ColorArea>
        <ColorSlider
          channel="hue"
          colorSpace="hsb"
          className="w-full max-w-[220px]"
          value={color}
          onChange={onChange}
        >
          <ColorSlider.Track>
            <ColorSlider.Thumb />
          </ColorSlider.Track>
        </ColorSlider>
      </div>
      <ColorField name="color" value={color} onChange={onChange} className="min-w-0 flex-1">
        <ColorField.Group className="w-full rounded border border-divider bg-surface-secondary px-2 py-1">
          <ColorField.Input className="w-full min-w-0 text-sm outline-none" />
        </ColorField.Group>
      </ColorField>
      <span className="sr-only">{previewText}</span>
    </div>
  );
}
