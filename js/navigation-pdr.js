/* Fushimi Inari Smart Guide — sensor access disabled (V248).
 * The route planner is GPS-only. This compatibility shim intentionally does
 * not access DeviceMotion / DeviceOrientation APIs and never requests permission.
 */
(function () {
    "use strict";
    const disabled = async function () { return false; };
    window.FushimiPDR = Object.freeze({
        requestPermission: disabled,
        start: disabled,
        attach: disabled,
        stop: function () {},
        detach: function () {},
        getState: function () { return { enabled: false, permissionGranted: false }; }
    });
})();
