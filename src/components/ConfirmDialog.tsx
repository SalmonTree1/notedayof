import { Dialog, DialogHeader } from "./ui/dialog";
import { Button } from "./ui/button";
import type { ConfirmTarget } from "../lib/types";

export function ConfirmDialog({
  target,
  onClose,
  onConfirm,
}: {
  target: ConfirmTarget;
  onClose: () => void;
  onConfirm: (close: () => void) => void;
}) {
  return (
    <Dialog label={`Delete ${target.name}`} size="sm" onClose={onClose}>
      {(close) => (
        <>
          <DialogHeader label="Confirm" onClose={close} />
          <h2 className="mt-2.5 text-[14px] font-medium sm:text-[16px]">
            Delete {target.name}?
          </h2>
          <p className="mt-1.5 text-[12px] text-muted sm:text-[13px]">
            This removes the contact from your list.
          </p>
          <div className="mt-4 flex items-center gap-2">
            <Button size="sm" onClick={close}>
              Cancel
            </Button>
            <Button variant="accent" size="sm" onClick={() => onConfirm(close)}>
              Delete
            </Button>
          </div>
        </>
      )}
    </Dialog>
  );
}
