"use client";

import React, { lazy, Suspense, useState } from "react";
import { Modal } from '@heroui/react/modal';
import { Button } from '@heroui/react/button';
import { Input } from '@heroui/react/input';
import { TextField } from '@heroui/react/textfield';
import { Label } from '@heroui/react/label';
import { parseColor } from '@heroui/react/rac';
import SelectorColorNota from "./SelectorColorNota";

function safeParseColor(value: string | undefined, fallback = "#fde68a") {
    try {
        return parseColor(value || fallback);
    } catch {
        return parseColor(fallback);
    }
}

function asHexColor(value: any, fallback = "#fde68a") {
    if (!value) return asHexColor(fallback, "#fde68a");
    if (typeof value === "string") {
        try {
            return parseColor(value).toString("hex");
        } catch {
            return asHexColor(fallback, "#fde68a");
        }
    }
    try {
        return value.toString("hex");
    } catch {
        return asHexColor(fallback, "#fde68a");
    }
}

const SelectorColorNotaAvanzado = lazy(() => import("./SelectorColorNotaAvanzado"));

export interface ModalNotaProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (nota: { texto: string; color: string; textColor: string }) => void;
    instanceKey: string;
    textoDefault?: string;
    colorDefault?: string;
    textColorDefault?: string;
}

function ModalNota({
    isOpen,
    onClose,
    onSave,
    instanceKey,
    textoDefault = "",
    colorDefault = "#fde68a",
    textColorDefault = "#111827",
}: ModalNotaProps) {
    const [texto, setTexto] = useState(textoDefault || "");
    const [color, setColor] = useState(() => safeParseColor(colorDefault || "#fde68a"));
    const [textColor, setTextColor] = useState(textColorDefault || "#111827");
    const [mostrarAvanzado, setMostrarAvanzado] = useState(false);
    const [prevKey, setPrevKey] = useState({ isOpen, instanceKey });

    if (prevKey.isOpen !== isOpen || prevKey.instanceKey !== instanceKey) {
        setPrevKey({ isOpen, instanceKey });
        if (isOpen) {
            setTexto(textoDefault || "");
            setColor(safeParseColor(colorDefault || "#fde68a"));
            setTextColor(textColorDefault || "#111827");
        }
    }

    const handleSave = () => {
        onSave?.({
            texto: (texto || "").trim(),
            color: asHexColor(color, colorDefault || "#fde68a"),
            textColor,
        });
    };

    return (
        <Modal key={`modal-${instanceKey || "nota"}`}>
            <Modal.Trigger className="sr-only">
                <span />
            </Modal.Trigger>
            <Modal.Backdrop isOpen={isOpen} onOpenChange={(open: boolean) => !open && onClose?.()}>
                <Modal.Container size="md" placement="center">
                    <Modal.Dialog>
                        <Modal.CloseTrigger />
                        <Modal.Header className="flex gap-2 items-center">
                            <Modal.Heading>Texto para la celda</Modal.Heading>
                        </Modal.Header>
                        <Modal.Body className="overflow-visible">
                            <div className="space-y-3 px-1 pt-1">
                                <div>
                                    <TextField key={`input-${instanceKey || "nota"}`} name="textoNota" type="text">
                                        <Label>Texto</Label>
                                        <Input
                                            value={texto}
                                            onChange={(event) => setTexto(event.target.value)}
                                            variant="secondary"
                                        />
                                    </TextField>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs text-foreground-500">Color de fondo</label>
                                    <SelectorColorNota
                                        color={color}
                                        onChange={setColor}
                                        textColorChoice={textColor}
                                        onTextColorChange={setTextColor}
                                        previewText={texto}
                                        mostrarAvanzado={mostrarAvanzado}
                                        onMostrarAvanzado={() => setMostrarAvanzado(true)}
                                    />
                                    {mostrarAvanzado && (
                                        <Suspense fallback={<div className="h-[200px] animate-pulse rounded bg-surface-secondary" />}>
                                            <SelectorColorNotaAvanzado
                                                color={color}
                                                onChange={setColor}
                                                textColorChoice={textColor}
                                                onTextColorChange={setTextColor}
                                                previewText={texto}
                                            />
                                        </Suspense>
                                    )}
                                </div>
                            </div>
                        </Modal.Body>
                        <Modal.Footer>
                            <Button variant="tertiary" onPress={onClose}>Cancelar</Button>
                            <Button variant="primary" onPress={handleSave} isDisabled={!isOpen}>Guardar</Button>
                        </Modal.Footer>
                    </Modal.Dialog>
                </Modal.Container>
            </Modal.Backdrop>
        </Modal>
    );
}

export default ModalNota;
