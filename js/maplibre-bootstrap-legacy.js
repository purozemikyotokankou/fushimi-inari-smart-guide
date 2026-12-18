/* Fushimi Inari Smart Guide — V251 legacy bootstrap with 3D bridge + Leaflet fallback. */
(function () {
    "use strict";
    window.FUSHIMI_MAPLIBRE_ROUNDED_CORNERS = false;
    window.FUSHIMI_MAPLIBRE_AVAILABLE = false;
    window.FUSHIMI_MAPLIBRE_VERSION = "leaflet-only-fallback";

    var scripts = [
        "https://unpkg.com/maplibre-gl@5.7.1/dist/maplibre-gl.js",
        "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js",
        "planner-map-config.js?v=251-carto-key",
        "js/language.js?v=245-spot-translations",
        "js/spot-translations.js?v=245",
        "js/map-engine-maplibre.js?v=251-3d-bridge",
        "js/planner.js?v=251-map-bridge",
        "js/planner-weather.js?v=138",
        "js/planner-ambient-light.js?v=138"
    ];

    function showError(message) {
        var status = document.getElementById("maplibreStatus");
        var label = document.getElementById("maplibreStatusText");
        if (status) { status.hidden = false; status.classList.add("is-error"); }
        if (label) label.textContent = message;
        console.error("[Fushimi Map V251]", message);
    }

    function installLeafletMapCapture() {
        var L = window.L;
        if (!L || typeof L.map !== "function") throw new Error("Leaflet の読み込みに失敗しました。");
        if (L.map.__fushimiMapCaptureInstalled) return;
        var original = L.map;
        var wrapped = function (container, options) {
            var map = original.apply(this, arguments);
            var element = typeof container === "string" ? document.getElementById(container) : container;
            if (element && element.id === "map") {
                window.__FUSHIMI_PLANNER_LEAFLET_MAP__ = map;
                if (typeof window.__FUSHIMI_CAPTURE_PLANNER_MAP__ === "function") {
                    window.__FUSHIMI_CAPTURE_PLANNER_MAP__(map);
                }
            }
            return map;
        };
        wrapped.__fushimiMapCaptureInstalled = true;
        L.map = wrapped;
    }

    function start3DMapBridge() {
        var leafletMap = window.__FUSHIMI_PLANNER_LEAFLET_MAP__;
        if (!leafletMap) {
            showError("地図の初期化に失敗しました。ページを再読み込みしてください。");
            return;
        }
        if (!window.maplibregl || typeof window.maplibregl.Map !== "function") {
            console.warn("[Fushimi Map V251] MapLibre unavailable; keeping the Leaflet/CARTO map.");
            return;
        }
        var engine = window.FushimiMapEngine;
        if (!engine || typeof engine.createMap !== "function" || typeof engine.bindLeaflet !== "function") {
            showError("3D地図エンジンの接続に失敗しました。");
            return;
        }
        try {
            var mapLibreMap = engine.createMap();
            if (!mapLibreMap || engine.bindLeaflet(leafletMap) !== true) {
                throw new Error("3D地図とスポット・ルート情報を接続できませんでした。");
            }
            window.__FUSHIMI_3D_MAP_BRIDGE_STARTED__ = true;
            console.info("[Fushimi Map V251] Legacy 3D bridge started.");
        } catch (error) {
            console.error("[Fushimi Map V251] 3D bridge failed; Leaflet map remains active.", error);
        }
    }

    function finishAfterPlanner() {
        var started = Date.now();
        (function waitForMap() {
            if (window.__FUSHIMI_PLANNER_LEAFLET_MAP__) {
                start3DMapBridge();
                return;
            }
            if (Date.now() - started > 8000) {
                showError("地図の初期化を確認できませんでした。再読み込みしてください。");
                return;
            }
            window.setTimeout(waitForMap, 40);
        })();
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
            if (index === 1) {
                try { installLeafletMapCapture(); }
                catch (error) { showError(error.message); return; }
            }
            if (index === 6) finishAfterPlanner();
            next(index + 1);
        };
        script.onerror = function () {
            // MapLibre is optional; a CDN failure must not block Leaflet/CARTO startup.
            if (index === 0) {
                window.maplibregl = null;
                window.FUSHIMI_MAPLIBRE_AVAILABLE = false;
                next(index + 1);
                return;
            }
            showError("地図スクリプトを読み込めませんでした: " + scripts[index]);
        };
        document.head.appendChild(script);
    }

    next(0);
})();
