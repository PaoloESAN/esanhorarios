import { Modal } from '@heroui/react/modal';
import { Button } from '@heroui/react/button';
import X from 'lucide-react/dist/esm/icons/x.mjs';

export interface ErrorModalProps {
    isOpen: boolean;
    onClose: () => void;
    mensaje: string;
}

export default function ErrorModal({ isOpen, onClose, mensaje }: ErrorModalProps) {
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
                            <div className="bg-danger-100 rounded-full p-2 mr-3">
                                <X className="w-5 h-5 md:w-6 md:h-6 text-danger" />
                            </div>
                            <Modal.Heading className="text-foreground">Error</Modal.Heading>
                        </Modal.Header>
                        <Modal.Body>
                            <p className="text-sm md:text-base text-foreground-600">
                                {mensaje}
                            </p>
                        </Modal.Body>
                        <Modal.Footer>
                            <Button variant="danger" onPress={onClose}>
                                Cerrar
                            </Button>
                        </Modal.Footer>
                    </Modal.Dialog>
                </Modal.Container>
            </Modal.Backdrop>
        </Modal>
    );
}
