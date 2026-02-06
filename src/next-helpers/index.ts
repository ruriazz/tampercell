class NextHelpers {
    formValueSetter(element: HTMLInputElement | HTMLTextAreaElement, value: string) {
        const nativeValueSetter = Object.getOwnPropertyDescriptor(element.constructor.prototype, 'value')?.set;
        if (nativeValueSetter) {
            nativeValueSetter.call(element, value);
            const event = new Event('input', { bubbles: true });
            element.dispatchEvent(event);
        }
    }
}

window.NextHelpers = new NextHelpers();