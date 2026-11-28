import { Camera, CircleAlert, LoaderCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import type { ReactNode } from "react";
export function Brand() {
  return (
    <span className="brand">
      <span className="brand-icon">
        <Camera size={21} strokeWidth={1.8} />
      </span>
      <span>
        PODDAR <b>PIX</b>
        <span className="brand-dot">.</span>
      </span>
    </span>
  );
}
export function EmptyState({
  title,
  text,
  action,
  icon,
}: {
  title: string;
  text: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon">{icon ?? <Camera size={25} />}</div>
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}
export function ErrorNotice({ message }: { message: string }) {
  return (
    <div className="error-notice" role="alert">
      <CircleAlert size={17} />
      <span>{message}</span>
    </div>
  );
}
export function Loading() {
  return (
    <div className="loading-state">
      <LoaderCircle className="animate-spin" size={22} /> Loading your workspace…
    </div>
  );
}
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!value) onClose();
      }}
    >
      <DialogContent className="pix-dialog" showCloseButton={false}>
        <div className="modal-heading">
          <div>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description ?? "PODDAR PIX workspace"}</DialogDescription>
          </div>
          <Button size="icon" variant="ghost" onClick={onClose} aria-label="Close">
            <X />
          </Button>
        </div>
        {children}
      </DialogContent>
    </Dialog>
  );
}
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}
