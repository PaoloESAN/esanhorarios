import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { generarImagenHorario } from "@/lib/compartir";
import { useCarrera } from "@/features/horario/CarreraContext";
import { useConfigHorario } from "@/hooks/useConfigHorario";
import type { CursoItem } from "@/hooks/useCursos";
import type { NotaCelda } from "@/hooks/useNotas";
import type { ColorCelda } from "@/lib/colores";

export interface UseCompartirParams {
  horarioActivo: number;
  resolvedTheme: string;
  horarioPersonal: Record<string, CursoItem | CursoItem[]>;
  coloresAsignados: Map<string, ColorCelda>;
  coloresActuales: ColorCelda[];
  notasCelda: Record<string, NotaCelda>;
  onAbrirModal?: () => void;
  setMensajeModal?: (msg: string) => void;
  onExito?: () => void;
  onError?: () => void;
}

interface CacheEntry {
  key: string;
  blob: Blob;
  url: string;
}

const preloadHtml2Canvas = () => import("html2canvas-pro");

function crearCacheKey({
  slug,
  horarioActivo,
  resolvedTheme,
  horarioPersonal,
  coloresAsignados,
  coloresActuales,
  notasCelda,
  config,
  isMobile,
  devicePixelRatio,
}: {
  slug: string;
  horarioActivo: number;
  resolvedTheme: string;
  horarioPersonal: Record<string, CursoItem | CursoItem[]>;
  coloresAsignados: Map<string, ColorCelda>;
  coloresActuales: ColorCelda[];
  notasCelda: Record<string, NotaCelda>;
  config: unknown;
  isMobile: boolean;
  devicePixelRatio: number;
}) {
  const ordenar = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(ordenar);
    if (value && typeof value === "object") {
      return Object.fromEntries(
        Object.entries(value as Record<string, unknown>)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([key, item]) => [key, ordenar(item)]),
      );
    }
    return value;
  };

  return JSON.stringify({
    version: 1,
    slug,
    horarioActivo,
    resolvedTheme,
    horarioPersonal: ordenar(horarioPersonal),
    coloresAsignados: ordenar(Object.fromEntries(coloresAsignados)),
    coloresActuales,
    notasCelda: ordenar(notasCelda),
    config: ordenar(config),
    isMobile,
    devicePixelRatio,
  });
}

/**
 * Genera y cachea la imagen del horario por contenido y configuración.
 * Mantiene una imagen vigente por horario y otra en proceso para evitar
 * exportaciones repetidas o carreras entre solicitudes.
 */
