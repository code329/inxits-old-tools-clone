import {
  Dialog,
  DialogContent,
  DialogClose,
  IconButton,
} from "./ModalDialog.styles";
import Cross from "@App/icons/Cross";
import { Button } from "@ui/Button/Button";

interface DialogProps {
  children: React.ReactNode;
  open: boolean;
  setOpen: (value: boolean) => void;
  css?: any;
  hideCloseBtn?: boolean;
  closeBtnCss?: any;
}

const DialogModal = ({ children, ...props }: DialogProps) => (
  <Dialog open={props.open} onOpenChange={props.setOpen}>
    <DialogContent css={{ ...props.css }}>
      {children}
      {!props?.hideCloseBtn && (
        <DialogClose asChild>
          <IconButton aria-label="Close" css={{ ...props.closeBtnCss }}>
            <Cross color="#ffffff" />
          </IconButton>
        </DialogClose>
      )}
    </DialogContent>
  </Dialog>
);

export default DialogModal;
