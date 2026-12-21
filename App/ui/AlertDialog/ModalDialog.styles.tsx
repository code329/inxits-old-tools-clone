import * as AlertDialogPrimitive from "@radix-ui/react-alert-dialog";
import { styled, keyframes } from "@App/theme/stitches.config";

const overlayShow = keyframes({
  "0%": { opacity: 0 },
  "100%": { opacity: 1 },
});

const contentShow = keyframes({
  "0%": { opacity: 0, transform: "translate(-50%, -48%) scale(.96)" },
  "100%": { opacity: 1, transform: "translate(-50%, -50%) scale(1)" },
});

const StyledOverlay = styled(AlertDialogPrimitive.Overlay, {
  // backgroundColor: "rgba(255, 255, 255, 0.55)",
  backgroundColor: "rgba(0, 0, 0, 0.8)",
  position: "fixed",
  zIndex: 9,
  inset: 0,
  "@media (prefers-reduced-motion: no-preference)": {
    animation: `${overlayShow} 150ms cubic-bezier(0.16, 1, 0.3, 1) forwards`,
  },
});

const StyledContent = styled(AlertDialogPrimitive.Content, {
  // backgroundColor: "var(--bs-body-bg)",
  backgroundColor: "rgba(50,50,50,1)",
  borderRadius: 15,
  boxShadow:
    "hsl(206 22% 7% / 35%) 0px 10px 38px -10px, hsl(206 22% 7% / 20%) 0px 10px 20px -15px",
  position: "fixed",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: "90vw",
  maxWidth: "100%",
  maxHeight: "100%",
  padding: 0,
  // zIndex: 9999,
  zIndex: 10,
  "@media (prefers-reduced-motion: no-preference)": {
    animation: `${contentShow} 150ms cubic-bezier(0.16, 1, 0.3, 1) forwards`,
  },
  "&:focus": { outline: "none" },
});
{
  /* @ts-ignore */
}
const Content = ({ children, ...props }: any) => {
  return (
    <AlertDialogPrimitive.Portal>
      <StyledOverlay />
      <StyledContent {...props}>{children}</StyledContent>
    </AlertDialogPrimitive.Portal>
  );
};

const StyledTitle = styled(AlertDialogPrimitive.Title, {
  margin: 0,
  fontWeight: 500,
  color: "$blue1",
  fontSize: 17,
});

const StyledDescription = styled(AlertDialogPrimitive.Description, {
  margin: "10px 0 20px",
  color: "$blue1",
  fontSize: 15,
  lineHeight: 1.5,
});

export const IconButton = styled("button", {
  all: "unset",
  fontFamily: "inherit",
  borderRadius: "100%",
  height: 24,
  width: 24,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  color: "#C99B36",
  position: "absolute",
  top: 10,
  right: 10,
  // backgroundColor: "$primary",

  "&:hover": {
    // backgroundColor: "$primary"
    // opacity: 0.6,
    backgroundColor: "rgba(255,255,255,0.1)"
  },
  "&:focus": { boxShadow: `0 0 0 2px $bgHover` },
});

//*exports
export const Dialog = AlertDialogPrimitive.Root;
export const DialogTrigger = AlertDialogPrimitive.Trigger;
export const DialogContent = Content;
export const DialogTitle = StyledTitle;
export const DialogDescription = StyledDescription;
export const DialogClose = AlertDialogPrimitive.Cancel;
export const DialogAction = AlertDialogPrimitive.Action;

// other
