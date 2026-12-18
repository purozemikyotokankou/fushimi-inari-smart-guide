/* Fushimi Inari Smart Guide — V251 MapLibre 3D bridge + resilient Leaflet fallback.
 * MapLibre 6 is preferred, v5 is the compatibility fallback, and Leaflet remains
 * available if both MapLibre CDNs fail. The 3D engine must be explicitly connected
 * to the Leaflet planner map after planner.js creates it.
 */
(async function () {
    "use strict";

    const MAPLIBRE_V6_URL = "https://unpkg.com/maplibre-gl@6.20.0/dist/maplibre-gl.mjs";
    const MAPLIBRE_V5_URL = "https://unpkg.com/maplibre-gl@5.7.1/dist/maplibre-gl.js";
    const MAP_ENGINE_URL = "js/map-engine-maplibre.js?v=251-3d-bridge";
    const PLANNER_URL = "js/planner.js?v=251-map-bridge";

    function supportsWebGL2() {
        try {
            const canvas = document.createElement("canvas");
            const gl = canvas.getContext("webgl2");
            if (!gl) return false;
            gl.getExtension("WEBGL_lose_context")?.loseContext();
            return true;
        } catch (_) {
            return false;
        }
    }

    function showBootstrapError(message) {
        const status = document.getElementById("maplibreStatus");
        const label = document.getElementById("maplibreStatusText");
        if (status) {
            status.hidden = false;
            status.classList.add("is-error");
            status.setAttribute("aria-label", message);
        }
        if (label) label.textContent = message;
        console.error("[Fushimi Map V251]", message);
    }

    function loadClassicScript(src) {
        return new Promise((resolve, reject) => {
            const script = document.createElement("script");
            script.src = src;
            script.async = false;
            script.onload = () => resolve(script);
            script.onerror = () => reject(new Error("スクリプトを読み込めません: " + src));
            document.head.appendChild(script);
        });
    }

    async function prepareMapLibre() {
        window.FUSHIMI_MAPLIBRE_AVAILABLE = false;
        window.FUSHIMI_MAPLIBRE_ROUNDED_CORNERS = false;
        window.FUSHIMI_MAPLIBRE_VERSION = "leaflet-only-fallback";

        if (supportsWebGL2()) {
            try {
                const library = await import(MAPLIBRE_V6_URL);
                if (!library || typeof library.Map !== "function" || !library.MercatorCoordinate) {
                    throw new Error("MapLibre GL JS 6 の必要な機能が見つかりません。");
                }
                window.maplibregl = library;
                window.FUSHIMI_MAPLIBRE_ROUNDED_CORNERS = true;
                window.FUSHIMI_MAPLIBRE_VERSION = "6.20.0";
                window.FUSHIMI_MAPLIBRE_AVAILABLE = true;
                console.info("[Fushimi Map V251] MapLibre GL JS 6.20.0 loaded.");
                return true;
            } catch (error) {
                console.warn("[Fushimi Map V251] MapLibre v6 unavailable; trying v5.", error);
            }
        } else {
            console.warn("[Fushimi Map V251] WebGL2 unavailable; trying the v5 renderer.");
        }

        try {
            await loadClassicScript(MAPLIBRE_V5_URL);
            if (!window.maplibregl || typeof window.maplibregl.Map !== "function") {
                throw new Error("MapLibre GL JS 5 の Map API が見つかりません。");
            }
            window.FUSHIMI_MAPLIBRE_ROUNDED_CORNERS = false;
            window.FUSHIMI_MAPLIBRE_VERSION = "5.7.1-fallback";
            window.FUSHIMI_MAPLIBRE_AVAILABLE = true;
            console.info("[Fushimi Map V251] MapLibre GL JS 5.7.1 fallback loaded.");
            return true;
        } catch (error) {
            // Critical: MapLibre is an enhancement. Never abort Leaflet planner startup.
            window.maplibregl = null;
            window.FUSHIMI_MAPLIBRE_AVAILABLE = false;
            window.FUSHIMI_MAPLIBRE_VERSION = "leaflet-only-fallback";
            console.error("[Fushimi Map V251] MapLibre CDN unavailable; continuing with CARTO/Leaflet.", error);
            return false;
        }
    }

    function installLeafletMapCapture() {
        const L = window.L;
        if (!L || typeof L.map !== "function") throw new Error("Leaflet の読み込みに失敗しました。");
        if (L.map.__fushimiMapCaptureInstalled) return;

        const originalMapFactory = L.map;
        const wrappedMapFactory = function (container, options) {
            const map = originalMapFactory.apply(this, arguments);
            const element = typeof container === "string" ? document.getElementById(container) : container;
            if (element && element.id === "map") {
                window.__FUSHIMI_PLANNER_LEAFLET_MAP__ = map;
                const notify = window.__FUSHIMI_CAPTURE_PLANNER_MAP__;
                if (typeof notify === "function") notify(map);
            }
            return map;
        };
        wrappedMapFactory.__fushimiMapCaptureInstalled = true;
        wrappedMapFactory.__fushimiOriginalMapFactory = originalMapFactory;
        L.map = wrappedMapFactory;
    }

    function waitForPlannerMap() {
        if (window.__FUSHIMI_PLANNER_LEAFLET_MAP__) {
            return Promise.resolve(window.__FUSHIMI_PLANNER_LEAFLET_MAP__);
        }
        return new Promise((resolve) => {
            let settled = false;
            const finish = (map) => {
                if (settled) return;
                settled = true;
                window.__FUSHIMI_CAPTURE_PLANNER_MAP__ = null;
                resolve(map || null);
            };
            window.__FUSHIMI_CAPTURE_PLANNER_MAP__ = finish;
            window.setTimeout(() => finish(window.__FUSHIMI_PLANNER_LEAFLET_MAP__ || null), 8000);
        });
    }

    function start3DMapBridge(leafletMap) {
        if (!leafletMap) {
            console.error("[Fushimi Map V251] Leaflet planner map was not created; 3D bridge skipped.");
            return false;
        }
        if (!window.maplibregl || typeof window.maplibregl.Map !== "function") {
            console.warn("[Fushimi Map V251] Keeping the visible Leaflet map because MapLibre is unavailable.");
            return false;
        }
        const engine = window.FushimiMapEngine;
        if (!engine || typeof engine.createMap !== "function" || typeof engine.bindLeaflet !== "function") {
            console.error("[Fushimi Map V251] 3D map engine API is missing.");
            return false;
        }
        if (window.__FUSHIMI_3D_MAP_BRIDGE_STARTED__) return true;

        try {
            const mapLibreMap = engine.createMap();
            if (!mapLibreMap) throw new Error("MapLibre の地図インスタンスを作成できませんでした。");
            if (engine.bindLeaflet(leafletMap) !== true) {
                throw new Error("MapLibre とスポット・ルート地図を接続できませんでした。");
            }
            window.__FUSHIMI_3D_MAP_BRIDGE_STARTED__ = true;
            console.info("[Fushimi Map V251] 3D MapLibre map created and bound to the planner's Leaflet layers.");
            return true;
        } catch (error) {
            console.error("[Fushimi Map V251] 3D bridge failed; leaving Leaflet map intact.", error);
            return false;
        }
    }

    async function boot() {
        try {
            await prepareMapLibre();

            // Keep the required Leaflet + CARTO setup independent from MapLibre availability.
            await loadClassicScript("https://unpkg.com/leaflet@1.9.4/dist/leaflet.js");
            installLeafletMapCapture();

            const orderedScripts = [
                "planner-map-config.js?v=251-carto-key",
                "js/language.js?v=245-spot-translations",
                "js/spot-translations.js?v=245",
                MAP_ENGINE_URL,
                PLANNER_URL
            ];
            for (const src of orderedScripts) await loadClassicScript(src);

            // planner.js starts immediately after DOMContentLoaded, or registers for it
            // if this module finishes unusually early. Wait for its real L.map("map").
            const leafletMap = await waitForPlannerMap();
            start3DMapBridge(leafletMap);

            await loadClassicScript("js/planner-weather.js?v=138");
            await loadClassicScript("js/planner-ambient-light.js?v=138");
        } catch (error) {
            showBootstrapError(error && error.message
                ? error.message
                : "地図の準備に失敗しました。通信環境を確認して再読み込みしてください。");
            console.error("[Fushimi Map V251] Planner bootstrap failed:", error);
        }
    }

    await boot();
})();
