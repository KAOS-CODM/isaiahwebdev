import { Loader2 } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

export default function ConfirmDialog({
    open,
    title,
    description,
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    destructive = false,
    busy = false,
    onConfirm,
    onCancel,
}) {
    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                if (!next && !busy) onCancel();
            }}
        >
            <DialogContent className="max-w-md border-line bg-obsidian">
                <DialogHeader>
                    <DialogTitle className="font-display text-lg tracking-[-0.02em] text-ink">{title}</DialogTitle>
                    {description && (
                        <DialogDescription className="text-sm leading-relaxed text-ink-soft">
                            {description}
                        </DialogDescription>
                    )}
                </DialogHeader>
                <DialogFooter className="gap-2 sm:justify-end">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={busy}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-line px-5 text-sm text-ink transition-colors hover:border-ink-soft/40 disabled:opacity-60"
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={busy}
                        className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 text-sm font-medium transition-colors disabled:opacity-60 ${destructive
                                ? "bg-red-500 text-white hover:bg-red-400"
                                : "bg-amber text-obsidian hover:bg-gold"
                            }`}
                    >
                        {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                        {confirmLabel}
                    </button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}