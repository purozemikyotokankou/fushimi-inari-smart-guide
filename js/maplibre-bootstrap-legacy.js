/* Legacy-browser bootstrap. MapLibre is optional; Leaflet planner must still start. */
(function () {
    "use strict";
    window.FUSHIMI_MAPLIBRE_ROUNDED_CORNERS = false;
    window.FUSHIMI_MAPLIBRE_AVAILABLE = false;
    window.FUSHIMI_MAPLIBRE_VERSION = "leaflet-fallback";
    var scripts = [
        "https://unpkg.com/maplibre-gl@5.7.1/dist/maplibre-gl.js",
        "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js",
        "planner-map-config.js?v=249-carto-key",
        "js/language.js?v=245-spot-translations",
        "js/spot-translations.js?v=245",
        "js/map-engine-maplibre.js?v=249-map-safe",
        "js/planner.js?v=247-gps-only",
        "js/planner-weather.js?v=138",
        "js/planner-ambient-light.js?v=138"
    ];
    function showError(message) {
        var status = document.getElementById("maplibreStatus");
        var text = document.getElementById("maplibreStatusText");
        if (status) { status.hidden = false; status.classList.add("is-error"); }
        if (text) text.textContent = message;
    }
    function next(index) {
        if (index >= scripts.length) return;
        var script = document.createElement("script");
        script.src = scripts[index];
        script.async = false;
        script.onload = function () {
            if (index === 0 && window.maplibregl && typeof window.maplibregl.Map === "function") {
                window.FUSHIMI_MAPLIBRE_AVAILABLE = true;
                window.FUSHIMI_MAPLIBRE_VERSION = "5.7.1-legacy-fallback";
            }
            next(index + 1);
        };
        script.onerror = function () {
            // Continue if only the optional MapLibre download failed.
            if (index === 0) {
                window.maplibregl = null;
                next(index + 1);
                return;
            }
            showError("地図の準備に失敗しました。通信環境を確認して再読み込みしてください。");
        };
        document.head.appendChild(script);
    }
    next(0);
})();
