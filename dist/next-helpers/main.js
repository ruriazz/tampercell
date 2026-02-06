(function (factory) {
    typeof define === 'function' && define.amd ? define(factory) :
    factory();
})((function () { 'use strict';

    class NextHelpers {
        formValueSetter(element, value) {
            var _a;
            const nativeValueSetter = (_a = Object.getOwnPropertyDescriptor(element.constructor.prototype, 'value')) === null || _a === void 0 ? void 0 : _a.set;
            if (nativeValueSetter) {
                nativeValueSetter.call(element, value);
                const event = new Event('input', { bubbles: true });
                element.dispatchEvent(event);
            }
        }
    }
    window.NextHelpers = new NextHelpers();

}));
//# sourceMappingURL=main.js.map
