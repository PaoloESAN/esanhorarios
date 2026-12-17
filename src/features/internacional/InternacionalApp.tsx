"use client";

import { lazy, Suspense, useState, useEffect } from "react";
import { useModalState } from '@/hooks/useModalState';

import AppHeader from "@/components/header/AppHeader";
import EncabezadoHorario from "@/components/header/EncabezadoHorario";
import TablaHorario from "@/components/horario/TablaHorario";
import PanelInternacional from "@/components/cursos/PanelInternacional";

import { SuccessModal, ErrorModal, ModalAgregarCurso, ModalGestionExcels } from "@/components/modales";
import ConfigDrawer from "@/components/configdrawer/ConfigDrawer";
import ModalNota from "@/components/modales/ModalNota";

const ShareModal = lazy(() => import("@/components/modales/ShareModal"));

const preloadModales = () => {
    void import("@/components/modales/ShareModal");
};

import { useHorarios } from "@/hooks/useHorarios";
import { useNotas } from "@/hooks/useNotas";
import { usePaleta } from "@/hooks/usePaleta";
import { useCursos, CursoItem } from "@/hooks/useCursos";
import { useExcel } from "@/hooks/useExcel";
import { useCompartir } from "@/hooks/useCompartir";
import { ConfigHorarioProvider } from "@/hooks/useConfigHorario";

import { CarreraProvider } from "@/features/horario/CarreraContext";
import { carreraInternacional, obtenerTurnoElectivoInternacional } from "@/data/internacionales";
import { diasSemana } from "@/lib/horario";

export default function InternacionalApp() {
    return (
        <CarreraProvider carrera={carreraInternacional}>
            <ConfigHorarioProvider>
                <InternacionalAppInner />
            </ConfigHorarioProvider>
        </CarreraProvider>
    );
}