export function useCompartir({
  horarioActivo,
  resolvedTheme,
  horarioPersonal,
  coloresAsignados,
  coloresActuales,
  notasCelda,
  onAbrirModal,
  setMensajeModal,
  onExito,
  onError,
}: UseCompartirParams) {
  const { slug } = useCarrera();
  const { config } = useConfigHorario();
  const [shareDataUrl, setShareDataUrl] = useState<string | null>(null);
  const [shareBlob, setShareBlob] = useState<Blob | null>(null);
  const [shareFilename, setShareFilename] = useState("mi-horario.png");
  const cacheRef = useRef<Map<string, CacheEntry>>(new Map());
  const inFlightRef = useRef<Map<string, Promise<Blob | null>>>(new Map());
  const mountedRef = useRef(true);
  const idleCallbackRef = useRef<number | null>(null);

  const isMobile =
    typeof window !== "undefined" &&
    window.matchMedia("(max-width: 768px)").matches;
  const devicePixelRatio =
    typeof window === "undefined" ? 1 : window.devicePixelRatio;
  const cacheKey = useMemo(() => crearCacheKey({
    slug,
    horarioActivo,
    resolvedTheme,
    horarioPersonal,
    coloresAsignados,
    coloresActuales,
    notasCelda,
    config,
    isMobile,
    devicePixelRatio,
  }), [
    slug,
    horarioActivo,
    resolvedTheme,
    horarioPersonal,
    coloresAsignados,
    coloresActuales,
    notasCelda,
    config,
    isMobile,
    devicePixelRatio,
  ]);

  const mostrarImagen = (entry: CacheEntry) => {
    if (!mountedRef.current) return;
    setShareBlob(entry.blob);
    setShareDataUrl(entry.url);
  };

  const generarYGuardar = useCallback(async (key: string): Promise<Blob | null> => {
    const existente = inFlightRef.current.get(key);
    if (existente) return existente;

    const promesa = generarImagenHorario({ tema: resolvedTheme })
      .then((blob) => {
        if (blob && !cacheRef.current.has(key)) {
          cacheRef.current.set(key, {
            key,
            blob,
            url: URL.createObjectURL(blob),
          });
        }
        return blob;
      })
      .finally(() => {
        inFlightRef.current.delete(key);
      });

    inFlightRef.current.set(key, promesa);
    return promesa;
  }, [resolvedTheme]);

  useEffect(() => {
    mountedRef.current = true;
    const cache = cacheRef.current;
    void preloadHtml2Canvas();
    return () => {
      mountedRef.current = false;
      if (idleCallbackRef.current !== null) {
        if (typeof window.requestIdleCallback === 'function') {
          window.cancelIdleCallback(idleCallbackRef.current);
        } else {
          clearTimeout(idleCallbackRef.current);
        }
      }
      for (const entry of cache.values()) {
        URL.revokeObjectURL(entry.url);
      }
      cache.clear();
    };
  }, []);

  useEffect(() => {
    if (cacheRef.current.has(cacheKey)) return;

    const generar = () => {
      idleCallbackRef.current = null;
      void generarYGuardar(cacheKey);
    };

    if (typeof window.requestIdleCallback === 'function') {
      idleCallbackRef.current = window.requestIdleCallback(generar, { timeout: 8000 });
    } else {
      idleCallbackRef.current = window.setTimeout(generar, 3000);
    }

    return () => {
      if (idleCallbackRef.current !== null) {
        if (typeof window.cancelIdleCallback === 'function') {
          window.cancelIdleCallback(idleCallbackRef.current);
        } else {
          clearTimeout(idleCallbackRef.current);
        }
        idleCallbackRef.current = null;
      }
    };
  }, [cacheKey, generarYGuardar]);

  const abrirShareModal = async () => {
    setShareFilename(`horario-${horarioActivo}.png`);
    onAbrirModal?.();

    const imagenCacheada = cacheRef.current.get(cacheKey);
    if (imagenCacheada) {
      mostrarImagen(imagenCacheada);
      return;
    }

    setShareDataUrl(null);
    setShareBlob(null);
    const imageBlob = await generarYGuardar(cacheKey);
    if (!imageBlob) {
      if (!mountedRef.current) return;
      setMensajeModal?.(
        "No se pudo generar la imagen del horario. Inténtalo nuevamente.",
      );
      onError?.();
      return;
    }

    const imagenGenerada = cacheRef.current.get(cacheKey);
    if (imagenGenerada) {
      mostrarImagen(imagenGenerada);
    }
  };

  const copiarImagen = async () => {
    if (!shareBlob) return;
    try {
      const pngBlob =
        shareBlob.type === "image/png"
          ? shareBlob
          : new Blob([await shareBlob.arrayBuffer()], { type: "image/png" });

      if (navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([
          new window.ClipboardItem({ "image/png": pngBlob }),
        ]);
        setMensajeModal?.("Imagen copiada al portapapeles.");
        onExito?.();
      } else {
        setMensajeModal?.(
          "Tu dispositivo no permite copiar la imagen directamente. Mantén presionada la imagen de arriba para copiarla.",
        );
        onError?.();
      }
    } catch (e) {
      console.error("Fallo al copiar la imagen", e);
      setMensajeModal?.(
        "Tu dispositivo no permite copiar la imagen directamente. Mantén presionada la imagen de arriba para copiarla.",
      );
      onError?.();
    }
  };

  const descargarImagen = () => {
    if (!shareDataUrl) return;
    const link = document.createElement("a");
    link.download = shareFilename;
    link.href = shareDataUrl;
    link.click();
  };

  return {
    shareDataUrl,
    shareFilename,
    abrirShareModal,
    copiarImagen,
    descargarImagen,
  };
}
