/* Fushimi Inari Smart Guide — MapLibre 3D map bridge (v226 2D/3D gestures + compass)
 * MapLibre owns the base-map camera; one shared pointer/wheel controller handles drag and pinch.
 * Existing Leaflet vector panes are projected onto the same camera plane with a
 * projective transform. Visible spot pins use one isolated proxy per marker; the
 * original Leaflet marker nodes remain hidden to prevent duplicate paint trails.
 */
(function () {
    "use strict";

    const STYLE_URL = "https://tiles.openfreemap.org/styles/positron";
    // 初回表示はトイレ③を中心にする（MapLibreの座標順は [経度, 緯度]）。
    const DEFAULT_CENTER = [135.777558305, 34.968021325]; // 新池とトイレ③の中点
    const LEAFLET_ZOOM_OFFSET = 1;
    // Leaflet-facing zoom 22 maps to MapLibre zoom 21 (the same scale offset used
    // for marker projection). Native style/DEM tiles overzoom above their own maxzoom.
    const MAX_LEAFLET_ZOOM = 24;
    const MAX_MAPLIBRE_ZOOM = MAX_LEAFLET_ZOOM - LEAFLET_ZOOM_OFFSET;
    const DEFAULT_ZOOM = 17;
    // 初期表示は3Dの45°。2本指の上下スワイプで2D(0°)〜3D(45°)を連続調整する。
    // 地図の回転は2本指のひねりで操作し、コンパスから北向きへ戻せる。
    const DEFAULT_PITCH = 45;
    const MIN_AUTO_PITCH = 0;
    const MAX_AUTO_PITCH = 45;
    const TERRAIN_SOURCE_ID = "fushimi-terrain-dem";
    const HILLSHADE_LAYER_ID = "fushimi-terrain-hillshade";
    const TERRAIN_TILE_URL = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png";
    // 地図を自由に移動できるよう、DEMソースにも地理的なboundsを設定しない。
    // 3D標高は表示位置に応じて必要なタイルを読み込む。
    // Terrainとhillshadeは別ソースにし、MapLibre推奨の描画品質を保つ。
    const HILLSHADE_SOURCE_ID = "fushimi-terrain-hillshade-dem";
    const TERRAIN_ATTRIBUTION = 'Terrain: <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener noreferrer">Mapzen Terrain Tiles on AWS</a> · Global SRTM / GMTED2010 terrain data courtesy of the <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank" rel="noopener noreferrer">U.S. Geological Survey</a>';

    let mapLibreMap = null;
    let leafletMap = null;
    let syncLock = null;
    let loaded = false;
    let overlayFrame = 0;
    let programmaticCameraMove = false;
    let terrainEnabled = false;
    let isAdding3DBuildings = false;
    let loadTimeoutId = 0;
    const markerLayers = new Set();
    const markerProxyEntries = new Map();
    let markerOverlayContainer = null;
    let markerPaneObserver = null;
    const MARKER_PROJECTION_LAYER_ID = "fushimi-marker-projection-reference";
    let markerProjectionMatrix = null;
    let statusHideTimer = 0;
    let suppressClickUntil = 0;

    // Route geometry is rendered by MapLibre itself so it follows the DEM surface.
    // Leaflet keeps a hidden copy only for its existing bounds / navigation logic.
    const ROUTE_SOURCE_ID = "fushimi-native-route-source";
    const ROUTE_BASE_LAYER_ID = "fushimi-native-route-base";
    const ROUTE_BEAM_LAYER_ID = "fushimi-native-route-beam";
    let activeRouteGeoJSON = null;
    let activeRouteStyle = { color: "#FF9900", beamColor: "#FFFFFF" };
    let routeBeamFrame = 0;
    let routeBeamStart = 0;
    let routeBeamLastPaint = 0;

    // First paint is held back until MapLibre has enabled terrain and loaded the
    // initial DEM tile. This prevents a flat-map flash followed by a 3D snap.
    let styleReadyForCurrentStyle = false;
    let terrainReadyPollTimer = 0;
    let terrainReadyStartedAt = 0;
    let terrainInitialIdleSeen = false;
    const TERRAIN_FIRST_FRAME_TIMEOUT_MS = 24000;

    function mapText(key, fallback) {
        try {
            const translated = typeof window.t === "function" ? window.t(key) : "";
            if (translated && translated !== key) return translated;
        } catch (_) {}
        return fallback;
    }

    const status = () => document.getElementById("maplibreStatus");
    const statusText = () => document.getElementById("maplibreStatusText");
    const retryButton = () => document.getElementById("maplibreRetry");
    const progressBar = () => document.querySelector("#maplibreStatus .maplibre-loading-progress");
    const progressFill = () => document.getElementById("maplibreProgressFill");
    const progressLabel = () => document.getElementById("maplibreProgressLabel");
    let mapLoadProgress = -1;

    function setMapLoadProgress(value) {
        const numeric = Number(value);
        const next = Math.max(0, Math.min(100, Number.isFinite(numeric) ? Math.round(numeric) : 0));
        // A load cycle only moves forwards. It restarts at 0 solely on a fresh
        // map creation or an explicit user retry, never during ordinary events.
        if (next < mapLoadProgress) return;
        mapLoadProgress = next;
        const fill = progressFill();
        if (fill) fill.style.width = `${next}%`;
        const label = progressLabel();
        if (label) label.textContent = `${next}%`;
        const bar = progressBar();
        if (bar) {
            bar.setAttribute("aria-valuenow", String(next));
            bar.setAttribute("aria-valuetext", `${next}%`);
        }
    }

    function resetMapLoadProgress() {
        mapLoadProgress = -1;
        setMapLoadProgress(0);
    }

    function showStatus(message, canRetry) {
        const node = status();
        if (!node) return;
        if (statusHideTimer) {
            window.clearTimeout(statusHideTimer);
            statusHideTimer = 0;
        }
        if (statusText()) statusText().textContent = message;
        if (retryButton()) retryButton().hidden = !canRetry;
        node.setAttribute("aria-label", message || mapText("mapStatusLoading", "伏見稲荷の地図を読み込んでいます"));
        node.classList.remove("is-leaving");
        node.hidden = false;
        node.classList.toggle("is-error", !!canRetry);
    }

    function hideStatus() {
        const node = status();
        if (!node || node.hidden) return;
        if (statusHideTimer) window.clearTimeout(statusHideTimer);
        node.classList.add("is-leaving");
        statusHideTimer = window.setTimeout(() => {
            node.hidden = true;
            node.classList.remove("is-leaving");
            statusHideTimer = 0;
        }, 300);
    }

    function setMapSurfaceReady(ready) {
        const mapContainer = document.getElementById("maplibreBase");
        const mapRoot = document.getElementById("map");
        mapContainer?.classList.toggle("is-maplibre-3d-ready", !!ready);
        mapRoot?.classList.toggle("is-maplibre-3d-ready", !!ready);
        // The marker overlay fills the whole map, but only its pin children
        // should receive pointer input. If the parent becomes auto on the
        // 3D-ready transition it blocks MapLibre's canvas drag / pinch / wheel.
        const markerOverlay = mapRoot?.querySelector(".fushimi-marker-overlay");
        markerOverlay?.style.setProperty("pointer-events", "none", "important");
        if (ready) {
            setMapLoadProgress(100);
            hideStatus();
            scheduleOverlayProjection();
        }
    }

    function notifyUserMapGesture() {
        if (programmaticCameraMove) return;
        window.dispatchEvent(new CustomEvent("fushimi:map-user-moved"));
    }


    // One input controller owns all map gestures. The page has a Leaflet host,
    // a MapLibre canvas, and a separate projected-pin overlay; allowing both
    // engines to process the same pointer caused dead/competing drag gestures.
    let mapGestureControllerInstalled = false;
    const mapGesturePointers = new Map();
    let mapGestureMode = "idle";
    let mapGestureLastDistance = 0;
    let mapGestureLastMidpoint = null;
    let mapGestureLastAngle = 0;
    let mapGestureNotified = false;
    let compassControl = null;
    let compassNeedle = null;
    let compassButton = null;

    function getMapGestureSurface(target) {
        const element = target instanceof Element ? target : target?.parentElement;
        if (!element) return null;

        // The visible pins are a separate Leaflet-projected overlay above MapLibre.
        // Only pin-originated gestures are handled here. Blank-map drag/pinch/wheel
        // events must reach MapLibre's own canvas handlers without interception.
        const marker = element.closest(".fushimi-marker-proxy");
        if (marker && marker.getAttribute("aria-hidden") !== "true" &&
            getComputedStyle(marker).pointerEvents !== "none") return marker;
        return null;
    }

    function setNativeMapGesturesEnabled(enabled) {
        if (!mapLibreMap) return;
        const method = enabled ? "enable" : "disable";
        try { mapLibreMap.dragPan?.[method]?.(); } catch (_) {}
        try { mapLibreMap.scrollZoom?.[method]?.(); } catch (_) {}
        try { mapLibreMap.doubleClickZoom?.[method]?.(); } catch (_) {}
        try { mapLibreMap.touchZoomRotate?.[method]?.(); } catch (_) {}
        try { mapLibreMap.touchPitch?.[method]?.(); } catch (_) {}
        try { mapLibreMap.dragRotate?.[method]?.(); } catch (_) {}
        if (enabled) {
            // Pinch = zoom, finger twist = rotate, two-finger vertical drag = pitch.
            try { mapLibreMap.touchZoomRotate?.enableRotation?.(); } catch (_) {}
        }
    }

    function clampGestureZoom(zoom) {
        const min = Number.isFinite(mapLibreMap?.getMinZoom?.()) ? mapLibreMap.getMinZoom() : -1;
        const max = Number.isFinite(mapLibreMap?.getMaxZoom?.()) ? mapLibreMap.getMaxZoom() : MAX_MAPLIBRE_ZOOM;
        return Math.max(min, Math.min(max, zoom));
    }

    function mapGesturePoint(event) {
        return { x: event.clientX, y: event.clientY };
    }

    function mapGestureMidpoint(a, b) {
        return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    }

    function mapGestureDistance(a, b) {
        return Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));
    }

    function mapGestureAngle(a, b) {
        return Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
    }

    function normalizeGestureAngleDelta(value) {
        let delta = value;
        while (delta > 180) delta -= 360;
        while (delta < -180) delta += 360;
        return delta;
    }

    function applyMapGesturePan(dx, dy) {
        if (!mapLibreMap || (!dx && !dy)) return;
        // MapLibre panBy internally reverses the offset; positive pointer delta
        // therefore makes the map content follow the finger/mouse naturally.
        try { mapLibreMap.panBy([dx, dy], { duration: 0, animate: false }); } catch (_) {}
    }

    function onMapGesturePointerDown(event) {
        if (!mapLibreMap || (event.pointerType === "mouse" && event.button !== 0)) return;
        const surface = getMapGestureSurface(event.target);
        const pinGestureAlreadyActive = Array.from(mapGesturePointers.values()).some((item) => !!item.marker);
        if (!surface && !pinGestureAlreadyActive) return;

        const point = mapGesturePoint(event);
        const marker = surface?.classList?.contains("fushimi-marker-proxy") ? surface : null;
        // A pin is outside MapLibre's canvas, so briefly route this pointer sequence
        // through the bridge. Normal blank-map gestures remain fully native.
        setNativeMapGesturesEnabled(false);
        document.getElementById("map")?.classList.add("is-manual-map-dragging");
        mapGesturePointers.set(event.pointerId, {
            x: point.x, y: point.y,
            lastX: point.x, lastY: point.y,
            startX: point.x, startY: point.y,
            marker,
            moved: false
        });

        // Capture on the pin itself so a short tap still produces its normal click.
        // Blank-map gestures are captured by the map root.
        const captureTarget = marker || document.getElementById("map");
        try { captureTarget?.setPointerCapture?.(event.pointerId); } catch (_) {}

        if (mapGesturePointers.size === 1) mapGestureNotified = false;
        if (mapGesturePointers.size >= 2) {
            const points = Array.from(mapGesturePointers.values()).slice(0, 2);
            mapGestureMode = "pinch";
            mapGestureLastDistance = mapGestureDistance(points[0], points[1]);
            mapGestureLastMidpoint = mapGestureMidpoint(points[0], points[1]);
            mapGestureLastAngle = mapGestureAngle(points[0], points[1]);
        } else {
            mapGestureMode = "pan";
        }
        // touch-action:none on the map surface prevents browser page-scroll/zoom.
        // Do not cancel pointerdown: marker taps must still produce their click.
    }

    function onMapGesturePointerMove(event) {
        const active = mapGesturePointers.get(event.pointerId);
        if (!active || !mapLibreMap) return;
        active.x = event.clientX;
        active.y = event.clientY;

        if (mapGesturePointers.size >= 2) {
            const points = Array.from(mapGesturePointers.values()).slice(0, 2);
            const currentDistance = mapGestureDistance(points[0], points[1]);
            const currentMidpoint = mapGestureMidpoint(points[0], points[1]);
            const currentAngle = mapGestureAngle(points[0], points[1]);
            if (mapGestureLastDistance > 0) {
                const zoomDelta = Math.log2(currentDistance / mapGestureLastDistance);
                const rect = document.getElementById("map")?.getBoundingClientRect();
                if (rect && Math.abs(zoomDelta) > 0.001) {
                    const around = mapLibreMap.unproject([
                        currentMidpoint.x - rect.left,
                        currentMidpoint.y - rect.top
                    ]);
                    const nextZoom = clampGestureZoom(mapLibreMap.getZoom() + zoomDelta);
                    try { mapLibreMap.zoomTo(nextZoom, { around, duration: 0, animate: false }); } catch (_) {}
                    if (!mapGestureNotified) { notifyUserMapGesture(); mapGestureNotified = true; }
                }

                if (mapGestureLastAngle || mapGestureLastAngle === 0) {
                    const angleDelta = normalizeGestureAngleDelta(currentAngle - mapGestureLastAngle);
                    if (Math.abs(angleDelta) > 0.12) {
                        // Screen-space clockwise finger twist rotates the map in the same visual direction.
                        const nextBearing = mapLibreMap.getBearing() - angleDelta;
                        try { mapLibreMap.rotateTo(nextBearing, { duration: 0, essential: true }); } catch (_) {}
                        if (!mapGestureNotified) { notifyUserMapGesture(); mapGestureNotified = true; }
                    }
                }

                if (mapGestureLastMidpoint) {
                    const dx = currentMidpoint.x - mapGestureLastMidpoint.x;
                    const dy = currentMidpoint.y - mapGestureLastMidpoint.y;
                    // Dominant vertical two-finger movement changes 2D/3D pitch;
                    // horizontal movement still pans the map. A pinch can be combined with either.
                    if (Math.abs(dy) > 1.1 && Math.abs(dy) > Math.abs(dx) * 1.18) {
                        const nextPitch = Math.max(MIN_AUTO_PITCH, Math.min(MAX_AUTO_PITCH, mapLibreMap.getPitch() - dy * 0.20));
                        try { mapLibreMap.setPitch(nextPitch); } catch (_) {}
                        if (Math.abs(dx) > 0.8) applyMapGesturePan(dx, 0);
                        if (!mapGestureNotified) { notifyUserMapGesture(); mapGestureNotified = true; }
                    } else if (Math.abs(dx) > 0.8 || Math.abs(dy) > 0.8) {
                        applyMapGesturePan(dx, dy);
                    }
                }
            }
            mapGestureLastDistance = currentDistance;
            mapGestureLastMidpoint = currentMidpoint;
            mapGestureLastAngle = currentAngle;
            points.forEach((point) => {
                if (Math.hypot(point.x - point.startX, point.y - point.startY) > 5) {
                    point.moved = true;
                    if (point.marker) point.marker.dataset.mapDragged = "1";
                }
            });
            if (event.cancelable) event.preventDefault();
            return;
        }

        if (mapGestureMode !== "pan") return;
        const dx = event.clientX - active.lastX;
        const dy = event.clientY - active.lastY;
        if (Math.hypot(event.clientX - active.startX, event.clientY - active.startY) > 5) {
            active.moved = true;
            if (active.marker) active.marker.dataset.mapDragged = "1";
        }
        if (active.moved) {
            applyMapGesturePan(dx, dy);
            if (!mapGestureNotified) { notifyUserMapGesture(); mapGestureNotified = true; }
        }
        active.lastX = event.clientX;
        active.lastY = event.clientY;
        if (event.cancelable) event.preventDefault();
    }

    function onMapGesturePointerEnd(event) {
        const active = mapGesturePointers.get(event.pointerId);
        if (!active) return;
        if (active.marker && active.moved) active.marker.dataset.mapDragged = "1";
        mapGesturePointers.delete(event.pointerId);
        if (active.marker && active.moved) {
            // Pointer capture can retarget the synthesized click to #map on some
            // browsers; clear suppression shortly after the pointer sequence.
            window.setTimeout(() => { if (active.marker?.dataset?.mapDragged === "1") delete active.marker.dataset.mapDragged; }, 350);
        }
        if (mapGesturePointers.size >= 2) {
            const points = Array.from(mapGesturePointers.values()).slice(0, 2);
            mapGestureLastDistance = mapGestureDistance(points[0], points[1]);
            mapGestureLastMidpoint = mapGestureMidpoint(points[0], points[1]);
            mapGestureLastAngle = mapGestureAngle(points[0], points[1]);
            mapGestureMode = "pinch";
        } else if (mapGesturePointers.size === 1) {
            const remaining = Array.from(mapGesturePointers.values())[0];
            remaining.lastX = remaining.x;
            remaining.lastY = remaining.y;
            remaining.startX = remaining.x;
            remaining.startY = remaining.y;
            mapGestureMode = "pan";
            mapGestureLastDistance = 0;
            mapGestureLastMidpoint = null;
            mapGestureLastAngle = 0;
        } else {
            mapGestureMode = "idle";
            mapGestureLastDistance = 0;
            mapGestureLastMidpoint = null;
            mapGestureLastAngle = 0;
            document.getElementById("map")?.classList.remove("is-manual-map-dragging");
            enableFreeMapMovement();
        }
    }

    function onMapGestureWheel(event) {
        if (!mapLibreMap || !getMapGestureSurface(event.target)) return;
        if (event.cancelable) event.preventDefault();
        let delta = event.deltaY;
        if (event.deltaMode === 1) delta *= 16;
        else if (event.deltaMode === 2) delta *= Math.max(240, document.getElementById("map")?.clientHeight || 800);
        const zoomDelta = -delta / 450;
        if (!Number.isFinite(zoomDelta) || Math.abs(zoomDelta) < 0.001) return;
        const rect = document.getElementById("map")?.getBoundingClientRect();
        if (!rect) return;
        const around = mapLibreMap.unproject([event.clientX - rect.left, event.clientY - rect.top]);
        const nextZoom = clampGestureZoom(mapLibreMap.getZoom() + zoomDelta);
        try { mapLibreMap.zoomTo(nextZoom, { around, duration: 0, animate: false }); } catch (_) {}
        notifyUserMapGesture();
    }

    function installMapGestureController() {
        if (mapGestureControllerInstalled) return;
        const root = document.getElementById("map");
        if (!root) return;
        mapGestureControllerInstalled = true;
        root.style.touchAction = "none";
        root.addEventListener("pointerdown", onMapGesturePointerDown, { capture: true, passive: false });
        root.addEventListener("pointermove", onMapGesturePointerMove, { capture: true, passive: false });
        root.addEventListener("pointerup", onMapGesturePointerEnd, { capture: true, passive: true });
        root.addEventListener("pointercancel", onMapGesturePointerEnd, { capture: true, passive: true });
        root.addEventListener("lostpointercapture", onMapGesturePointerEnd, { capture: true, passive: true });
        root.addEventListener("wheel", onMapGestureWheel, { capture: true, passive: false });
    }

    function solveLinearSystem(matrix, vector) {
        const size = vector.length;
        const rows = matrix.map((row, index) => row.concat(vector[index]));

        for (let column = 0; column < size; column += 1) {
            let pivot = column;
            for (let row = column + 1; row < size; row += 1) {
                if (Math.abs(rows[row][column]) > Math.abs(rows[pivot][column])) pivot = row;
            }
            if (Math.abs(rows[pivot][column]) < 1e-11) return null;
            if (pivot !== column) [rows[pivot], rows[column]] = [rows[column], rows[pivot]];

            const divisor = rows[column][column];
            for (let j = column; j <= size; j += 1) rows[column][j] /= divisor;

            for (let row = 0; row < size; row += 1) {
                if (row === column) continue;
                const factor = rows[row][column];
                if (!factor) continue;
                for (let j = column; j <= size; j += 1) rows[row][j] -= factor * rows[column][j];
            }
        }
        return rows.map((row) => row[size]);
    }

    function solveHomography(sourcePoints, targetPoints) {
        const matrix = [];
        const vector = [];
        for (let i = 0; i < 4; i += 1) {
            const x = sourcePoints[i].x;
            const y = sourcePoints[i].y;
            const u = targetPoints[i].x;
            const v = targetPoints[i].y;
            matrix.push([x, y, 1, 0, 0, 0, -u * x, -u * y]);
            vector.push(u);
            matrix.push([0, 0, 0, x, y, 1, -v * x, -v * y]);
            vector.push(v);
        }
        const h = solveLinearSystem(matrix, vector);
        if (!h || h.some((value) => !Number.isFinite(value))) return null;
        if (h.some((value) => Math.abs(value) > 1e4)) return null;
        return h;
    }

    function homographyToCssMatrix(h) {
        // CSS matrix3d uses column-major order. This embeds a 2D projective
        // homography in the z=0 plane, matching MapLibre's pitched Mercator view.
        const values = [h[0], h[3], 0, h[6], h[1], h[4], 0, h[7], 0, 0, 1, 0, h[2], h[5], 0, 1];
        return `matrix3d(${values.map((value) => Number(value.toFixed(10))).join(",")})`;
    }

    function addMarkerProjectionReferenceLayer() {
        if (!mapLibreMap || !mapLibreMap.isStyleLoaded() || mapLibreMap.getLayer(MARKER_PROJECTION_LAYER_ID)) return;
        try {
            mapLibreMap.addLayer({
                id: MARKER_PROJECTION_LAYER_ID,
                type: "custom",
                renderingMode: "3d",
                onAdd: function () {},
                render: function (_gl, matrixOrArgs) {
                    // MapLibre 5.x supplies the Mercator-to-clip matrix directly;
                    // newer builds wrap it in defaultProjectionData.mainMatrix.
                    const matrix = matrixOrArgs && matrixOrArgs.length === 16
                        ? matrixOrArgs
                        : (matrixOrArgs?.defaultProjectionData?.mainMatrix || matrixOrArgs?.modelViewProjectionMatrix);
                    if (matrix && matrix.length === 16) markerProjectionMatrix = new Float64Array(matrix);
                },
                onRemove: function () { markerProjectionMatrix = null; }
            });
        } catch (error) {
            console.warn("[Fushimi Map] Terrain-aware marker projection layer unavailable:", error);
            markerProjectionMatrix = null;
        }
    }

    function projectCoordinate(lng, lat) {
        if (!mapLibreMap) return null;
        const mercator = window.maplibregl?.MercatorCoordinate;
        if (terrainEnabled && markerProjectionMatrix && mercator && typeof mercator.fromLngLat === "function") {
            try {
                const elevation = mapLibreMap.queryTerrainElevation([lng, lat]);
                const altitude = Number.isFinite(elevation) ? elevation : 0;
                const coordinate = mercator.fromLngLat([lng, lat], altitude);
                const m = markerProjectionMatrix;
                const clipX = m[0] * coordinate.x + m[4] * coordinate.y + m[8] * coordinate.z + m[12];
                const clipY = m[1] * coordinate.x + m[5] * coordinate.y + m[9] * coordinate.z + m[13];
                const clipW = m[3] * coordinate.x + m[7] * coordinate.y + m[11] * coordinate.z + m[15];
                if (Number.isFinite(clipW) && Math.abs(clipW) > 1e-8) {
                    const width = mapLibreMap.getContainer().clientWidth;
                    const height = mapLibreMap.getContainer().clientHeight;
                    const x = (clipX / clipW + 1) * 0.5 * width;
                    const y = (1 - clipY / clipW) * 0.5 * height;
                    if (Number.isFinite(x) && Number.isFinite(y)) return { x, y };
                }
            } catch (_) {
                // DEM tiles may not be ready yet. Fall through to sea-level projection.
            }
        }
        const point = mapLibreMap.project([lng, lat]);
        return Number.isFinite(point.x) && Number.isFinite(point.y) ? point : null;
    }

    function ensureMarkerOverlay() {
        if (!leafletMap) return null;
        const host = leafletMap.getContainer();
        if (markerOverlayContainer && markerOverlayContainer.parentNode === host) return markerOverlayContainer;
        markerOverlayContainer = document.createElement("div");
        markerOverlayContainer.className = "fushimi-marker-overlay";
        markerOverlayContainer.setAttribute("aria-label", "Map markers");
        markerOverlayContainer.style.cssText = [
            "position:absolute", "inset:0", "z-index:680", "overflow:visible",
            "pointer-events:none", "transform:none", "contain:layout style"
        ].join(";");
        // !important is intentional: older V185 CSS set pointer-events:auto
        // on this full-size parent when 3D became ready.
        markerOverlayContainer.style.setProperty("pointer-events", "none", "important");
        host.appendChild(markerOverlayContainer);
        return markerOverlayContainer;
    }

    function concealLeafletMarkerElement(element) {
        if (!element) return;
        // Leaflet keeps this original node for its marker lifecycle and event state,
        // but only the isolated proxy is allowed to paint on the 3D map.
        element.style.setProperty("visibility", "hidden", "important");
        element.style.setProperty("opacity", "0", "important");
        element.style.setProperty("pointer-events", "none", "important");
        element.style.setProperty("transition", "none", "important");
    }

    function removeMarkerProxy(layer) {
        const entry = markerProxyEntries.get(layer);
        if (entry?.element?.parentNode) entry.element.parentNode.removeChild(entry.element);
        markerProxyEntries.delete(layer);
    }

    function createMarkerProxy(layer, sourceIcon) {
        const overlay = ensureMarkerOverlay();
        if (!overlay || !sourceIcon) return null;
        const element = sourceIcon.cloneNode(true);
        element.classList.add("fushimi-marker-proxy");
        element.removeAttribute("id");
        element.style.setProperty("visibility", "visible", "important");
        element.style.setProperty("opacity", "1", "important");
        element.style.setProperty("pointer-events", layer.options?.interactive === false ? "none" : "auto", "important");
        element.style.transition = "none";
        element.style.animation = "none";
        element.style.willChange = "auto";
        element.style.transform = "none";
        element.style.webkitTransform = "none";
        element.setAttribute("aria-hidden", "false");
        if (sourceIcon.title) element.title = sourceIcon.title;
        if (sourceIcon.getAttribute("aria-label")) element.setAttribute("aria-label", sourceIcon.getAttribute("aria-label"));

        // Gesture handling is centralized on #map. This proxy only owns spot selection.
        element.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();
            if (element.dataset.mapDragged === "1") {
                delete element.dataset.mapDragged;
                return;
            }
            if (layer.options?.interactive === false) return;
            layer.fire("click", { latlng: layer.getLatLng(), originalEvent: event });
        });
        element.addEventListener("keydown", (event) => {
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            event.stopPropagation();
            if (layer.options?.interactive === false) return;
            layer.fire("click", { latlng: layer.getLatLng(), originalEvent: event });
        });
        overlay.appendChild(element);
        const entry = { source: sourceIcon, element };
        markerProxyEntries.set(layer, entry);
        return entry;
    }

    function updateMarkerProxy(layer) {
        if (!layer) return;
        const sourceIcon = layer._icon;
        if (!sourceIcon || !sourceIcon.isConnected) {
            concealLeafletMarkerElement(sourceIcon);
            concealLeafletMarkerElement(layer._shadow);
            removeMarkerProxy(layer);
            return;
        }
        concealLeafletMarkerElement(sourceIcon);
        concealLeafletMarkerElement(layer._shadow);

        let entry = markerProxyEntries.get(layer);
        if (!entry || entry.source !== sourceIcon || !entry.element?.isConnected) {
            removeMarkerProxy(layer);
            entry = createMarkerProxy(layer, sourceIcon);
            if (!entry) return;
        }

        const proxy = entry.element;
        // Preserve cluster-hidden state across marker class/projection refreshes.
        const clusterHidden = proxy.dataset.fushimiClusterHidden === "1";
        // Keep dynamic marker classes (selected/viewed/railway) and pane ordering
        // in sync with the source while leaving Leaflet's moving DOM node invisible.
        if (proxy.className !== `${sourceIcon.className} fushimi-marker-proxy`) {
            proxy.className = `${sourceIcon.className} fushimi-marker-proxy`;
        }
        if (clusterHidden) proxy.classList.add("fushimi-cluster-hidden");
        const sourceComputedStyle = getComputedStyle(sourceIcon);
        proxy.style.width = sourceIcon.style.width || sourceComputedStyle.width || "46px";
        proxy.style.height = sourceIcon.style.height || sourceComputedStyle.height || "46px";
        proxy.style.marginLeft = sourceIcon.style.marginLeft || sourceComputedStyle.marginLeft || "";
        proxy.style.marginTop = sourceIcon.style.marginTop || sourceComputedStyle.marginTop || "";
        proxy.style.setProperty("pointer-events", layer.options?.interactive === false ? "none" : "auto", "important");

        const latLng = layer.getLatLng();
        const point = projectCoordinate(latLng.lng, latLng.lat);
        if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) {
            // Never leave a proxy at its cloned Leaflet position or at a previous
            // camera position. It becomes visible again only after a valid current
            // MapLibre projection is available.
            proxy.style.setProperty("visibility", "hidden", "important");
            proxy.style.setProperty("opacity", "0", "important");
            return;
        }
        if (clusterHidden) {
            proxy.style.setProperty("visibility", "hidden", "important");
            proxy.style.setProperty("opacity", "0", "important");
            proxy.style.setProperty("pointer-events", "none", "important");
        } else {
            proxy.style.setProperty("visibility", "visible", "important");
            proxy.style.setProperty("opacity", "1", "important");
            proxy.style.setProperty("pointer-events", layer.options?.interactive === false ? "none" : "auto", "important");
        }
        proxy.style.left = `${Number(point.x.toFixed(2))}px`;
        proxy.style.top = `${Number(point.y.toFixed(2))}px`;
        proxy.style.transform = "none";
        proxy.style.webkitTransform = "none";

        const paneName = layer.options?.pane || "markerPane";
        const pane = leafletMap?.getPane(paneName);
        const paneZ = Number.parseInt(pane ? getComputedStyle(pane).zIndex : "600", 10) || 600;
        const localZ = Number.parseInt(sourceIcon.style.zIndex || "0", 10) || 0;
        const isViewing = sourceIcon.classList.contains("planner-marker-viewing") ||
            !!sourceIcon.querySelector(".custom-map-marker.is-viewing");
        proxy.style.setProperty("z-index", String(isViewing ? 2100000000 : paneZ * 100000 + localZ), "important");
    }

    function updateLeafletOverlayProjection() {
        if (!loaded || !mapLibreMap || !leafletMap || !window.L) return;
        const size = leafletMap.getSize();
        if (!size || size.x < 2 || size.y < 2) return;

        const corners = [
            window.L.point(0, 0),
            window.L.point(size.x, 0),
            window.L.point(size.x, size.y),
            window.L.point(0, size.y)
        ];
        const sourcePoints = [];
        const targetPoints = [];

        try {
            corners.forEach((containerPoint) => {
                const latLng = leafletMap.containerPointToLatLng(containerPoint);
                const layerPoint = leafletMap.latLngToLayerPoint(latLng);
                const projected = projectCoordinate(latLng.lng, latLng.lat);
                if (!projected) throw new Error("MapLibre projection returned an invalid point.");
                sourcePoints.push({ x: layerPoint.x, y: layerPoint.y });
                targetPoints.push({ x: projected.x, y: projected.y });
            });
        } catch (error) {
            console.warn("[Fushimi Map Test] Overlay projection skipped:", error);
            return;
        }

        if (targetPoints.some((point) => !Number.isFinite(point.x) || !Number.isFinite(point.y))) return;
        const h = solveHomography(sourcePoints, targetPoints);
        if (!h) return;
        const transform = homographyToCssMatrix(h);

        const panes = leafletMap.getPanes();
        const mapPane = panes.mapPane || leafletMap._mapPane;
        if (mapPane && (mapPane.style.transform !== "none" || mapPane.style.webkitTransform !== "none")) {
            // Keep Leaflet's parent pan transform neutral; child panes are projected directly.
            mapPane.style.transformOrigin = "0 0";
            mapPane.style.webkitTransformOrigin = "0 0";
            mapPane.style.transform = "none";
            mapPane.style.webkitTransform = "none";
        }

        Object.entries(panes).forEach(([name, pane]) => {
            if (!pane || name === "mapPane" || name === "tilePane") return;
            const containsMarkers = !!pane.querySelector?.(".leaflet-marker-icon, .leaflet-marker-shadow");
            const nextTransform = containsMarkers ? "none" : transform;
            if (pane._fushimiProjectionTransform !== nextTransform) {
                pane.style.transformOrigin = "0 0";
                pane.style.webkitTransformOrigin = "0 0";
                pane.style.transform = nextTransform;
                pane.style.webkitTransform = nextTransform;
                pane._fushimiProjectionTransform = nextTransform;
            }
        });

        // Leaflet's own marker DOM is never moved on screen. A single isolated
        // proxy overlay owns all visible marker pixels, so old positions cannot
        // remain behind when MapLibre and Leaflet update on different frames.
        markerLayers.forEach(updateMarkerProxy);
    }

    function scheduleOverlayProjection() {
        if (overlayFrame) return;
        overlayFrame = window.requestAnimationFrame(function () {
            overlayFrame = 0;
            updateLeafletOverlayProjection();
        });
    }

    function getVectorSourceId() {
        const sources = (mapLibreMap && mapLibreMap.getStyle() && mapLibreMap.getStyle().sources) || {};
        const entries = Object.entries(sources);
        const preferred = entries.find(([id, source]) => source && source.type === "vector" && id === "openmaptiles");
        if (preferred) return preferred[0];
        const openFreeMap = entries.find(([id, source]) => source && source.type === "vector" && /openfreemap|openmaptiles/i.test(`${id} ${source.url || ""}`));
        if (openFreeMap) return openFreeMap[0];
        const anyVectorSource = entries.find(([, source]) => source && source.type === "vector");
        return anyVectorSource ? anyVectorSource[0] : null;
    }

    function applyMapReadabilityStyle() {
        if (!mapLibreMap || !mapLibreMap.isStyleLoaded()) return;
        const layers = mapLibreMap.getStyle()?.layers || [];
        layers.forEach((layer) => {
            // 地図上の地名・施設名などの文字ラベルだけを非表示にする。
            // POIアイコンや道路・建物の形状は残す。
            if (layer.type === "symbol" && layer.layout && layer.layout["text-field"] !== undefined) {
                try { mapLibreMap.setLayoutProperty(layer.id, "visibility", "none"); } catch (_) {}
            }

        });

    }

    // MapLibreの標準fill-extrusionは建物の平面輪郭の角を丸められる一方、
    // 屋根と壁の接合部（上端）のベベル形状は作れない。
    // そこでV220では、表示中の建物ポリゴンをThree.jsのExtrudeGeometryで再構築し、
    // 屋根・壁の境界に実際の丸み（bevel）を持つ3Dメッシュを重ねる。
    const SMOOTH_BUILDING_QUERY_LAYER_ID = "fushimi-3d-building-query";
    const SMOOTH_BUILDING_CUSTOM_LAYER_ID = "fushimi-rounded-building-mesh";
    const THREE_MODULE_URL = "https://unpkg.com/three@0.187.0/build/three.module.js";
    const SMOOTH_BUILDING_MAX_FEATURES = 900;
    const SMOOTH_BUILDING_CORNER_RADIUS_M = 0.62;
    let smoothBuildingsThree = null;
    let smoothBuildingsImportPromise = null;
    let smoothBuildingsLayer = null;
    let smoothBuildingsRefreshTimer = 0;
    let smoothBuildingsLastRefresh = 0;

    function disposeSmoothBuildingGroup(group) {
        if (!group) return;
        group.traverse((object) => {
            if (object.geometry && typeof object.geometry.dispose === "function") object.geometry.dispose();
        });
        group.clear();
    }

    function roundedPathFromRing(path, points, radius) {
        const n = points.length;
        if (n < 3) return false;
        const corners = points.map((point, index) => {
            const previous = points[(index + n - 1) % n];
            const next = points[(index + 1) % n];
            const toPrevious = new smoothBuildingsThree.Vector2(previous.x - point.x, previous.y - point.y);
            const toNext = new smoothBuildingsThree.Vector2(next.x - point.x, next.y - point.y);
            const previousLength = toPrevious.length();
            const nextLength = toNext.length();
            if (previousLength < 0.05 || nextLength < 0.05) {
                return { start: point.clone(), end: point.clone() };
            }
            const cut = Math.min(radius, previousLength * 0.24, nextLength * 0.24);
            toPrevious.setLength(cut);
            toNext.setLength(cut);
            return {
                start: point.clone().add(toPrevious),
                end: point.clone().add(toNext)
            };
        });
        path.moveTo(corners[0].end.x, corners[0].end.y);
        for (let index = 1; index < n; index += 1) {
            path.lineTo(corners[index].start.x, corners[index].start.y);
            path.quadraticCurveTo(points[index].x, points[index].y, corners[index].end.x, corners[index].end.y);
        }
        path.lineTo(corners[0].start.x, corners[0].start.y);
        path.quadraticCurveTo(points[0].x, points[0].y, corners[0].end.x, corners[0].end.y);
        path.closePath();
        return true;
    }

    function makeSmoothBuildingShape(polygon, centerLng, centerLat) {
        const THREE = smoothBuildingsThree;
        if (!THREE || !Array.isArray(polygon) || !Array.isArray(polygon[0])) return null;
        const latitudeScale = Math.cos(centerLat * Math.PI / 180);
        const toPoints = (ring) => {
            if (!Array.isArray(ring)) return [];
            const coords = ring.filter((coordinate) => Array.isArray(coordinate) &&
                Number.isFinite(Number(coordinate[0])) && Number.isFinite(Number(coordinate[1])));
            if (coords.length > 2 && Math.abs(Number(coords[0][0]) - Number(coords[coords.length - 1][0])) < 1e-9 &&
                Math.abs(Number(coords[0][1]) - Number(coords[coords.length - 1][1])) < 1e-9) coords.pop();
            return coords.map((coordinate) => new THREE.Vector2(
                (Number(coordinate[0]) - centerLng) * 111319.49079327358 * latitudeScale,
                -(Number(coordinate[1]) - centerLat) * 111132.954
            ));
        };
        const outer = toPoints(polygon[0]);
        if (outer.length < 3) return null;
        const shape = new THREE.Shape();
        if (!roundedPathFromRing(shape, outer, SMOOTH_BUILDING_CORNER_RADIUS_M)) return null;
        for (let ringIndex = 1; ringIndex < polygon.length; ringIndex += 1) {
            const holePoints = toPoints(polygon[ringIndex]);
            if (holePoints.length < 3) continue;
            const hole = new THREE.Path();
            if (roundedPathFromRing(hole, holePoints, SMOOTH_BUILDING_CORNER_RADIUS_M * 0.6)) shape.holes.push(hole);
        }
        return shape;
    }

    function getBuildingPrincipalAxes(points) {
        let centerX = 0;
        let centerY = 0;
        points.forEach((point) => { centerX += point.x; centerY += point.y; });
        centerX /= points.length;
        centerY /= points.length;
        let xx = 0;
        let yy = 0;
        let xy = 0;
        points.forEach((point) => {
            const dx = point.x - centerX;
            const dy = point.y - centerY;
            xx += dx * dx;
            yy += dy * dy;
            xy += dx * dy;
        });
        const angle = 0.5 * Math.atan2(2 * xy, xx - yy);
        let axisU = new smoothBuildingsThree.Vector2(Math.cos(angle), Math.sin(angle));
        let axisV = new smoothBuildingsThree.Vector2(-axisU.y, axisU.x);
        const varianceU = xx * axisU.x * axisU.x + 2 * xy * axisU.x * axisU.y + yy * axisU.y * axisU.y;
        const varianceV = xx * axisV.x * axisV.x + 2 * xy * axisV.x * axisV.y + yy * axisV.y * axisV.y;
        if (varianceV > varianceU) {
            axisU = axisV;
            // axisV is rebuilt as the perpendicular that preserves a right-handed frame.
            axisV = new smoothBuildingsThree.Vector2(-axisU.y, axisU.x);
        }
        const projectedU = points.map((point) => (point.x - centerX) * axisU.x + (point.y - centerY) * axisU.y);
        const projectedV = points.map((point) => (point.x - centerX) * axisV.x + (point.y - centerY) * axisV.y);
        return {
            centerX,
            centerY,
            axisU,
            axisV,
            halfLength: (Math.max(...projectedU) - Math.min(...projectedU)) / 2,
            halfWidth: (Math.max(...projectedV) - Math.min(...projectedV)) / 2
        };
    }

    // 半円筒（かまぼこ）状の屋根を作る。
    // 短辺方向は半円に近い断面で持ち上げ、長辺方向は少しだけ絞って端部を丸める。
    function createKamabokoRoofGeometry(shape, roofRise, baseZ = 0) {
        const THREE = smoothBuildingsThree;
        const contour = shape.getPoints(12);
        if (!THREE || contour.length < 4 || !Number.isFinite(roofRise) || roofRise <= 0) return null;
        if (contour[0].distanceTo(contour[contour.length - 1]) < 1e-5) contour.pop();
        if (contour.length < 3) return null;

        const axes = getBuildingPrincipalAxes(contour);
        const local = contour.map((point) => {
            const dx = point.x - axes.centerX;
            const dy = point.y - axes.centerY;
            return {
                u: dx * axes.axisU.x + dy * axes.axisU.y,
                v: dx * axes.axisV.x + dy * axes.axisV.y
            };
        });
        const signedArea = local.reduce((sum, point, index) => {
            const next = local[(index + 1) % local.length];
            return sum + point.u * next.v - next.u * point.v;
        }, 0);
        const counterClockwise = signedArea > 0;
        const ringSegments = 16;
        const pointCount = local.length;
        const positions = [];
        const indices = [];

        for (let ring = 0; ring <= ringSegments; ring += 1) {
            const t = (ring / ringSegments) * Math.PI / 2;
            const acrossScale = Math.cos(t);
            const alongScale = 1 - 0.14 * Math.sin(t);
            const roofZ = roofRise * Math.sin(t);
            local.forEach((point) => {
                const u = point.u * alongScale;
                const v = point.v * acrossScale;
                const x = axes.centerX + axes.axisU.x * u + axes.axisV.x * v;
                const y = axes.centerY + axes.axisU.y * u + axes.axisV.y * v;
                positions.push(x, y, baseZ + roofZ);
            });
        }

        for (let ring = 0; ring < ringSegments; ring += 1) {
            const outerOffset = ring * pointCount;
            const innerOffset = (ring + 1) * pointCount;
            for (let point = 0; point < pointCount; point += 1) {
                const next = (point + 1) % pointCount;
                const a = outerOffset + point;
                const b = outerOffset + next;
                const c = innerOffset + point;
                const d = innerOffset + next;
                if (counterClockwise) indices.push(a, b, c, b, d, c);
                else indices.push(a, c, b, b, c, d);
            }
        }

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geometry.setIndex(indices);
        geometry.computeVertexNormals();
        geometry.computeBoundingSphere();
        return geometry;
    }

    function combineBuildingGeometries(geometries) {
        const THREE = smoothBuildingsThree;
        const positions = [];
        const indices = [];
        let vertexOffset = 0;
        geometries.forEach((geometry) => {
            if (!geometry) return;
            const position = geometry.getAttribute('position');
            if (!position) return;
            for (let index = 0; index < position.count; index += 1) {
                positions.push(position.getX(index), position.getY(index), position.getZ(index));
            }
            if (geometry.index) {
                const sourceIndices = geometry.index.array;
                for (let index = 0; index < sourceIndices.length; index += 1) indices.push(sourceIndices[index] + vertexOffset);
            } else {
                for (let index = 0; index < position.count; index += 1) indices.push(vertexOffset + index);
            }
            vertexOffset += position.count;
        });
        if (!positions.length || !indices.length) return null;
        const merged = new THREE.BufferGeometry();
        merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        merged.setIndex(indices);
        merged.computeVertexNormals();
        merged.computeBoundingSphere();
        return merged;
    }

    function createSmoothBuildingMesh(feature, materialByHeight) {
        const THREE = smoothBuildingsThree;
        const geometry = feature && feature.geometry;
        const properties = feature && feature.properties ? feature.properties : {};
        if (!THREE || !geometry || !geometry.coordinates) return [];
        const zoomHeightScale = Math.max(0, Math.min(1, mapLibreMap.getZoom() - 15));
        const sourceHeight = Number(properties.render_height);
        const sourceMinHeight = Math.max(0, Number(properties.render_min_height) || 0);
        const height = Number.isFinite(sourceHeight) ? sourceHeight * zoomHeightScale : NaN;
        const minHeight = sourceMinHeight;
        if (!Number.isFinite(height) || height - minHeight < 0.45) return [];

        const polygons = geometry.type === "Polygon" ? [geometry.coordinates] :
            (geometry.type === "MultiPolygon" ? geometry.coordinates : []);
        const output = [];
        polygons.forEach((polygon) => {
            const outerRing = polygon && polygon[0];
            if (!Array.isArray(outerRing) || outerRing.length < 4) return;
            const usable = outerRing.filter((point) => Array.isArray(point) && Number.isFinite(Number(point[0])) && Number.isFinite(Number(point[1])));
            if (usable.length > 3 && Math.abs(Number(usable[0][0]) - Number(usable[usable.length - 1][0])) < 1e-9 &&
                Math.abs(Number(usable[0][1]) - Number(usable[usable.length - 1][1])) < 1e-9) usable.pop();
            if (usable.length < 3) return;
            let centerLng = 0;
            let centerLat = 0;
            usable.forEach((point) => { centerLng += Number(point[0]); centerLat += Number(point[1]); });
            centerLng /= usable.length;
            centerLat /= usable.length;
            const shape = makeSmoothBuildingShape(polygon, centerLng, centerLat);
            if (!shape) return;

            const totalHeight = height - minHeight;
            const contour = shape.getPoints(12);
            if (contour.length > 3 && contour[0].distanceTo(contour[contour.length - 1]) < 1e-5) contour.pop();
            const axes = getBuildingPrincipalAxes(contour);
            const halfWidth = Math.max(0.25, axes.halfWidth);
            // 屋根の丸みをはっきり見せる。狭い建物は幅に合わせ、低い建物は高さに合わせて抑える。
            const roofRise = Math.min(2.8, halfWidth * 0.88, totalHeight * 0.40);
            const wallHeight = Math.max(0.18, totalHeight - roofRise);
            let wallGeometry;
            let roofGeometry;
            try {
                wallGeometry = new THREE.ExtrudeGeometry(shape, {
                    depth: wallHeight,
                    steps: 1,
                    bevelEnabled: false,
                    curveSegments: 12
                });
                wallGeometry.computeVertexNormals();
                roofGeometry = createKamabokoRoofGeometry(shape, roofRise, wallHeight);
                const combined = combineBuildingGeometries([wallGeometry, roofGeometry]);
                if (!combined) return;
                const material = materialByHeight(height);
                const mesh = new THREE.Mesh(combined, material);
                mesh.frustumCulled = true;

                let terrainHeight = 0;
                try {
                    terrainHeight = Number(mapLibreMap.queryTerrainElevation({ lng: centerLng, lat: centerLat })) || 0;
                } catch (_) { terrainHeight = 0; }
                const baseCoordinate = window.maplibregl.MercatorCoordinate.fromLngLat(
                    { lng: centerLng, lat: centerLat }, terrainHeight + minHeight
                );
                const scale = baseCoordinate.meterInMercatorCoordinateUnits();
                mesh.position.set(baseCoordinate.x, baseCoordinate.y, baseCoordinate.z);
                mesh.scale.set(scale, scale, scale);
                output.push(mesh);
            } catch (error) {
                console.debug('[Fushimi Map] A single kamaboko roof could not be generated:', error);
            } finally {
                wallGeometry?.dispose();
                roofGeometry?.dispose();
            }
        });
        return output;
    }

    function addSmoothBuildingMeshLayer(firstLabel) {
        if (!mapLibreMap || !smoothBuildingsThree || mapLibreMap.getLayer(SMOOTH_BUILDING_CUSTOM_LAYER_ID)) return;
        if (smoothBuildingsLayer && !mapLibreMap.getLayer(SMOOTH_BUILDING_CUSTOM_LAYER_ID)) smoothBuildingsLayer = null;
        const THREE = smoothBuildingsThree;
        const layer = {
            id: SMOOTH_BUILDING_CUSTOM_LAYER_ID,
            type: "custom",
            renderingMode: "3d",
            onAdd(map, gl) {
                this.map = map;
                this.scene = new THREE.Scene();
                this.camera = new THREE.Camera();
                this.materials = [
                    new THREE.MeshStandardMaterial({ color: "#eae7e1", roughness: 0.96, metalness: 0, side: THREE.DoubleSide }),
                    new THREE.MeshStandardMaterial({ color: "#e6e2dc", roughness: 0.96, metalness: 0, side: THREE.DoubleSide }),
                    new THREE.MeshStandardMaterial({ color: "#e1ddd6", roughness: 0.96, metalness: 0, side: THREE.DoubleSide })
                ];
                this.group = new THREE.Group();
                this.scene.add(this.group);
                this.scene.add(new THREE.AmbientLight(0xffffff, 1.05));
                const keyLight = new THREE.DirectionalLight(0xfff7e9, 0.48);
                keyLight.position.set(-0.8, -0.55, 1.6);
                this.scene.add(keyLight);
                try {
                    this.renderer = new THREE.WebGLRenderer({ canvas: map.getCanvas(), context: gl, antialias: true });
                    this.renderer.autoClear = false;
                    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
                    this.renderer.toneMapping = THREE.NoToneMapping;
                    this.ready = true;
                } catch (error) {
                    this.ready = false;
                    console.warn("[Fushimi Map] Shared WebGL renderer could not start; native extrusions remain visible.", error);
                }
            },
            render(_gl, renderInput) {
                if (!this.ready || !this.renderer || !this.camera) return;
                // MapLibre GL JS 6 supplies a CustomRenderMethodInput object.
                // Keep the matrix fallback for earlier compatible custom-layer signatures.
                const matrix = renderInput?.defaultProjectionData?.mainMatrix ||
                    renderInput?.modelViewProjectionMatrix || renderInput;
                if (!matrix || matrix.length !== 16) return;
                try {
                    this.camera.projectionMatrix.fromArray(matrix);
                    this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert();
                    this.renderer.resetState();
                    this.renderer.render(this.scene, this.camera);
                } catch (error) {
                    if (!this.renderErrorLogged) {
                        this.renderErrorLogged = true;
                        console.warn("[Fushimi Map] Rounded building mesh render skipped; native extrusions restored.", error);
                    }
                    this.ready = false;
                    try {
                        if (this.group) {
                            this.scene.remove(this.group);
                            disposeSmoothBuildingGroup(this.group);
                            this.group = new THREE.Group();
                            this.scene.add(this.group);
                        }
                        if (this.map && this.map.getLayer("fushimi-3d-buildings")) {
                            this.map.setLayoutProperty("fushimi-3d-buildings", "visibility", "visible");
                        }
                    } catch (_) {}
                }
            },
            onRemove() {
                disposeSmoothBuildingGroup(this.group);
                this.materials?.forEach((material) => material.dispose());
                this.renderer?.dispose();
                this.renderer = null;
                this.ready = false;
                if (smoothBuildingsLayer === this) smoothBuildingsLayer = null;
            }
        };
        try {
            mapLibreMap.addLayer(layer, firstLabel ? firstLabel.id : undefined);
            smoothBuildingsLayer = layer;
            console.info("[Fushimi Map] Kamaboko-style roof 3D mesh layer added.");
        } catch (error) {
            console.warn("[Fushimi Map] Rounded roof-wall mesh layer could not be added; native extrusions remain visible.", error);
        }
    }

    function scheduleSmoothBuildingRefresh(delay = 260) {
        if (!smoothBuildingsLayer || !mapLibreMap) return;
        if (smoothBuildingsRefreshTimer) window.clearTimeout(smoothBuildingsRefreshTimer);
        smoothBuildingsRefreshTimer = window.setTimeout(() => {
            smoothBuildingsRefreshTimer = 0;
            refreshSmoothBuildingMeshes();
        }, Math.max(0, Number(delay) || 0));
    }

    function getSmoothBuildingFeatureKey(feature, index) {
        const properties = feature?.properties || {};
        const geometry = feature?.geometry;
        const baseId = feature?.id != null ? `id:${feature.id}` :
            (properties.osm_id != null ? `osm:${properties.osm_id}` :
            (properties.id != null ? `prop:${properties.id}` : "anonymous"));
        const coordinatePairs = [];
        const visit = (value) => {
            if (!Array.isArray(value)) return;
            if (value.length >= 2 && Number.isFinite(Number(value[0])) && Number.isFinite(Number(value[1]))) {
                coordinatePairs.push([Number(value[0]), Number(value[1])]);
                return;
            }
            value.forEach(visit);
        };
        visit(geometry?.coordinates);
        if (!coordinatePairs.length) return `${baseId}|empty:${index}`;
        let minLng = Infinity, minLat = Infinity, maxLng = -Infinity, maxLat = -Infinity;
        coordinatePairs.forEach(([lng, lat]) => {
            minLng = Math.min(minLng, lng); minLat = Math.min(minLat, lat);
            maxLng = Math.max(maxLng, lng); maxLat = Math.max(maxLat, lat);
        });
        const quantize = (value) => Math.round(value * 100000);
        const sampleIndices = [0, Math.floor((coordinatePairs.length - 1) * 0.25),
            Math.floor((coordinatePairs.length - 1) * 0.5), Math.floor((coordinatePairs.length - 1) * 0.75),
            coordinatePairs.length - 1];
        const sample = [...new Set(sampleIndices)].map((index) => {
            const [lng, lat] = coordinatePairs[index];
            return `${quantize(lng)},${quantize(lat)}`;
        }).join(';');
        // Vector tiles may split one OSM building into several visible geometry fragments.
        // Include each fragment's bounds and sampled path so one ID does not discard siblings.
        return `${baseId}|${geometry?.type || 'geometry'}|${coordinatePairs.length}|${quantize(minLng)},${quantize(minLat)},${quantize(maxLng)},${quantize(maxLat)}|${sample}`;
    }

    function refreshSmoothBuildingMeshes() {
        if (!mapLibreMap || !smoothBuildingsLayer || !smoothBuildingsLayer.ready || !mapLibreMap.isStyleLoaded() ||
            !mapLibreMap.getLayer(SMOOTH_BUILDING_QUERY_LAYER_ID)) return;
        const now = Date.now();
        if (now - smoothBuildingsLastRefresh < 180) return;
        smoothBuildingsLastRefresh = now;
        try {
            const canvas = mapLibreMap.getCanvas();
            const width = canvas.clientWidth || canvas.width || 0;
            const height = canvas.clientHeight || canvas.height || 0;
            if (width < 80 || height < 80) return;
            const features = mapLibreMap.queryRenderedFeatures(
                [[0, 0], [width, height]],
                { layers: [SMOOTH_BUILDING_QUERY_LAYER_ID] }
            ) || [];
            const deduped = new Map();
            features.forEach((feature, index) => {
                const key = getSmoothBuildingFeatureKey(feature, index);
                if (!deduped.has(key)) deduped.set(key, feature);
            });
            const uniqueFeatures = Array.from(deduped.values());
            const featureSignature = `${mapLibreMap.getZoom().toFixed(3)}|${Array.from(deduped.keys()).sort().join("|")}`;
            // triggerRepaint()後にもidleは発火するため、同じ建物・ズームなら再メッシュ化しない。
            // これでアイドルイベントをきっかけにした無限再生成とCPU負荷を防ぐ。
            if (smoothBuildingsLayer.lastFeatureSignature === featureSignature) return;
            smoothBuildingsLayer.lastFeatureSignature = featureSignature;
            const THREE = smoothBuildingsThree;
            const showNativeBuildings = () => {
                if (mapLibreMap.getLayer("fushimi-3d-buildings")) {
                    mapLibreMap.setLayoutProperty("fushimi-3d-buildings", "visibility", "visible");
                }
            };
            // 表示範囲の建物を一部だけ差し替えると、残りが欠落するため、上限超過時は標準表示に戻す。
            if (uniqueFeatures.length > SMOOTH_BUILDING_MAX_FEATURES) {
                if (smoothBuildingsLayer.group) {
                    smoothBuildingsLayer.scene.remove(smoothBuildingsLayer.group);
                    disposeSmoothBuildingGroup(smoothBuildingsLayer.group);
                }
                smoothBuildingsLayer.group = new THREE.Group();
                smoothBuildingsLayer.scene.add(smoothBuildingsLayer.group);
                showNativeBuildings();
                mapLibreMap.triggerRepaint();
                if (smoothBuildingsLayer.lastFallbackReason !== "feature-limit") {
                    console.info("[Fushimi Map] Too many visible buildings for the kamaboko roof pass; native extrusions retained.", { count: uniqueFeatures.length });
                    smoothBuildingsLayer.lastFallbackReason = "feature-limit";
                }
                return;
            }
            const materialByHeight = (height) => height >= 30 ? smoothBuildingsLayer.materials[2] :
                (height >= 12 ? smoothBuildingsLayer.materials[1] : smoothBuildingsLayer.materials[0]);
            const nextGroup = new THREE.Group();
            let successfullyBuiltFeatures = 0;
            uniqueFeatures.forEach((feature) => {
                const meshes = createSmoothBuildingMesh(feature, materialByHeight);
                if (meshes.length) successfullyBuiltFeatures += 1;
                meshes.forEach((mesh) => nextGroup.add(mesh));
            });
            const coverage = uniqueFeatures.length ? successfullyBuiltFeatures / uniqueFeatures.length : 0;
            if (!nextGroup.children.length || coverage < 0.55) {
                disposeSmoothBuildingGroup(nextGroup);
                if (smoothBuildingsLayer.group) {
                    smoothBuildingsLayer.scene.remove(smoothBuildingsLayer.group);
                    disposeSmoothBuildingGroup(smoothBuildingsLayer.group);
                }
                smoothBuildingsLayer.group = new THREE.Group();
                smoothBuildingsLayer.scene.add(smoothBuildingsLayer.group);
                showNativeBuildings();
                if (smoothBuildingsLayer.lastFallbackReason !== "geometry-coverage") {
                    console.info("[Fushimi Map] Kamaboko roof coverage is incomplete; native extrusions retained.", {
                        visibleFeatures: uniqueFeatures.length,
                        generatedFeatures: successfullyBuiltFeatures
                    });
                    smoothBuildingsLayer.lastFallbackReason = "geometry-coverage";
                }
                mapLibreMap.triggerRepaint();
                return;
            }
            smoothBuildingsLayer.lastFallbackReason = "";
            if (smoothBuildingsLayer.group) {
                smoothBuildingsLayer.scene.remove(smoothBuildingsLayer.group);
                disposeSmoothBuildingGroup(smoothBuildingsLayer.group);
            }
            smoothBuildingsLayer.group = nextGroup;
            smoothBuildingsLayer.scene.add(nextGroup);
            // メッシュが用意できたあとで標準角柱を隠すため、失敗時も建物が消えない。
            if (mapLibreMap.getLayer("fushimi-3d-buildings")) {
                mapLibreMap.setLayoutProperty("fushimi-3d-buildings", "visibility", "none");
            }
            mapLibreMap.triggerRepaint();
            console.info("[Fushimi Map] Kamaboko-style curved roof meshes are active.", { meshCount: nextGroup.children.length, visibleFeatures: uniqueFeatures.length, generatedFeatures: successfullyBuiltFeatures, coverage: Math.round(coverage * 100) });
        } catch (error) {
            smoothBuildingsLayer.lastFeatureSignature = "";
            console.warn("[Fushimi Map] Rounded building mesh refresh failed; native buildings remain available.", error);
            if (mapLibreMap.getLayer("fushimi-3d-buildings")) {
                mapLibreMap.setLayoutProperty("fushimi-3d-buildings", "visibility", "visible");
            }
        }
    }

    function loadSmoothBuildingRenderer(firstLabel) {
        if (!mapLibreMap || !window.FUSHIMI_MAPLIBRE_ROUNDED_CORNERS || smoothBuildingsImportPromise) return;
        if (smoothBuildingsThree) {
            addSmoothBuildingMeshLayer(firstLabel);
            scheduleSmoothBuildingRefresh(420);
            return;
        }
        if (smoothBuildingsImportPromise) return;
        smoothBuildingsImportPromise = import(THREE_MODULE_URL).then((module) => {
            smoothBuildingsThree = module;
            smoothBuildingsImportPromise = null;
            if (!mapLibreMap || !mapLibreMap.isStyleLoaded()) return;
            const currentLabel = (mapLibreMap.getStyle().layers || []).find((layer) =>
                layer.type === "symbol" && layer.layout && layer.layout["text-field"]
            ) || firstLabel;
            addSmoothBuildingMeshLayer(currentLabel);
            scheduleSmoothBuildingRefresh(420);
        }).catch((error) => {
            smoothBuildingsImportPromise = null;
            console.warn("[Fushimi Map] Three.js kamaboko roof renderer is unavailable; using native 3D buildings.", error);
        });
    }

    function add3DBuildings() {
        if (!mapLibreMap || !mapLibreMap.isStyleLoaded() || isAdding3DBuildings) return;
        applyMapReadabilityStyle();
        if (mapLibreMap.getLayer("fushimi-3d-buildings")) {
            const label = (mapLibreMap.getStyle().layers || []).find((layer) => layer.type === "symbol" && layer.layout && layer.layout["text-field"]);
            loadSmoothBuildingRenderer(label);
            return;
        }
        const sourceId = getVectorSourceId();
        if (!sourceId) {
            console.warn("[Fushimi Map Test] The Positron style did not expose a vector source for 3D buildings.");
            return;
        }

        isAdding3DBuildings = true;
        try {
            const styleLayers = mapLibreMap.getStyle().layers || [];
            const firstLabel = styleLayers.find((layer) => layer.type === "symbol" && layer.layout && layer.layout["text-field"]);
            const queryLayer = {
                id: SMOOTH_BUILDING_QUERY_LAYER_ID,
                type: "fill",
                source: sourceId,
                "source-layer": "building",
                minzoom: 15,
                filter: ["all", ["has", "render_height"], ["!=", ["get", "hide_3d"], true]],
                paint: { "fill-color": "#ffffff", "fill-opacity": 0.006 }
            };
            const buildingLayer = {
                id: "fushimi-3d-buildings",
                type: "fill-extrusion",
                source: sourceId,
                "source-layer": "building",
                minzoom: 15,
                filter: ["all", ["has", "render_height"], ["!=", ["get", "hide_3d"], true]],
                paint: {
                    "fill-extrusion-color": [
                        "interpolate", ["linear"], ["get", "render_height"],
                        0, "#eae7e1", 12, "#e7e4de", 45, "#e4e1db", 120, "#e1ded8"
                    ],
                    "fill-extrusion-height": ["interpolate", ["linear"], ["zoom"], 15, 0, 16, ["coalesce", ["get", "render_height"], 0]],
                    "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
                    "fill-extrusion-opacity": 0.90,
                    "fill-extrusion-vertical-gradient": true
                },
                layout: window.FUSHIMI_MAPLIBRE_ROUNDED_CORNERS === true
                    ? { "fill-extrusion-rounded-corner-distance": 1.8 }
                    : undefined
            };
            // Query用の薄い平面レイヤーはThree.js対応端末だけに追加する。
            // v5フォールバック端末では余分な描画を増やさず、標準3D建物を使う。
            if (window.FUSHIMI_MAPLIBRE_ROUNDED_CORNERS === true && !mapLibreMap.getLayer(SMOOTH_BUILDING_QUERY_LAYER_ID)) {
                mapLibreMap.addLayer(queryLayer, firstLabel ? firstLabel.id : undefined);
            }
            mapLibreMap.addLayer(buildingLayer, firstLabel ? firstLabel.id : undefined);
            loadSmoothBuildingRenderer(firstLabel);
            console.info("[Fushimi Map] 3D buildings added.", {
                roundedFootprintCorners: window.FUSHIMI_MAPLIBRE_ROUNDED_CORNERS === true,
                roofShape: "kamaboko-style arched barrel roof (Three.js) when WebGL2 is available",
                pitchRange: [MIN_AUTO_PITCH, MAX_AUTO_PITCH]
            });
        } catch (error) {
            console.warn("[Fushimi Map Test] 3D buildings are unavailable in this style:", error);
        } finally {
            isAdding3DBuildings = false;
        }
    }

    // 2D/3Dの傾きはユーザー操作で決める。地図移動やタイル読込で自動上書きしない。
    // 既存イベントとの互換性のため関数だけ残す。
    function scheduleAutomaticPitch() {
        return;
    }

    function addTerrainSourcesIfNeeded() {
        if (!mapLibreMap) throw new Error("地図がまだ準備できていません。");
        if (!document.querySelector('link[data-fushimi-terrain-preconnect]')) {
            const preconnect = document.createElement("link");
            preconnect.rel = "preconnect";
            preconnect.href = "https://s3.amazonaws.com";
            preconnect.crossOrigin = "anonymous";
            preconnect.dataset.fushimiTerrainPreconnect = "true";
            document.head.appendChild(preconnect);
        }

        // DEMソースに地理的な境界を設けず、パンした先の標高タイルも読み込めるようにする。
        if (!mapLibreMap.getSource(TERRAIN_SOURCE_ID)) {
            mapLibreMap.addSource(TERRAIN_SOURCE_ID, {
                type: "raster-dem",
                tiles: [TERRAIN_TILE_URL],
                tileSize: 256,
                minzoom: 0,
                maxzoom: 15,
                encoding: "terrarium",
                attribution: TERRAIN_ATTRIBUTION
            });
        }
        if (!mapLibreMap.getSource(HILLSHADE_SOURCE_ID)) {
            mapLibreMap.addSource(HILLSHADE_SOURCE_ID, {
                type: "raster-dem",
                tiles: [TERRAIN_TILE_URL],
                tileSize: 256,
                minzoom: 0,
                maxzoom: 15,
                encoding: "terrarium",
                attribution: TERRAIN_ATTRIBUTION
            });
        }

        if (!mapLibreMap.getLayer(HILLSHADE_LAYER_ID)) {
            const layers = mapLibreMap.getStyle()?.layers || [];
            const firstLineOrSymbol = layers.find((layer) => layer.type === "line" || layer.type === "symbol");
            mapLibreMap.addLayer({
                id: HILLSHADE_LAYER_ID,
                type: "hillshade",
                source: HILLSHADE_SOURCE_ID,
                paint: {
                    "hillshade-exaggeration": 0.34,
                    "hillshade-shadow-color": "#68716d",
                    "hillshade-highlight-color": "#fff8e9",
                    "hillshade-illumination-direction": 335
                }
            }, firstLineOrSymbol ? firstLineOrSymbol.id : undefined);
        } else {
            mapLibreMap.setLayoutProperty(HILLSHADE_LAYER_ID, "visibility", "visible");
        }
    }

    let terrainEnableScheduled = false;
    let terrainEnableAttempts = 0;
    let terrainEnableTimer = 0;

    function waitForInitialTerrainFrame() {
        if (!mapLibreMap || !terrainEnabled) return;
        if (terrainReadyPollTimer) window.clearTimeout(terrainReadyPollTimer);
        terrainReadyStartedAt = Date.now();
        terrainInitialIdleSeen = false;
        mapLibreMap.once("idle", function () {
            terrainInitialIdleSeen = true;
        });

        const check = () => {
            terrainReadyPollTimer = 0;
            if (!mapLibreMap || !terrainEnabled) return;
            let elevation = null;
            try {
                elevation = mapLibreMap.queryTerrainElevation(mapLibreMap.getCenter());
            } catch (_) {
                elevation = null;
            }
            let demSourceLoaded = false;
            try {
                demSourceLoaded = typeof mapLibreMap.isSourceLoaded === "function"
                    ? mapLibreMap.isSourceLoaded(TERRAIN_SOURCE_ID)
                    : terrainInitialIdleSeen;
            } catch (_) {
                demSourceLoaded = false;
            }
            if (terrainInitialIdleSeen && demSourceLoaded && Number.isFinite(elevation)) {
                setMapLoadProgress(96);
                window.requestAnimationFrame(() => {
                    if (!mapLibreMap || !terrainEnabled) return;
                    setMapSurfaceReady(true);
                    console.info("[Fushimi Map] First visible map frame is terrain-enabled (3D-first startup).");
                });
                return;
            }
            if (Date.now() - terrainReadyStartedAt >= TERRAIN_FIRST_FRAME_TIMEOUT_MS) {
                markTerrainFailure(new Error("初回の標高タイル読み込みがタイムアウトしました。"));
                return;
            }
            terrainReadyPollTimer = window.setTimeout(check, 220);
        };
        check();
    }

    function markTerrainFailure(error) {
        terrainEnabled = false;
        terrainEnableScheduled = false;
        if (terrainEnableTimer) window.clearTimeout(terrainEnableTimer);
        if (terrainReadyPollTimer) window.clearTimeout(terrainReadyPollTimer);
        terrainEnableTimer = 0;
        terrainReadyPollTimer = 0;
        console.warn("[Fushimi Map] Fixed 3D terrain could not be enabled:", error);
        // DEMが使えない場合だけ、傾斜カメラのベースマップへフォールバックする。
        setMapSurfaceReady(true);
        showStatus(mapText("mapStatusTerrainError", "地形データを読み込めませんでした。地図は表示しています。通信環境を確認して再読み込みしてください。"), true);
    }

    function enableFixedTerrain() {
        if (!mapLibreMap || !loaded || terrainEnabled || terrainEnableScheduled) return;
        setMapLoadProgress(52);
        terrainEnableScheduled = true;
        terrainEnableAttempts = 0;

        // style.loadイベント直後はMapLibre内部のStyle更新が完了していない場合がある。
        // V176で動作していたDEMソース構成を使い、Styleが完全に準備できるまで短く待ってから登録する。
        const attempt = () => {
            terrainEnableTimer = 0;
            if (!mapLibreMap || !loaded || terrainEnabled) {
                terrainEnableScheduled = false;
                return;
            }

            if (typeof mapLibreMap.isStyleLoaded === "function" && !mapLibreMap.isStyleLoaded()) {
                terrainEnableAttempts += 1;
                if (terrainEnableAttempts <= 30) {
                    terrainEnableTimer = window.setTimeout(attempt, 150);
                    return;
                }
                markTerrainFailure(new Error("地図スタイルの準備が完了しませんでした。"));
                return;
            }

            try {
                addTerrainSourcesIfNeeded();
                mapLibreMap.setTerrain({ source: TERRAIN_SOURCE_ID, exaggeration: 1.35 });
                terrainEnabled = true;
                terrainEnableScheduled = false;
                setMapLoadProgress(72);
                console.info("[Fushimi Map] Fixed 3D terrain enabled; waiting for the initial DEM-backed idle frame.");
                waitForInitialTerrainFrame();
                scheduleOverlayProjection();
            } catch (error) {
                // Style切替の瞬間に当たったエラーだけは、次のフレームで再試行する。
                if (mapLibreMap && typeof mapLibreMap.isStyleLoaded === "function" && !mapLibreMap.isStyleLoaded() && terrainEnableAttempts < 30) {
                    terrainEnableAttempts += 1;
                    terrainEnableTimer = window.setTimeout(attempt, 150);
                    return;
                }
                markTerrainFailure(error);
            }
        };

        window.requestAnimationFrame(() => window.requestAnimationFrame(attempt));
    }

    function routeGradientAt(progress, beamColor = activeRouteStyle.beamColor) {
        const center = Math.max(0.055, Math.min(0.945, progress));
        const start = Math.max(0.001, center - 0.042);
        const end = Math.min(0.999, center + 0.042);
        return [
            "interpolate", ["linear"], ["line-progress"],
            0, "rgba(255,255,255,0)",
            start, "rgba(255,255,255,0)",
            center, beamColor,
            end, "rgba(255,255,255,0)",
            1, "rgba(255,255,255,0)"
        ];
    }

    function stopRouteBeamAnimation() {
        if (routeBeamFrame) window.cancelAnimationFrame(routeBeamFrame);
        routeBeamFrame = 0;
        routeBeamStart = 0;
        routeBeamLastPaint = 0;
    }

    function paintRouteBeam(timestamp) {
        routeBeamFrame = 0;
        if (!activeRouteGeoJSON || !mapLibreMap || !mapLibreMap.getLayer(ROUTE_BEAM_LAYER_ID)) return;
        if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        // 28fps is visually smooth while avoiding a continuous 60fps style update.
        if (timestamp - routeBeamLastPaint < 35) {
            routeBeamFrame = window.requestAnimationFrame(paintRouteBeam);
            return;
        }
        routeBeamLastPaint = timestamp;
        if (!routeBeamStart) routeBeamStart = timestamp;
        const phase = ((timestamp - routeBeamStart) % 3000) / 3000;
        const center = 0.055 + phase * 0.89;
        try {
            mapLibreMap.setPaintProperty(ROUTE_BEAM_LAYER_ID, "line-gradient", routeGradientAt(center));
        } catch (error) {
            console.warn("[Fushimi Map] Route beam animation paused:", error);
            return;
        }
        routeBeamFrame = window.requestAnimationFrame(paintRouteBeam);
    }

    function ensureNativeRouteLayers() {
        if (!mapLibreMap || !loaded || !mapLibreMap.isStyleLoaded()) return false;
        try {
            if (!mapLibreMap.getSource(ROUTE_SOURCE_ID)) {
                mapLibreMap.addSource(ROUTE_SOURCE_ID, {
                    type: "geojson",
                    lineMetrics: true,
                    data: activeRouteGeoJSON || { type: "FeatureCollection", features: [] }
                });
            }
            if (!mapLibreMap.getLayer(ROUTE_BASE_LAYER_ID)) {
                mapLibreMap.addLayer({
                    id: ROUTE_BASE_LAYER_ID,
                    type: "line",
                    source: ROUTE_SOURCE_ID,
                    layout: {
                        "line-cap": "round",
                        "line-join": "round",
                        "visibility": "visible"
                    },
                    paint: {
                        "line-color": activeRouteStyle.color,
                        "line-width": ["interpolate", ["linear"], ["zoom"], 13, 4.2, 17, 6.4, 19, 7.2],
                        "line-opacity": 1,
                        "line-blur": 0.18
                    }
                });
            }
            if (!mapLibreMap.getLayer(ROUTE_BEAM_LAYER_ID)) {
                mapLibreMap.addLayer({
                    id: ROUTE_BEAM_LAYER_ID,
                    type: "line",
                    source: ROUTE_SOURCE_ID,
                    layout: {
                        "line-cap": "round",
                        "line-join": "round",
                        "visibility": "visible"
                    },
                    paint: {
                        "line-gradient": routeGradientAt(0.18),
                        "line-width": ["interpolate", ["linear"], ["zoom"], 13, 2.3, 17, 3.6, 19, 4.0],
                        "line-opacity": 0.98,
                        "line-blur": 0.15
                    }
                });
            }
            // Existing layers can survive while the style is reused; always apply
            // the current planner.js route color so changing ROUTE_COLOR takes effect.
            mapLibreMap.setPaintProperty(ROUTE_BASE_LAYER_ID, "line-color", activeRouteStyle.color);
            mapLibreMap.setPaintProperty(ROUTE_BEAM_LAYER_ID, "line-gradient", routeGradientAt(0.18));
            return true;
        } catch (error) {
            console.warn("[Fushimi Map] Native terrain route layers could not be created:", error);
            return false;
        }
    }

    function normalizeRouteCoordinates(latLngs) {
        if (!Array.isArray(latLngs)) return [];
        const coordinates = [];
        latLngs.forEach((point) => {
            const lat = Number(Array.isArray(point) ? point[0] : point?.lat);
            const lng = Number(Array.isArray(point) ? point[1] : (point?.lng ?? point?.lon));
            if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return;
            const next = [lng, lat];
            const previous = coordinates[coordinates.length - 1];
            if (!previous || Math.abs(previous[0] - lng) > 1e-9 || Math.abs(previous[1] - lat) > 1e-9) coordinates.push(next);
        });
        return coordinates.length >= 2 ? coordinates : [];
    }

    function setRouteCoordinates(latLngs, style = {}) {
        const coordinates = normalizeRouteCoordinates(latLngs);
        if (coordinates.length < 2) return false;
        const requestedColor = String(style.color || "#FF9900").trim();
        const requestedBeamColor = String(style.beamColor || "#FFFFFF").trim();
        const isValidColor = (value) => {
            try { return !!(window.CSS && window.CSS.supports && window.CSS.supports("color", value)); }
            catch (_) { return false; }
        };
        activeRouteStyle = {
            color: isValidColor(requestedColor) ? requestedColor : "#FF9900",
            beamColor: isValidColor(requestedBeamColor) ? requestedBeamColor : "#FFFFFF"
        };
        activeRouteGeoJSON = {
            type: "FeatureCollection",
            features: [{
                type: "Feature",
                properties: { kind: "walking-route" },
                geometry: { type: "LineString", coordinates }
            }]
        };
        // A route can be requested before remote map tiles/style have finished
        // loading. Keep its geometry queued; handleMapStyleReady() will create
        // the native terrain layers and restore it as soon as the style is ready.
        if (!mapLibreMap) return false;
        if (!loaded || !mapLibreMap.isStyleLoaded()) return true;
        if (!ensureNativeRouteLayers()) return false;
        try {
            mapLibreMap.getSource(ROUTE_SOURCE_ID).setData(activeRouteGeoJSON);
            stopRouteBeamAnimation();
            if (!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
                routeBeamFrame = window.requestAnimationFrame(paintRouteBeam);
            } else {
                mapLibreMap.setPaintProperty(ROUTE_BEAM_LAYER_ID, "line-gradient", ["interpolate", ["linear"], ["line-progress"], 0, activeRouteStyle.beamColor, 1, activeRouteStyle.beamColor]);
            }
            return true;
        } catch (error) {
            console.warn("[Fushimi Map] Native route could not be displayed:", error);
            return false;
        }
    }

    function clearRouteCoordinates() {
        stopRouteBeamAnimation();
        activeRouteGeoJSON = null;
        activeRouteStyle = { color: "#FF9900", beamColor: "#FFFFFF" };
        if (!mapLibreMap || !loaded || !mapLibreMap.isStyleLoaded()) return;
        try {
            const source = mapLibreMap.getSource(ROUTE_SOURCE_ID);
            if (source) source.setData({ type: "FeatureCollection", features: [] });
        } catch (error) {
            console.warn("[Fushimi Map] Native route cleanup warning:", error);
        }
    }

    function restoreNativeRouteAfterStyleLoad() {
        if (!activeRouteGeoJSON) return;
        if (!ensureNativeRouteLayers()) return;
        try {
            mapLibreMap.getSource(ROUTE_SOURCE_ID).setData(activeRouteGeoJSON);
            if (!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
                stopRouteBeamAnimation();
                routeBeamFrame = window.requestAnimationFrame(paintRouteBeam);
            }
        } catch (error) {
            console.warn("[Fushimi Map] Route restore after style reload failed:", error);
        }
    }

    // MapLibreの地図操作を常時有効にする。
    // 地図の表示範囲を固定せず、パン・ズーム・2D/3D傾き・回転をユーザーに任せる。
    function enableFreeMapMovement() {
        if (!mapLibreMap) return;
        try { mapLibreMap.setMaxBounds(null); } catch (_) {}
        // MapLibre owns the base-map gestures. Leaflet's handlers are separately
        // disabled in bindLeaflet(); never turn MapLibre's native handlers off here.
        setNativeMapGesturesEnabled(true);
        try { mapLibreMap.scrollZoom?.setWheelZoomRate?.(1 / 450); } catch (_) {}

        const root = mapLibreMap.getContainer?.();
        const canvasContainer = mapLibreMap.getCanvasContainer?.();
        const canvas = mapLibreMap.getCanvas?.();
        if (root) root.style.pointerEvents = "auto";
        if (canvasContainer) {
            canvasContainer.style.pointerEvents = "auto";
            canvasContainer.style.touchAction = "none";
        }
        if (canvas) {
            canvas.style.pointerEvents = "auto";
            canvas.style.touchAction = "none";
            canvas.style.cursor = "grab";
        }
    }

    function compassLanguage() {
        const language = String(document.getElementById("languageSelect")?.value ||
            localStorage.getItem("language") || document.documentElement.lang || "ja").toLowerCase().slice(0, 2);
        const labels = {
            ja: "地図を北向きに戻す",
            en: "Reset map to north",
            zh: "将地图恢复为北向上",
            ko: "지도를 북쪽 위로 되돌리기"
        };
        return labels[language] || labels.ja;
    }

    function updateCompassControl() {
        if (!mapLibreMap || !compassNeedle || !compassButton) return;
        const bearing = Number(mapLibreMap.getBearing()) || 0;
        compassNeedle.style.transform = `rotate(${-bearing}deg)`;
        compassButton.classList.toggle("is-north-up", Math.abs(bearing) < 0.8);
        compassButton.setAttribute("aria-label", compassLanguage());
        compassButton.title = `${compassLanguage()} (${Math.round(((bearing % 360) + 360) % 360)}°)`;
    }

    function installCompassControl() {
        const mapRoot = document.getElementById("map");
        if (!mapRoot || mapRoot.querySelector(".fushimi-map-compass-control")) return;

        compassControl = document.createElement("div");
        compassControl.className = "fushimi-map-compass-control";
        compassControl.innerHTML = `
            <button type="button" class="fushimi-map-compass-button" aria-label="${compassLanguage()}" title="${compassLanguage()}">
                <svg class="fushimi-map-compass-svg" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
                    <circle class="fushimi-compass-ring" cx="24" cy="24" r="21" />
                    <g class="fushimi-compass-needle">
                        <text class="fushimi-compass-north-label" x="24" y="11.5" text-anchor="middle">N</text>
                        <path class="fushimi-compass-north" d="M24 13 L30.5 27 L24 23.5 L17.5 27 Z" />
                        <path class="fushimi-compass-south" d="M24 35 L17.5 21 L24 24.5 L30.5 21 Z" />
                    </g>
                    <circle class="fushimi-compass-center" cx="24" cy="24" r="2.2" />
                </svg>
            </button>`;
        compassButton = compassControl.querySelector("button");
        compassNeedle = compassControl.querySelector(".fushimi-compass-needle");
        compassButton.addEventListener("pointerdown", (event) => event.stopPropagation());
        compassButton.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();
            if (!mapLibreMap) return;
            programmaticCameraMove = true;
            try {
                mapLibreMap.resetNorth({ duration: 560, essential: true });
            } catch (_) {
                mapLibreMap.rotateTo(0, { duration: 560, essential: true });
            }
            mapLibreMap.once("moveend", function () {
                programmaticCameraMove = false;
                updateCompassControl();
            });
            window.setTimeout(function () {
                programmaticCameraMove = false;
                updateCompassControl();
            }, 1050);
        });
        mapRoot.appendChild(compassControl);
        document.getElementById("languageSelect")?.addEventListener("change", updateCompassControl);
        updateCompassControl();
    }

    function createMap() {
        const container = document.getElementById("maplibreBase");
        if (!container) return null;
        installMapGestureController();
        // MapLibre's canvas is absolutely positioned, so its host needs an explicit
        // full-map size; without this the canvas can initialize at zero height.
        container.style.position = "absolute";
        container.style.inset = "0";
        container.style.width = "100%";
        container.style.height = "100%";
        container.style.zIndex = "0";
        container.style.overflow = "hidden";

        const retry = retryButton();
        if (retry && retry.dataset.fushimiBound !== "true") {
            retry.dataset.fushimiBound = "true";
            retry.addEventListener("click", function () {
                if (!mapLibreMap) {
                    window.location.reload();
                    return;
                }
                loaded = false;
                styleReadyForCurrentStyle = false;
                terrainEnabled = false;
                terrainEnableScheduled = false;
                terrainEnableAttempts = 0;
                terrainInitialIdleSeen = false;
                if (terrainEnableTimer) window.clearTimeout(terrainEnableTimer);
                if (terrainReadyPollTimer) window.clearTimeout(terrainReadyPollTimer);
                terrainEnableTimer = 0;
                terrainReadyPollTimer = 0;
                setMapSurfaceReady(false);
                resetMapLoadProgress();
                showStatus(mapText("mapStatusReloading", "地図を再読み込みしています…"), false);
                if (loadTimeoutId) window.clearTimeout(loadTimeoutId);
                mapLibreMap.setStyle(STYLE_URL);
                loadTimeoutId = window.setTimeout(function () {
                    if (!loaded) showStatus(mapText("mapStatusRetry", "地図を読み込めません。通信環境を確認してください。"), true);
                }, 18000);
            });
        }

        if (!window.maplibregl || typeof window.maplibregl.Map !== "function") {
            showStatus(mapText("mapStatusInitError", "地図を起動できませんでした。通信環境を確認して再読み込みしてください。"), true);
            return null;
        }

        try {
            setMapSurfaceReady(false);
            resetMapLoadProgress();
            showStatus(mapText("mapStatusLoading", "地図を準備しています…"), false);
            if (loadTimeoutId) window.clearTimeout(loadTimeoutId);
            mapLibreMap = new window.maplibregl.Map({
                container,
                style: STYLE_URL,
                canvasContextAttributes: { antialias: true },
                center: DEFAULT_CENTER,
                zoom: DEFAULT_ZOOM - LEAFLET_ZOOM_OFFSET,
                minZoom: -1,
                // Allow close inspection beyond the old limit. Source tiles are
                // over-zoomed after their native maxzoom; map interaction remains available.
                maxZoom: MAX_MAPLIBRE_ZOOM,
                // 地図の移動範囲は固定しない。地形DEMにもboundsを設けない。
                maxBounds: null,
                dragPan: true,
                scrollZoom: true,
                doubleClickZoom: true,
                touchZoomRotate: true,
                touchPitch: true,
                pitch: DEFAULT_PITCH,
                bearing: 0,
                minPitch: MIN_AUTO_PITCH,
                maxPitch: MAX_AUTO_PITCH,
                bearingSnap: 6,
                dragRotate: true,
                pitchWithRotate: true,
                attributionControl: { compact: false },
                renderWorldCopies: false,
                cooperativeGestures: false,
                // High-DPI端末でのGPU描画負荷を抑え、初回表示を軽くする。
                pixelRatio: Math.min(window.devicePixelRatio || 1, 1.5),
                // 使わないズーム階層のタイルを抱え込みすぎない。
                maxTileCacheZoomLevels: 4,
                // ラベル衝突フェードを省略（このアプリでは地名テキストを非表示）。
                fadeDuration: 0,
                cancelPendingTileRequestsWhileZooming: true
            });
            installCompassControl();
            enableFreeMapMovement();

            function handleMapStyleReady() {
                if (!mapLibreMap || !mapLibreMap.isStyleLoaded()) return;
                if (styleReadyForCurrentStyle) {
                    restoreNativeRouteAfterStyleLoad();
                    return;
                }
                styleReadyForCurrentStyle = true;
                setMapLoadProgress(38);
                loaded = true;
                if (loadTimeoutId) window.clearTimeout(loadTimeoutId);
                loadTimeoutId = 0;
                container.classList.add("is-maplibre-loaded");
                showStatus(mapText("mapStatusFinishing", "地図を仕上げています…"), false);
                add3DBuildings();
                addMarkerProjectionReferenceLayer();
                // スタイル再読込後もドラッグ移動・ズームを必ず有効化する。
                enableFreeMapMovement();
                enableFixedTerrain();
                restoreNativeRouteAfterStyleLoad();
                if (mapLibreMap) mapLibreMap.resize();
                scheduleOverlayProjection();
            }

            // 2本指の上下で2D/3D、ひねりで回転。初期表示だけ45°にする。
            enableFreeMapMovement();

            mapLibreMap.on("load", function () {
                handleMapStyleReady();
                console.info("[Fushimi Map Test] OpenFreeMap style loaded; terrain is prepared before the first visible map frame.");
            });

            // style.load also fires after setStyle(); using it for readiness
            // makes the in-page retry button work after an initial style failure.
            mapLibreMap.on("style.load", handleMapStyleReady);

            mapLibreMap.on("error", function (event) {
                const message = event && event.error && event.error.message;
                console.warn("[Fushimi Map Test] MapLibre error:", message || event);
            });
            loadTimeoutId = window.setTimeout(function () {
                if (!loaded) showStatus(mapText("mapStatusRetry", "地図を読み込めません。通信環境を確認して再読み込みしてください。"), true);
            }, 18000);

            const mapRoot = document.getElementById("map");
            mapLibreMap.on("movestart", function () {
                mapRoot?.classList.add("is-camera-moving");
            });
            mapLibreMap.on("moveend", function () {
                mapRoot?.classList.remove("is-camera-moving");
                scheduleAutomaticPitch();
                scheduleSmoothBuildingRefresh(320);
            });
            mapLibreMap.on("dragstart", notifyUserMapGesture);
            mapLibreMap.on("rotate", updateCompassControl);
            mapLibreMap.on("move", updateCompassControl);
            mapLibreMap.on("rotatestart", notifyUserMapGesture);
            mapLibreMap.on("pitchstart", notifyUserMapGesture);
            mapLibreMap.on("zoomstart", notifyUserMapGesture);
            mapLibreMap.on("move", scheduleOverlayProjection);
            mapLibreMap.on("render", scheduleOverlayProjection);
            mapLibreMap.on("resize", scheduleOverlayProjection);
            mapLibreMap.on("terrain", scheduleOverlayProjection);
            mapLibreMap.on("idle", function () {
                scheduleOverlayProjection();
                // 建物タイル読み込み後も現在のユーザー指定角度を維持する。
                scheduleAutomaticPitch(120);
                // Three.js側のかまぼこ型屋根も、タイルがそろったタイミングで更新する。
                scheduleSmoothBuildingRefresh(180);
            });

            return mapLibreMap;
        } catch (error) {
            console.error("[Fushimi Map Test] MapLibre initialization failed:", error);
            showStatus(mapText("mapStatusWebglError", "このブラウザでは新しい地図を起動できませんでした。WebGL対応ブラウザか通信環境を確認して再読み込みしてください。"), true);
            return null;
        }
    }

    function bindLeaflet(leaflet) {
        leafletMap = leaflet;
        if (!mapLibreMap || !leafletMap) return false;
        ["dragging", "touchZoom", "doubleClickZoom", "scrollWheelZoom", "boxZoom", "keyboard"].forEach((name) => {
            const handler = leafletMap[name];
            if (handler && typeof handler.disable === "function") handler.disable();
        });
        const tilePane = leafletMap.getPanes()?.tilePane;
        if (tilePane) tilePane.style.display = "none";
        // Leaflet creates popupPane as a full-map transparent layer. The pane
        // must pass blank-map input through to MapLibre; real popup cards stay
        // interactive through the CSS rule added in V204.
        const popupPane = leafletMap.getPane?.("popupPane");
        if (popupPane) popupPane.style.setProperty("pointer-events", "none", "important");
        leafletMap.getContainer().style.background = "transparent";
        // Disable Leaflet's own marker zoom animation. MapLibre is the only visible
        // camera and markerProxy overlay is the only visible marker renderer.
        leafletMap.options.zoomAnimation = false;
        leafletMap.options.markerZoomAnimation = false;
        leafletMap.options.fadeAnimation = false;
        ensureMarkerOverlay();

        // V223: active walking routes are promoted from Leaflet's flat SVG pane
        // to MapLibre's native GeoJSON line layers. A single CSS homography can
        // align a flat overlay to the viewport, but it cannot follow the varying
        // elevations of a mountain slope. MapLibre's line layers are draped onto
        // the enabled terrain, so the route stays attached to the same DEM surface.
        let terrainRouteSyncFrame = 0;
        let terrainRouteSignature = "";
        function findPlannerRoutePath() {
            let found = null;
            const visit = (layer) => {
                if (!layer || found) return;
                const isPolygon = !!(window.L.Polygon && layer instanceof window.L.Polygon);
                if (!isPolygon && layer instanceof window.L.Polyline && layer.options?.pane === "plannerRoutePane") {
                    let points = layer.getLatLngs?.() || [];
                    // L.Polyline may return nested coordinates for multi-polylines.
                    while (Array.isArray(points) && points.length && Array.isArray(points[0])) points = points[0];
                    if (Array.isArray(points) && points.length >= 2 &&
                        Number.isFinite(Number(points[0]?.lat)) && Number.isFinite(Number(points[0]?.lng))) {
                        found = points.map((point) => [Number(point.lat), Number(point.lng)]);
                    }
                    return;
                }
                if (typeof layer.eachLayer === "function") layer.eachLayer(visit);
            };
            leafletMap.eachLayer(visit);
            return found;
        }

        function scheduleTerrainRouteSync() {
            if (terrainRouteSyncFrame) return;
            terrainRouteSyncFrame = window.requestAnimationFrame(() => {
                terrainRouteSyncFrame = 0;
                if (!leafletMap || !mapLibreMap) return;
                const engine = window.FushimiMapEngine;
                if (!engine || typeof engine.setRouteCoordinates !== "function") return;
                const pane = leafletMap.getPane("plannerRoutePane");
                const path = findPlannerRoutePath();
                if (!path || path.length < 2) {
                    if (terrainRouteSignature) engine.clearRouteCoordinates?.();
                    terrainRouteSignature = "";
                    if (pane) {
                        pane.style.removeProperty("visibility");
                        pane.style.removeProperty("pointer-events");
                    }
                    return;
                }
                // Stable signature avoids resetting the native beam animation on
                // unrelated marker/pane mutations.
                const signature = path.map(([lat, lng]) => `${lat.toFixed(7)},${lng.toFixed(7)}`).join(";");
                if (signature !== terrainRouteSignature) {
                    const applied = engine.setRouteCoordinates(path, { color: "#FF9900", beamColor: "#FFFFFF" });
                    if (!applied) return;
                    terrainRouteSignature = signature;
                }
                // Keep Leaflet's copy in the map for getBounds()/navigation logic,
                // but hide its flat SVG rendering after the terrain-draped copy is ready.
                if (pane) {
                    pane.style.setProperty("visibility", "hidden", "important");
                    pane.style.setProperty("pointer-events", "none", "important");
                }
            });
        }

        markerLayers.clear();
        markerProxyEntries.forEach((entry) => entry.element?.remove());
        markerProxyEntries.clear();
        leafletMap.eachLayer((layer) => {
            if (layer instanceof window.L.Marker) {
                markerLayers.add(layer);
                layer.on("move", scheduleOverlayProjection);
                concealLeafletMarkerElement(layer._icon);
                concealLeafletMarkerElement(layer._shadow);
            }
        });
        leafletMap.on("layeradd", (event) => {
            if (event.layer instanceof window.L.Marker) {
                markerLayers.add(event.layer);
                event.layer.on("move", scheduleOverlayProjection);
                concealLeafletMarkerElement(event.layer._icon);
                concealLeafletMarkerElement(event.layer._shadow);
                scheduleOverlayProjection();
            }
            scheduleTerrainRouteSync();
        });
        leafletMap.on("layerremove", (event) => {
            if (event.layer instanceof window.L.Marker) {
                markerLayers.delete(event.layer);
                event.layer.off("move", scheduleOverlayProjection);
                removeMarkerProxy(event.layer);
            }
            scheduleTerrainRouteSync();
        });

        // setIcon() replaces a marker DOM node without firing layeradd. Watch only
        // marker panes so the isolated proxy is rebuilt immediately after a swap.
        if (markerPaneObserver) markerPaneObserver.disconnect();
        if (typeof MutationObserver !== "undefined") {
            markerPaneObserver = new MutationObserver((records) => {
                records.forEach((record) => {
                    record.addedNodes.forEach((node) => {
                        if (node && node.nodeType === 1 && node.classList?.contains("leaflet-marker-icon")) {
                            concealLeafletMarkerElement(node);
                        }
                    });
                });
                scheduleOverlayProjection();
            });
            ["markerPane", "plannerNumberPane", "plannerCurrentPane"].forEach((name) => {
                const pane = leafletMap.getPane(name);
                if (pane) markerPaneObserver.observe(pane, { childList: true });
            });
        }

        function closeEnough(a, b) {
            return Math.abs(a - b) < 0.000001;
        }

        function syncLeafletFromMapLibre() {
            if (syncLock === "leaflet") return;
            const center = mapLibreMap.getCenter();
            const zoom = mapLibreMap.getZoom() + LEAFLET_ZOOM_OFFSET;
            const current = leafletMap.getCenter();
            if (closeEnough(current.lat, center.lat) &&
                closeEnough(current.lng, center.lng) &&
                Math.abs(leafletMap.getZoom() - zoom) < 0.005) return;
            syncLock = "maplibre";
            try {
                leafletMap.setView([center.lat, center.lng], zoom, { animate: false });
            } finally {
                syncLock = null;
            }
            // Camera movement schedules the overlay projection once per animation frame.
        }

        function syncMapLibreFromLeaflet() {
            if (syncLock === "maplibre") return;
            const center = leafletMap.getCenter();
            const zoom = leafletMap.getZoom() - LEAFLET_ZOOM_OFFSET;
            const current = mapLibreMap.getCenter();
            if (closeEnough(current.lat, center.lat) &&
                closeEnough(current.lng, center.lng) &&
                Math.abs(mapLibreMap.getZoom() - zoom) < 0.005) return;
            syncLock = "leaflet";
            try {
                // Omitted pitch/bearing preserve the current MapLibre 3D camera.
                mapLibreMap.jumpTo({ center: [center.lng, center.lat], zoom });
            } finally {
                syncLock = null;
            }
            // The MapLibre move event schedules the matching overlay projection.
        }

        // Sync on every camera frame, not only moveend. Otherwise the 3D base map
        // moves during a drag while Leaflet's vector overlays retain the old center.
        mapLibreMap.on("move", syncLeafletFromMapLibre);
        leafletMap.on("move", syncMapLibreFromLeaflet);
        leafletMap.on("moveend zoomend viewreset resize layeradd layerremove", scheduleOverlayProjection);

        // The MapLibre canvas is inside the Leaflet container; its native click
        // already bubbles to Leaflet. Avoid dispatching duplicate background clicks.

        syncLeafletFromMapLibre();
        scheduleOverlayProjection();
        scheduleTerrainRouteSync();
        window.setTimeout(function () { if (mapLibreMap) mapLibreMap.resize(); scheduleOverlayProjection(); scheduleTerrainRouteSync(); }, 250);
        return true;
    }

    function resize() {
        if (mapLibreMap) mapLibreMap.resize();
        scheduleOverlayProjection();
    }

    function zoomBy(delta) {
        const amount = Number(delta);
        if (!Number.isFinite(amount) || amount === 0) return false;
        if (!mapLibreMap) {
            if (!leafletMap) return false;
            const next = Math.max(0, Math.min(MAX_LEAFLET_ZOOM, leafletMap.getZoom() + amount));
            if (Math.abs(next - leafletMap.getZoom()) < 0.001) return false;
            leafletMap.setZoom(next, { animate: true });
            return true;
        }
        const current = mapLibreMap.getZoom();
        const min = Number.isFinite(mapLibreMap.getMinZoom?.()) ? mapLibreMap.getMinZoom() : 0;
        const max = Number.isFinite(mapLibreMap.getMaxZoom?.()) ? mapLibreMap.getMaxZoom() : MAX_MAPLIBRE_ZOOM;
        const next = Math.max(min, Math.min(max, current + amount));
        if (Math.abs(next - current) < 0.001) return false;
        programmaticCameraMove = true;
        mapLibreMap.zoomTo(next, { duration: 180, essential: true });
        mapLibreMap.once("moveend", function () { programmaticCameraMove = false; });
        window.setTimeout(function () { programmaticCameraMove = false; }, 500);
        return true;
    }

    function projectLatLng(latLng) {
        if (!mapLibreMap || !latLng) return null;
        const point = projectCoordinate(Number(latLng.lng), Number(latLng.lat));
        return point ? { x: point.x, y: point.y } : null;
    }

    function getCameraOffsetForPoint(targetPoint) {
        const canvas = mapLibreMap.getCanvas();
        const width = canvas.clientWidth || canvas.width;
        const height = canvas.clientHeight || canvas.height;
        // 選択した駅・スポットが画面端や下部パネルに隠れないよう、中央の安全領域へ寄せる。
        const desiredX = Number.isFinite(targetPoint?.x)
            ? Math.max(width * 0.30, Math.min(width * 0.70, targetPoint.x))
            : width * 0.5;
        const desiredY = Number.isFinite(targetPoint?.y)
            ? Math.max(height * 0.24, Math.min(height * 0.60, targetPoint.y))
            : height * 0.42;
        // A temporary offset places the chosen coordinate in the visible area
        // without changing MapLibre's persistent viewport padding.
        return [desiredX - width * 0.5, desiredY - height * 0.5];
    }

    function easeToCoordinate(latLng, targetPoint, zoom, duration = 700) {
        if (!mapLibreMap || !Array.isArray(latLng) || latLng.length < 2) return false;
        const coordinate = [Number(latLng[1]), Number(latLng[0])];
        if (!coordinate.every(Number.isFinite)) return false;
        const targetZoom = Number.isFinite(Number(zoom)) ? Number(zoom) - LEAFLET_ZOOM_OFFSET : mapLibreMap.getZoom();
        const animationDuration = Math.max(0, Number(duration) || 0);
        const options = { center: coordinate, zoom: targetZoom, offset: getCameraOffsetForPoint(targetPoint), duration: animationDuration, essential: true };
        programmaticCameraMove = true;
        if (animationDuration === 0) mapLibreMap.jumpTo(options);
        else mapLibreMap.easeTo(options);
        mapLibreMap.once("moveend", function () { programmaticCameraMove = false; });
        window.setTimeout(function () { programmaticCameraMove = false; }, Math.max(900, animationDuration + 250));
        return true;
    }

    function fitBounds(bounds, options = {}) {
        if (!mapLibreMap || !bounds) return false;
        const animationDuration = Number.isFinite(options.duration) ? options.duration : 650;
        programmaticCameraMove = true;
        mapLibreMap.fitBounds(bounds, {
            padding: options.padding || { top: 100, right: 56, bottom: 180, left: 56 },
            maxZoom: Number.isFinite(options.maxZoom) ? options.maxZoom - LEAFLET_ZOOM_OFFSET : 16,
            duration: animationDuration,
            essential: true
        });
        mapLibreMap.once("moveend", function () { programmaticCameraMove = false; });
        window.setTimeout(function () { programmaticCameraMove = false; }, Math.max(1000, animationDuration + 350));
        return true;
    }

    function followLocation(location) {
        if (!mapLibreMap || !location) return;
        const coordinate = [Number(location.lng), Number(location.lat)];
        if (!coordinate.every(Number.isFinite)) return;
        const duration = Number.isFinite(location.duration) ? location.duration : 650;
        const options = {
            center: coordinate,
            zoom: Number.isFinite(location.zoom) ? location.zoom - LEAFLET_ZOOM_OFFSET : mapLibreMap.getZoom(),
            offset: getCameraOffsetForPoint(location.targetPoint),
            // 現在の地図回転・傾きを尊重し、現在地追従で勝手に北向きへ戻さない。
            duration,
            essential: true
        };
        programmaticCameraMove = true;
        mapLibreMap.easeTo(options);
        mapLibreMap.once("moveend", function () { programmaticCameraMove = false; });
        window.setTimeout(function () { programmaticCameraMove = false; }, Math.max(1000, duration + 350));
    }

    function setNavigationMode() {
        // 既存ナビは開始時に北向きへ整える。画面上のコンパスでも随時復帰できる。
        if (!mapLibreMap) return;
        if (Math.abs(mapLibreMap.getBearing()) > 0.1) {
            programmaticCameraMove = true;
            mapLibreMap.easeTo({ bearing: 0, duration: 350, essential: true });
            mapLibreMap.once("moveend", function () { programmaticCameraMove = false; });
        }
        scheduleAutomaticPitch(80);
    }

    function setPitch(value) {
        if (!mapLibreMap) return false;
        const requested = Number(value);
        if (!Number.isFinite(requested)) return false;
        const pitch = Math.max(MIN_AUTO_PITCH, Math.min(MAX_AUTO_PITCH, requested));
        programmaticCameraMove = true;
        mapLibreMap.easeTo({ pitch, duration: 450, essential: true });
        mapLibreMap.once("moveend", function () { programmaticCameraMove = false; });
        return true;
    }

    window.FushimiMapEngine = {
        createMap,
        bindLeaflet,
        resize,
        zoomBy,
        getMaxZoom: function () { return MAX_LEAFLET_ZOOM; },
        getMap: function () { return mapLibreMap; },
        getZoom: function () { return mapLibreMap ? mapLibreMap.getZoom() + LEAFLET_ZOOM_OFFSET : null; },
        getStyleUrl: function () { return STYLE_URL; },
        projectLatLng,
        setRouteCoordinates,
        clearRouteCoordinates,
        easeToCoordinate,
        fitBounds,
        followLocation,
        setNavigationMode,
        // 互換用API。0°(2D)〜45°(3D)の範囲で角度を設定する。
        setPitch
    };
})();
