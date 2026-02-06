// Global window extensions for Next Observer
declare global {
    interface Window {
        NextHelpers: {
            formValueSetter: (element: HTMLInputElement | HTMLTextAreaElement, value: string) => void;
        };
    }
}