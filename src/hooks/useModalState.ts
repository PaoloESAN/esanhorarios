import { useCallback, useState } from 'react';

/** Estado mínimo para overlays controlados, sin cargar toda la librería visual. */
export function useModalState() {
  const [isOpen, setIsOpen] = useState(false);
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  return { isOpen, open, close };
}