function InternacionalAppInner() {
    useEffect(() => {
        const timer = window.setTimeout(preloadModales, 500);
        return () => window.clearTimeout(timer);
    }, []);

    const horarios = useHorarios();
    const notas = useNotas(horarios.horarioActivo);
    const paleta = usePaleta({
        cursosSeleccionados: horarios.cursosSeleccionados,
        horarioPersonal: horarios.horarioPersonal,
        setColoresAsignados: horarios.setColoresAsignados,
    });

    const [mensajeModal, setMensajeModal] = useState('');
    const [celdaSeleccionada, setCeldaSeleccionada] = useState<string | null>(null);

    const successModal = useModalState();
    const errorModal = useModalState();
    const addCourseModal = useModalState();
    const shareModal = useModalState();
    const noteModal = useModalState();
    const configDrawer = useModalState();
    const excelModal = useModalState();

    const limpiarHorario = () => {
        horarios.limpiarHorarioActual();
        notas.limpiarNotasActivas();
    };

    const excel = useExcel({
        limpiarHorarioActual: limpiarHorario,
        setMensajeModal,
        onError: errorModal.open,
    });

    const cursos = useCursos({
        horarioPersonal: horarios.horarioPersonal,
        setHorarioPersonal: horarios.setHorarioPersonal,
        cursosSeleccionados: horarios.cursosSeleccionados,
        setCursosSeleccionados: horarios.setCursosSeleccionados,
        coloresAsignados: horarios.coloresAsignados,
        setColoresAsignados: horarios.setColoresAsignados,
        coloresActuales: paleta.coloresActuales,
        obtenerHorariosPorCurso: excel.obtenerHorariosPorCurso,
        onExito: successModal.open,
        setMensajeModal,
    });

    const agregarCursoInternacional = (item: CursoItem) => {
        const turnoNuevo = obtenerTurnoElectivoInternacional(item.curso);

        if (turnoNuevo) {
            for (const key of Array.from(horarios.cursosSeleccionados)) {
                const claseInfo = Object.values(horarios.horarioPersonal)
                    .flatMap((h: any) => Array.isArray(h) ? h : [h])
                    .find((h: any) => h.id === key);
                if (claseInfo) {
                    const turnoExistente = obtenerTurnoElectivoInternacional(claseInfo.curso);
                    if (turnoExistente === turnoNuevo && claseInfo.curso !== item.curso) {
                        setMensajeModal('Solo puedes seleccionar 1 curso por turno.');
                        errorModal.open();
                        return;
                    }
                }
            }
        }

        cursos.agregarCursoAlHorario(item);
    };

    const compartir = useCompartir({
        horarioActivo: horarios.horarioActivo,
        resolvedTheme: 'light',
        horarioPersonal: horarios.horarioPersonal,
        coloresAsignados: horarios.coloresAsignados,
        coloresActuales: paleta.coloresActuales,
        notasCelda: notas.notasCelda,
        onAbrirModal: shareModal.open,
        setMensajeModal,
        onExito: successModal.open,
        onError: errorModal.open,
    });

    const abrirModalNota = (key: string) => {
        setCeldaSeleccionada(key);
        noteModal.open();
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-background p-2 md:p-4 relative">
            <div className="max-w-[1800px] mx-auto space-y-4">
                {/* Header Principal */}
                <AppHeader
                    nombreArchivo={excel.nombreArchivo}
                    nombreArchivoTalleres={excel.nombreArchivoTalleres}
                    nombreArchivoElectivos={excel.nombreArchivoElectivos}
                    cargandoArchivo={excel.cargandoArchivo}
                    onCargaArchivo={excel.manejarCargaArchivo}
                    onAbrirModalGestion={excelModal.open}
                />

                {/* Layout Principal (2 Columnas) */}
                <div className="flex flex-col lg:flex-row gap-3 md:gap-6">
                    {/* Columna Derecha: Grilla del Horario */}
                    <div className="order-2 lg:order-2 min-w-0 flex-1 bg-surface rounded-2xl shadow-md p-3 md:p-6 relative">
                        {cursos.hayConflicto && (
                            <div className="absolute inset-0 rounded-2xl border-2 border-red-500 animate-glow-pulse pointer-events-none z-10" />
                        )}
                        <EncabezadoHorario
                            horarioActivo={horarios.horarioActivo}
                            creditosTotales={horarios.creditosTotales}
                            cambiarHorario={horarios.cambiarHorario}
                            limpiarHorario={limpiarHorario}
                            abrirShareModal={compartir.abrirShareModal}
                            abrirConfigDrawer={configDrawer.open}
                        />
                        {cursos.hayConflicto ? (
                            <h3 className="text-base md:text-lg font-bold text-red-500 mb-3 md:mb-4 animate-text-glow">
                                Hay un conflicto en el horario
                            </h3>
                        ) : (
                            <h3 className="text-base md:text-lg text-muted mb-3 md:mb-4">
                                Pulsa en un espacio en blanco para agregar una nota al horario.
                            </h3>
                        )}
                        <TablaHorario
                            horarioPersonal={horarios.horarioPersonal}
                            coloresAsignados={horarios.coloresAsignados}
                            coloresActuales={paleta.coloresActuales}
                            notasCelda={notas.notasCelda}
                            onRemover={cursos.removerDelHorario}
                            onDragOver={cursos.handleDragOver}
                            onDrop={cursos.handleDrop}
                            onAbrirNota={abrirModalNota}
                            onQuitarNota={notas.quitarNota}
                        />
                    </div>

                    {/* Columna Izquierda: Panel de Cursos Internacionales */}
                    <div className="order-1 lg:order-1 w-full lg:w-96 relative">
                        <PanelInternacional
                            cursosSeleccionados={horarios.cursosSeleccionados}
                            obtenerHorariosPorCurso={excel.obtenerHorariosPorCurso}
                            onAgregarCurso={agregarCursoInternacional}
                            onRemoverCurso={cursos.removerCursoPorId}
                            onDragStart={cursos.handleDragStart}
                        />
                    </div>
                </div>
            </div>

            {/* Modales Overlay */}
            <SuccessModal
                isOpen={successModal.isOpen}
                onClose={successModal.close}
                mensaje={mensajeModal}
            />

            <ErrorModal
                isOpen={errorModal.isOpen}
                onClose={errorModal.close}
                mensaje={mensajeModal}
            />

            <ModalAgregarCurso
                isOpen={addCourseModal.isOpen}
                onClose={addCourseModal.close}
                diasSemana={diasSemana}
                onAgregarCurso={cursos.manejarAgregarPersonalizado}
            />

            <Suspense fallback={null}>
                {noteModal.isOpen && (
                    <ModalNota
                        isOpen={noteModal.isOpen}
                        onClose={noteModal.close}
                        instanceKey={celdaSeleccionada ?? ''}
                        textoDefault={celdaSeleccionada ? notas.notasCelda[celdaSeleccionada]?.texto : ''}
                        colorDefault={celdaSeleccionada ? notas.notasCelda[celdaSeleccionada]?.color : undefined}
                        textColorDefault={celdaSeleccionada ? notas.notasCelda[celdaSeleccionada]?.textColor : undefined}
                        onSave={(datos) => {
                            if (celdaSeleccionada) {
                                notas.guardarNota(celdaSeleccionada, datos);
                            }
                        }}
                    />
                )}

                {shareModal.isOpen && (
                    <ShareModal
                        isOpen={shareModal.isOpen}
                        onClose={shareModal.close}
                        dataUrl={compartir.shareDataUrl}
                        filename={compartir.shareFilename}
                        onCopy={compartir.copiarImagen}
                        onDownload={compartir.descargarImagen}
                        horarioPersonal={horarios.horarioPersonal}
                        notasCelda={notas.notasCelda}
                        horarioActivo={horarios.horarioActivo}
                    />
                )}
            </Suspense>

            <ConfigDrawer
                isOpen={configDrawer.isOpen}
                onClose={configDrawer.close}
                paletaSeleccionada={paleta.paletaSeleccionada}
                coloresActuales={paleta.coloresActuales}
                cambiarPaleta={paleta.cambiarPaleta}
            />

            <ModalGestionExcels
                isOpen={excelModal.isOpen}
                onClose={excelModal.close}
                nombreArchivo={excel.nombreArchivo}
                nombreArchivoTalleres={excel.nombreArchivoTalleres}
                nombreArchivoElectivos={excel.nombreArchivoElectivos}
                cargandoArchivo={excel.cargandoArchivo}
                cargandoTalleres={excel.cargandoTalleres}
                cargandoElectivos={excel.cargandoElectivos}
                onCargaArchivo={excel.manejarCargaArchivo}
                onCargaTalleres={excel.manejarCargaTalleres}
                onCargaElectivos={excel.manejarCargaElectivos}
                onEliminarBase={excel.eliminarExcelBase}
                onEliminarTalleres={excel.eliminarExcelTalleres}
                onEliminarElectivos={excel.eliminarExcelElectivos}
            />
        </div>
    );
}
