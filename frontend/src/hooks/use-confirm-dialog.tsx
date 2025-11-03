import React, { createContext, useContext, useState, useCallback } from "react";

import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogFooter,
    AlertDialogTitle,
    AlertDialogDescription,
    AlertDialogCancel,
    AlertDialogAction,
} from "@/components/ui/alert-dialog";

type DialogOptions = {
    title?: string;
    description?: string;
    confirmText?: string;
    cancelText?: string;
    confirmClassName?: string;
    cancelClassName?: string;
};

type ConfirmContextValue = {
    confirm: (options: DialogOptions) => Promise<boolean>;
};

const ConfirmContext = createContext<ConfirmContextValue | null>(null);

export function ConfirmProvider({ children }: { children: React.ReactNode }) {
    const [open, setOpen] = useState(false);
    const [options, setOptions] = useState<DialogOptions>({});
    const [resolver, setResolver] = useState<(value: boolean) => void>(() => { });

    const confirm = useCallback((opts: DialogOptions) => {
        setOptions(opts);
        setOpen(true);
        return new Promise<boolean>((resolve) => {
            setResolver(() => resolve);
        });
    }, []);

    const handleCancel = () => {
        setOpen(false);
        resolver(false);
    };

    const handleConfirm = () => {
        setOpen(false);
        resolver(true);
    };

    return (
        <ConfirmContext.Provider value={{ confirm }}>
            {children}
            <AlertDialog open={open} onOpenChange={setOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>{options.title ?? "Are you sure?"}</AlertDialogTitle>
                        <AlertDialogDescription>
                            {options.description ??
                                "This action cannot be undone."}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={handleCancel} className={options.cancelClassName}>
                            {options.cancelText ?? "Cancel"}
                        </AlertDialogCancel>
                        <AlertDialogAction onClick={handleConfirm} className={options.confirmClassName}>
                            {options.confirmText ?? "Confirm"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </ConfirmContext.Provider>
    );
}

export function useConfirmDialog() {
    const ctx = useContext(ConfirmContext);
    if (!ctx) {
        throw new Error("useConfirmDialog must be used inside <ConfirmProvider>");
    }
    return ctx.confirm;
}
