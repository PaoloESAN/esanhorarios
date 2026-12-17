import { Modal } from '@heroui/react/modal';
import { Button } from '@heroui/react/button';
import Check from 'lucide-react/dist/esm/icons/check.mjs';

export interface SuccessModalProps {
    isOpen: boolean;
    onClose: () => void;
    mensaje: string;
}

export default function SuccessModal({ isOpen, onClose, mensaje }: SuccessModalProps) {
    return (
        <Modal>
            <Modal.Trigger className="sr-only">
                <span />
            </Modal.Trigger>
            <Modal.Backdrop isOpen={isOpen} onOpenChange={(open: boolean) => !open && onClose?.()}>
                <Modal.Container size="md" placement="center">
                    <Modal.Dialog>
                        <Modal.CloseTrigger />
                        <Modal.Header className="flex gap-1 items-center">
                            <div className="bg-success-100 rounded-full p-2 mr-3">
                                <Check className="w-5 h-5 md:w-6 md:h-6 text-success" />
                            </div>
                            <Modal.Heading className="text-foreground">¡Éxito!</Modal.Heading>
                        </Modal.Header>
                        <Modal.Body>
                            <p className="text-sm md:text-base text-foreground-600">
                                {mensaje}
                            </p>
                        </Modal.Body>
                        <Modal.Footer>
                            <Button variant="primary" onPress={onClose}>
                                Aceptar
                            </Button>
                        </Modal.Footer>
                    </Modal.Dialog>
                </Modal.Container>
            </Modal.Backdrop>
        </Modal>
    );
}
