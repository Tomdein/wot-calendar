import { toast } from "sonner";

export function toastTodo(message: string) {
    toast(message, {
        description: `This feature is coming soon!`,
        duration: 3000,
        classNames: {
            title: "!text-destructive !text-center",
            description: "!text-destructive/90 !text-center",
            content: "grow",
        },
    }
    );
}

export function toastError(message: string, description?: string) {
    toast(message, {
        description: description || `An error occurred.`,
        duration: 3000,
        classNames: {
            title: "!text-destructive !text-center",
            description: "!text-destructive/90 !text-center",
            content: "grow",
        },
    }
    );
}