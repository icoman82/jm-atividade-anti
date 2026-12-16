/**
 * ============================================================================
 * JM Atividade Física — Discóbolo Frameless + Compositor WebGL Dual-Vídeo
 * Escultura 3D em mármore recortada direto no fundo da página, lente circular
 * Raio-X escura (36 ticks) e reprodução sincronizada de ambos os vídeos ao
 * clicar na estátua ou no botão Animar.
 * ============================================================================
 */

import { SITE_DATA } from "../config/siteData.js";

const blobUrlCache = new Map();

function resolveVideoUrl(src) {
  if (!src || !src.startsWith("data:")) return src;
  if (blobUrlCache.has(src)) return blobUrlCache.get(src);
  const comma = src.indexOf(",");
  if (comma === -1) return src;
  const header = src.slice(5, comma);
  const mime = header.split(";")[0] || "video/mp4";
  const binStr = atob(src.slice(comma + 1));
  const bytes = new Uint8Array(binStr.length);
  for (let i = 0; i < binStr.length; i++) {
    bytes[i] = binStr.charCodeAt(i);
  }
  const url = URL.createObjectURL(new Blob([bytes], { type: mime }));
  blobUrlCache.set(src, url);
  return url;
}

function parseCssColor(cssVal, fallback) {
  const s = (cssVal || "").trim();
  if (s.startsWith("#")) {
    let hex = s.slice(1);
    if (hex.length === 3) hex = hex.split("").map((c) => c + c).join("");
    if (hex.length === 6) {
      return [
        parseInt(hex.slice(0, 2), 16) / 255,
        parseInt(hex.slice(2, 4), 16) / 255,
        parseInt(hex.slice(4, 6), 16) / 255,
      ];
    }
  }
  const m = s.match(/rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/i);
  if (m) {
    return [Number(m[1]) / 255, Number(m[2]) / 255, Number(m[3]) / 255];
  }
  return fallback;
}

function buildRadialTicksSVG() {
  const ticks = [];
  for (let i = 0; i < 36; i++) {
    const deg = i * 10;
    const rad = (deg * Math.PI) / 180;
    const isCardinal = i % 9 === 0;
    const isMid = i % 3 === 0;
    const r1 = 100;
    const r2 = isCardinal ? 114 : isMid ? 110 : 107;
    const x1 = (120 + Math.cos(rad) * r1).toFixed(2);
    const y1 = (120 + Math.sin(rad) * r1).toFixed(2);
    const x2 = (120 + Math.cos(rad) * r2).toFixed(2);
    const y2 = (120 + Math.sin(rad) * r2).toFixed(2);
    ticks.push(
      `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--jm-xray-outer-ring)" stroke-width="${
        isCardinal ? "1.6" : "1"
      }" opacity="${isCardinal ? "0.9" : "0.55"}" />`
    );
  }
  return `
    <svg class="jm-disc-reticle" viewBox="0 0 240 240" aria-hidden="true">
      <circle cx="120" cy="120" r="99" fill="none" stroke="var(--jm-xray-outer-ring)" stroke-width="1.4" />
      <circle cx="120" cy="120" r="96" fill="none" stroke="var(--jm-xray-ring)" stroke-width="0.9" opacity="0.55" />
      ${ticks.join("")}
      <line x1="112" y1="120" x2="128" y2="120" stroke="var(--jm-bg)" stroke-width="1.3" opacity="0.9" />
      <line x1="120" y1="112" x2="120" y2="128" stroke="var(--jm-bg)" stroke-width="1.3" opacity="0.9" />
    </svg>
  `;
}

function createWebGLRenderer(canvas, stageEl) {
  const gl =
    canvas.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
      powerPreference: "high-performance",
    }) || canvas.getContext("experimental-webgl", { alpha: true, premultipliedAlpha: true });

  if (!gl) return null;

  const vsSrc = `
    attribute vec2 a_pos;
    varying vec2 v_uv;
    void main() {
      v_uv = a_pos * 0.5 + 0.5;
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  const fsSrc = `
    precision mediump float;
    varying vec2 v_uv;
    uniform sampler2D u_texSculpt;
    uniform sampler2D u_texAnat;
    uniform float u_sculptIsVideo;
    uniform float u_anatIsVideo;
    uniform vec2 u_lensCenter;
    uniform float u_lensRadius;
    uniform float u_fullXray;
    uniform vec3 u_xrayBg;
    uniform vec3 u_xrayRing;
    uniform float u_tintMode;
    uniform float u_transparentLensBg;

    vec4 extractForeground(vec4 tex, float isVideo) {
      if (isVideo < 0.5) {
        return tex;
      }
      float maxC = max(tex.r, max(tex.g, tex.b));
      float a = smoothstep(0.055, 0.165, maxC);
      vec3 straight = (a > 0.005) ? clamp(tex.rgb / max(a, 0.24), 0.0, 1.0) : vec3(0.0);
      return vec4(straight, a);
    }

    vec3 gradeAnatomy(vec3 col, float mode) {
      if (mode > 0.5 && mode < 1.5) {
        // B Ginásio: mais contraste frio e músculos vibrantes
        return clamp((col - 0.04) * 1.12 + vec3(0.0, 0.02, 0.015), 0.0, 1.0);
      }
      if (mode >= 1.5) {
        // C Mármore: leve temperatura clássica quente-petróleo
        return clamp(col * vec3(1.02, 0.99, 0.94) * 1.04, 0.0, 1.0);
      }
      return col;
    }

    void main() {
      vec4 sc = extractForeground(texture2D(u_texSculpt, v_uv), u_sculptIsVideo);
      vec4 an = extractForeground(texture2D(u_texAnat, v_uv), u_anatIsVideo);
      vec3 anCol = gradeAnatomy(an.rgb, u_tintMode);

      // Proporção fixa 9:16 (960 / 540 = 1.7777778) para círculo perfeito na tela
      vec2 d = vec2(v_uv.x - u_lensCenter.x, (v_uv.y - u_lensCenter.y) * 1.7777778);
      float dist = length(d);
      float edge = 0.0035;
      float lens = 1.0 - smoothstep(u_lensRadius - edge, u_lensRadius + edge, dist);
      float activeLens = lens * (1.0 - u_fullXray);

      // Quando a lente full-hero invertida cuida do fundo circular contínuo
      if (u_transparentLensBg > 0.5) {
        vec3 figCol = mix(mix(sc.rgb, anCol, u_fullXray), anCol, activeLens);
        float figAlpha = mix(mix(sc.a, an.a, u_fullXray), an.a, activeLens);
        gl_FragColor = vec4(figCol * figAlpha, figAlpha);
        return;
      }

      // Grade técnica discreta dentro da lente escura
      vec2 gridUv = fract(v_uv * vec2(22.0, 39.11));
      float gridLine = step(0.955, gridUv.x) + step(0.955, gridUv.y);
      vec3 lensBackdrop = mix(u_xrayBg, u_xrayRing, clamp(gridLine, 0.0, 1.0) * 0.15);
      vec3 insideCol = mix(lensBackdrop, anCol, an.a);

      // Fora da lente: escultura pura no fundo da página, ou anatomia completa em Raio-X Total
      vec3 outsideCol = mix(sc.rgb, anCol, u_fullXray);
      float outsideAlpha = mix(sc.a, an.a, u_fullXray);

      vec3 outPremul = mix(outsideCol * outsideAlpha, insideCol, activeLens);
      float outAlpha = mix(outsideAlpha, 1.0, activeLens);

      gl_FragColor = vec4(outPremul, outAlpha);
    }
  `;

  function compileShader(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  const vs = compileShader(gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) return null;

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;

  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  );
  const aPos = gl.getAttribLocation(prog, "a_pos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  function createTex(unitIndex) {
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unitIndex);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    // 1x1 transparent pixel placeholder until poster/video arrives
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([0, 0, 0, 0])
    );
    return tex;
  }

  const texSculpt = createTex(0);
  const texAnat = createTex(1);

  gl.uniform1i(gl.getUniformLocation(prog, "u_texSculpt"), 0);
  gl.uniform1i(gl.getUniformLocation(prog, "u_texAnat"), 1);

  const locs = {
    sculptIsVideo: gl.getUniformLocation(prog, "u_sculptIsVideo"),
    anatIsVideo: gl.getUniformLocation(prog, "u_anatIsVideo"),
    lensCenter: gl.getUniformLocation(prog, "u_lensCenter"),
    lensRadius: gl.getUniformLocation(prog, "u_lensRadius"),
    fullXray: gl.getUniformLocation(prog, "u_fullXray"),
    xrayBg: gl.getUniformLocation(prog, "u_xrayBg"),
    xrayRing: gl.getUniformLocation(prog, "u_xrayRing"),
    tintMode: gl.getUniformLocation(prog, "u_tintMode"),
    transparentLensBg: gl.getUniformLocation(prog, "u_transparentLensBg"),
  };

  let uploadedPosterSculpt = false;
  let uploadedPosterAnat = false;
  let lastTheme = "";
  let cachedBg = [11 / 255, 13 / 255, 12 / 255];
  let cachedRing = [214 / 255, 59 / 255, 44 / 255];
  let cachedMode = 0.0;

  function syncThemeUniforms() {
    const host = stageEl || document.documentElement;
    const themed = host.closest("[data-theme]") || document.documentElement;
    const theme = themed.getAttribute("data-theme") || "a";
    const mode = themed.getAttribute("data-mode") || document.documentElement.getAttribute("data-mode") || "light";
    const themeKey = `${theme}:${mode}`;
    if (themeKey === lastTheme) return;
    lastTheme = themeKey;
    const cs = getComputedStyle(host);
    cachedBg = parseCssColor(cs.getPropertyValue("--jm-xray-bg"), [11 / 255, 13 / 255, 12 / 255]);
    cachedRing = parseCssColor(cs.getPropertyValue("--jm-xray-ring"), [214 / 255, 59 / 255, 44 / 255]);
    cachedMode = theme === "b" ? 1.0 : theme === "c" ? 2.0 : 0.0;
  }

  return {
    draw({
      vidSculpt,
      vidAnat,
      posterSculpt,
      posterAnat,
      pctX,
      pctY,
      radiusUv,
      fullXrayBlend,
      transparentLensBg = false,
    }) {
      syncThemeUniforms();
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      const sculptReady = vidSculpt && vidSculpt.readyState >= 2;
      const anatReady = vidAnat && vidAnat.readyState >= 2;

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texSculpt);
      if (sculptReady) {
        try {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, vidSculpt);
        } catch (_) {}
      } else if (!uploadedPosterSculpt && posterSculpt && posterSculpt.complete && posterSculpt.naturalWidth > 0) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, posterSculpt);
        uploadedPosterSculpt = true;
      }

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, texAnat);
      if (anatReady) {
        try {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, vidAnat);
        } catch (_) {}
      } else if (!uploadedPosterAnat && posterAnat && posterAnat.complete && posterAnat.naturalWidth > 0) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, posterAnat);
        uploadedPosterAnat = true;
      }

      gl.uniform1f(locs.sculptIsVideo, sculptReady ? 1.0 : 0.0);
      gl.uniform1f(locs.anatIsVideo, anatReady ? 1.0 : 0.0);
      gl.uniform2f(locs.lensCenter, pctX / 100, 1.0 - pctY / 100);
      gl.uniform1f(locs.lensRadius, radiusUv);
      gl.uniform1f(locs.fullXray, fullXrayBlend);
      gl.uniform3fv(locs.xrayBg, cachedBg);
      gl.uniform3fv(locs.xrayRing, cachedRing);
      gl.uniform1f(locs.tintMode, cachedMode);
      gl.uniform1f(locs.transparentLensBg, transparentLensBg ? 1.0 : 0.0);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    },
    dispose() {
      gl.deleteTexture(texSculpt);
      gl.deleteTexture(texAnat);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}

function createCanvas2DFallback(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  return {
    draw({
      vidSculpt,
      vidAnat,
      posterSculpt,
      posterAnat,
      pctX,
      pctY,
      radiusUv,
      fullXrayBlend,
      transparentLensBg = false,
    }) {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const drawSrc = (vid, img) => {
        if (vid && vid.readyState >= 2) {
          ctx.drawImage(vid, 0, 0, w, h);
        } else if (img && img.complete && img.naturalWidth > 0) {
          ctx.drawImage(img, 0, 0, w, h);
        }
      };

      if (fullXrayBlend < 0.99) {
        drawSrc(vidSculpt, posterSculpt);
      }

      const cx = (pctX / 100) * w;
      const cy = (pctY / 100) * h;
      const r = radiusUv * w;

      ctx.save();
      if (fullXrayBlend < 0.5) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.clip();
        if (!transparentLensBg) {
          ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--jm-xray-bg").trim() || "#0B0D0C";
          ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
        } else {
          ctx.clearRect(cx - r, cy - r, r * 2, r * 2);
        }
      }
      drawSrc(vidAnat, posterAnat);
      ctx.restore();
    },
    dispose() {},
  };
}

export function mountDiscobolus(container, options = {}) {
  const {
    compact = false,
    initialZoneId = "core",
    onZoneChange = null,
    idPrefix = "hero",
    heroScope = null,
  } = options;

  let activeZoneId = initialZoneId;
  let fullXray = false;
  let fullXrayBlend = 0;
  let userInteracting = false;
  let isPlaying = false;

  const sculptureSrc = SITE_DATA.assets.sculpture;
  const anatomySrc = SITE_DATA.assets.anatomy;
  const sculptureVideoSrc = resolveVideoUrl(SITE_DATA.assets.sculptureVideo || "");
  const anatomyVideoSrc = resolveVideoUrl(SITE_DATA.assets.anatomyVideo || "");
  const useWebGLVideo = Boolean(!compact && sculptureVideoSrc && anatomyVideoSrc);
  const useHeroLens = Boolean(!compact && heroScope);

  const zones = SITE_DATA.anatomyZones;
  const activeZone = () => zones.find((z) => z.id === activeZoneId) || zones[1] || zones[0];
  const radialSVG = buildRadialTicksSVG();

  const bodyMarkup = useWebGLVideo
    ? `
      <canvas class="jm-disc-canvas" id="${idPrefix}-canvas" width="540" height="960" aria-label="Ilustração animada do Discóbolo com lente Raio-X muscular"></canvas>
      <video class="jm-disc-video-source" id="${idPrefix}-vid-sculpture" src="${sculptureVideoSrc}" muted playsinline preload="auto" aria-hidden="true"></video>
      <video class="jm-disc-video-source" id="${idPrefix}-vid-anatomy" src="${anatomyVideoSrc}" muted playsinline preload="auto" aria-hidden="true"></video>
    `
    : `
      <img class="jm-disc-layer jm-disc-layer--sculpture" src="${sculptureSrc}" alt="Escultura clássica do Discóbolo de Míron" />
      <div class="jm-disc-aperture" aria-hidden="true">
        <img class="jm-disc-layer jm-disc-layer--anatomy" src="${anatomySrc}" alt="" />
      </div>
    `;

  container.innerHTML = `
    <div class="jm-disc-showcase ${compact ? "jm-disc-showcase--compact" : ""}">
      <div class="jm-disc-stage ${useWebGLVideo ? "has-video" : ""}" id="${idPrefix}-stage" aria-label="Ilustração interativa do Discóbolo com lente Raio-X muscular">
        <div class="jm-disc-ruler" id="${idPrefix}-ruler" aria-hidden="true"></div>
        <div class="jm-disc-body">
          ${bodyMarkup}
        </div>

        ${
          useHeroLens
            ? ""
            : `<div class="jm-disc-lens-wrap" aria-hidden="true">${radialSVG}</div>`
        }

        <div class="jm-disc-ground" aria-hidden="true"></div>

        ${
          compact
            ? ""
            : zones
                .map(
                  (z) => `
          <button
            type="button"
            class="jm-disc-pin ${z.id === activeZoneId ? "is-active" : ""}"
            data-zone-id="${z.id}"
            style="left: ${z.x}%; top: ${z.y}%;"
            title="${z.label}"
            aria-label="Inspecionar ${z.label}">
            ${z.num}
          </button>
        `
                )
                .join("")
        }
      </div>

      ${
        compact
          ? ""
          : `
        <aside class="jm-xray-card" aria-live="polite">
          <div class="jm-xray-card__top">
            <span class="jm-xray-card__eyebrow">Raio-x do Juca</span>
            <div class="jm-xray-card__actions">
              ${
                useWebGLVideo
                  ? `<button type="button" class="jm-xray-play-btn" id="${idPrefix}-btn-play" aria-pressed="false">▶ Animar</button>`
                  : ""
              }
              <button type="button" class="jm-xray-total-btn" id="${idPrefix}-btn-total" aria-pressed="false">
                Raio-X Total
              </button>
            </div>
          </div>

          <h3 class="jm-xray-card__title" data-zone-title>${activeZone().label}</h3>
          <p class="jm-xray-card__desc" data-zone-desc>${activeZone().jucaNote}</p>

          <div class="jm-xray-card__zones">
            ${zones
              .map(
                (z) => `
              <button
                type="button"
                class="jm-xray-chip ${z.id === activeZoneId ? "is-active" : ""}"
                data-zone-btn="${z.id}">
                ${z.num} · ${z.label}
              </button>
            `
              )
              .join("")}
          </div>
        </aside>
      `
      }
    </div>
  `;

  const stage = container.querySelector(`#${idPrefix}-stage`);
  const rulerEl = container.querySelector(`#${idPrefix}-ruler`);
  const btnTotal = container.querySelector(`#${idPrefix}-btn-total`);
  const btnPlay = container.querySelector(`#${idPrefix}-btn-play`);
  const canvas = useWebGLVideo ? container.querySelector(`#${idPrefix}-canvas`) : null;
  const vidSculpt = useWebGLVideo ? container.querySelector(`#${idPrefix}-vid-sculpture`) : null;
  const vidAnat = useWebGLVideo ? container.querySelector(`#${idPrefix}-vid-anatomy`) : null;

  let heroInvertLens = null;
  let heroLensGrid = null;
  let heroReticleLayer = null;

  if (useHeroLens) {
    heroScope
      .querySelectorAll(".jm-hero-invert-lens, .jm-hero-lens-grid, .jm-hero-reticle-layer")
      .forEach((el) => el.remove());

    heroInvertLens = document.createElement("div");
    heroInvertLens.className = "jm-hero-invert-lens";
    heroInvertLens.setAttribute("aria-hidden", "true");

    heroLensGrid = document.createElement("div");
    heroLensGrid.className = "jm-hero-lens-grid";
    heroLensGrid.setAttribute("aria-hidden", "true");

    heroReticleLayer = document.createElement("div");
    heroReticleLayer.className = "jm-hero-reticle-layer";
    heroReticleLayer.setAttribute("aria-hidden", "true");
    heroReticleLayer.innerHTML = radialSVG;

    heroScope.append(heroInvertLens, heroLensGrid, heroReticleLayer);
  }

  let posterSculpt = null;
  let posterAnat = null;
  let renderer = null;

  if (useWebGLVideo && canvas) {
    posterSculpt = new Image();
    posterSculpt.src = sculptureSrc;
    posterAnat = new Image();
    posterAnat.src = anatomySrc;

    renderer = createWebGLRenderer(canvas, stage) || createCanvas2DFallback(canvas);
  }

  let targetX = activeZone().x;
  let targetY = activeZone().y;
  let currentX = targetX;
  let currentY = targetY;
  let angle = 0;
  let rafId = null;

  function setPlayUI(playing) {
    isPlaying = playing;
    stage.classList.toggle("is-playing", playing);
    if (btnPlay) {
      btnPlay.classList.toggle("is-active", playing);
      btnPlay.setAttribute("aria-pressed", playing ? "true" : "false");
      btnPlay.textContent = playing ? "❚❚ Pausar" : "▶ Animar";
    }
  }

  function resetVideosToPose0() {
    if (!vidSculpt || !vidAnat) return;
    vidSculpt.pause();
    vidAnat.pause();
    try {
      vidSculpt.currentTime = 0.04;
      vidAnat.currentTime = 0.04;
    } catch (_) {}
    setPlayUI(false);
  }

  if (vidSculpt && vidAnat) {
    const initSeek = (vid) => {
      if (vid.readyState >= 1 && vid.paused) {
        try {
          vid.currentTime = 0.04;
        } catch (_) {}
      }
    };
    vidSculpt.addEventListener("loadedmetadata", () => initSeek(vidSculpt), { once: true });
    vidAnat.addEventListener("loadedmetadata", () => initSeek(vidAnat), { once: true });
    vidSculpt.addEventListener("ended", resetVideosToPose0);
  }

  function togglePlayAnimation() {
    if (!vidSculpt || !vidAnat) return;
    if (!vidSculpt.paused) {
      vidSculpt.pause();
      vidAnat.pause();
      setPlayUI(false);
      return;
    }
    const dur = vidSculpt.duration || 5;
    if (vidSculpt.currentTime >= dur - 0.15 || vidSculpt.currentTime < 0.01) {
      vidSculpt.currentTime = 0.04;
      vidAnat.currentTime = 0.04;
    } else {
      vidAnat.currentTime = vidSculpt.currentTime;
    }
    setPlayUI(true);
    Promise.all([vidSculpt.play(), vidAnat.play()]).catch(() => {
      setPlayUI(false);
    });
  }

  function applyZoneUI(zoneId, notifyCallback = true) {
    if (activeZoneId === zoneId) return;
    activeZoneId = zoneId;
    const z = activeZone();

    container.querySelectorAll("[data-zone-id]").forEach((el) => {
      el.classList.toggle("is-active", el.getAttribute("data-zone-id") === zoneId);
    });
    container.querySelectorAll("[data-zone-btn]").forEach((el) => {
      el.classList.toggle("is-active", el.getAttribute("data-zone-btn") === zoneId);
    });

    const titleEl = container.querySelector("[data-zone-title]");
    const descEl = container.querySelector("[data-zone-desc]");
    if (titleEl) titleEl.textContent = z.label;
    if (descEl) descEl.textContent = z.jucaNote;

    if (notifyCallback && onZoneChange) onZoneChange(z);
  }

  function detectNearestZone(pctX, pctY) {
    if (compact) return;
    let best = null;
    let bestDist = Infinity;
    for (const z of zones) {
      const dist = Math.hypot(pctX - z.x, pctY - z.y);
      if (dist < bestDist) {
        bestDist = dist;
        best = z;
      }
    }
    const curr = activeZone();
    const currDist = Math.hypot(pctX - curr.x, pctY - curr.y);
    if (best && best.id !== activeZoneId && bestDist <= 22 && bestDist + 3.5 < currDist) {
      applyZoneUI(best.id, false);
    }
  }

  function getLensRadiusPx() {
    const sw = stage.clientWidth || 420;
    const rw = rulerEl ? rulerEl.getBoundingClientRect().width : 0;
    return rw > 10 ? rw : compact ? 52 : Math.max(84, Math.min(126, sw * 0.25));
  }

  function getLensRadiusUv() {
    const sw = stage.clientWidth || 420;
    return getLensRadiusPx() / sw;
  }

  function applyCoords() {
    stage.style.setProperty("--xray-x", `${currentX.toFixed(2)}%`);
    stage.style.setProperty("--xray-y", `${currentY.toFixed(2)}%`);
    if (useHeroLens) {
      const heroRect = heroScope.getBoundingClientRect();
      const stageRect = stage.getBoundingClientRect();
      if (heroRect.width && stageRect.width && stageRect.height) {
        const heroPxX = stageRect.left - heroRect.left + (currentX / 100) * stageRect.width;
        const heroPxY = stageRect.top - heroRect.top + (currentY / 100) * stageRect.height;
        const pxR = getLensRadiusPx();
        heroScope.style.setProperty("--hero-lens-x", `${heroPxX.toFixed(2)}px`);
        heroScope.style.setProperty("--hero-lens-y", `${heroPxY.toFixed(2)}px`);
        heroScope.style.setProperty("--hero-lens-r", `${pxR.toFixed(2)}px`);
      }
    }
  }
  applyCoords();

  function tick() {
    if (!document.body.contains(stage)) {
      cancelAnimationFrame(rafId);
      if (renderer) renderer.dispose();
      return;
    }

    // Lock estrito entre os dois vídeos em reprodução simultânea
    if (vidSculpt && vidAnat && !vidSculpt.paused) {
      if (Math.abs(vidAnat.currentTime - vidSculpt.currentTime) > 0.035) {
        vidAnat.currentTime = vidSculpt.currentTime;
      }
    }

    if (!userInteracting && !fullXray) {
      angle += 0.015;
      const z = activeZone();
      targetX = z.x + Math.cos(angle) * 2.8;
      targetY = z.y + Math.sin(angle * 0.85) * 2.8;
    }
    currentX += (targetX - currentX) * 0.18;
    currentY += (targetY - currentY) * 0.18;
    fullXrayBlend += ((fullXray ? 1 : 0) - fullXrayBlend) * 0.16;
    applyCoords();

    if (renderer) {
      renderer.draw({
        vidSculpt,
        vidAnat,
        posterSculpt,
        posterAnat,
        pctX: currentX,
        pctY: currentY,
        radiusUv: getLensRadiusUv(),
        fullXrayBlend,
        transparentLensBg: useHeroLens,
      });
    }

    rafId = requestAnimationFrame(tick);
  }
  rafId = requestAnimationFrame(tick);

  function movePointerToEvent(e) {
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const pctX = Math.max(8, Math.min(92, ((clientX - rect.left) / rect.width) * 100));
    const pctY = Math.max(8, Math.min(92, ((clientY - rect.top) / rect.height) * 100));
    targetX = pctX;
    targetY = pctY;
    detectNearestZone(pctX, pctY);
  }

  function movePointerToHeroEvent(e) {
    const heroRect = heroScope.getBoundingClientRect();
    const stageRect = stage.getBoundingClientRect();
    if (!heroRect.width || !stageRect.width || !stageRect.height) return;
    const cx = Math.max(heroRect.left, Math.min(heroRect.right, e.clientX));
    const cy = Math.max(heroRect.top, Math.min(heroRect.bottom, e.clientY));
    const pctX = ((cx - stageRect.left) / stageRect.width) * 100;
    const pctY = ((cy - stageRect.top) / stageRect.height) * 100;
    targetX = pctX;
    targetY = pctY;
    detectNearestZone(pctX, pctY);
  }

  let onHeroEnter = null;
  let onHeroMove = null;
  let onHeroLeave = null;

  if (useHeroLens) {
    onHeroEnter = (e) => {
      if (e.pointerType === "touch") return;
      userInteracting = true;
    };
    onHeroMove = (e) => {
      if (e.pointerType === "touch") return;
      if (e.target && e.target.closest(".jm-xray-card")) {
        userInteracting = false;
        return;
      }
      userInteracting = true;
      movePointerToHeroEvent(e);
    };
    onHeroLeave = (e) => {
      if (e.pointerType === "touch") return;
      userInteracting = false;
    };
    heroScope.addEventListener("pointerenter", onHeroEnter);
    heroScope.addEventListener("pointermove", onHeroMove);
    heroScope.addEventListener("pointerleave", onHeroLeave);
  } else {
    stage.addEventListener("pointerenter", () => {
      userInteracting = true;
    });
    stage.addEventListener("pointermove", (e) => {
      userInteracting = true;
      movePointerToEvent(e);
    });
    stage.addEventListener("pointerleave", () => {
      userInteracting = false;
    });
  }

  stage.addEventListener(
    "touchstart",
    (e) => {
      userInteracting = true;
      movePointerToEvent(e);
    },
    { passive: true }
  );
  stage.addEventListener(
    "touchmove",
    (e) => {
      userInteracting = true;
      movePointerToEvent(e);
    },
    { passive: true }
  );

  if (useWebGLVideo) {
    stage.addEventListener("click", (e) => {
      if (e.target.closest(".jm-disc-pin")) return;
      togglePlayAnimation();
    });
  }

  if (btnPlay) {
    btnPlay.addEventListener("click", (e) => {
      e.stopPropagation();
      togglePlayAnimation();
    });
  }

  function selectZone(zoneId) {
    applyZoneUI(zoneId, true);
    const z = activeZone();
    userInteracting = false;
    targetX = z.x;
    targetY = z.y;
  }

  container.querySelectorAll("[data-zone-id]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      selectZone(btn.getAttribute("data-zone-id"));
    });
  });

  container.querySelectorAll("[data-zone-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectZone(btn.getAttribute("data-zone-btn"));
    });
  });

  if (btnTotal) {
    btnTotal.addEventListener("click", () => {
      fullXray = !fullXray;
      stage.classList.toggle("is-full-xray", fullXray);
      if (useHeroLens) heroScope.classList.toggle("is-full-xray", fullXray);
      btnTotal.classList.toggle("is-active", fullXray);
      btnTotal.setAttribute("aria-pressed", fullXray ? "true" : "false");
      btnTotal.textContent = fullXray ? "Voltar Lupa" : "Raio-X Total";
    });
  }

  return {
    destroy() {
      cancelAnimationFrame(rafId);
      if (vidSculpt) vidSculpt.pause();
      if (vidAnat) vidAnat.pause();
      if (renderer) renderer.dispose();
      if (useHeroLens) {
        if (onHeroEnter) heroScope.removeEventListener("pointerenter", onHeroEnter);
        if (onHeroMove) heroScope.removeEventListener("pointermove", onHeroMove);
        if (onHeroLeave) heroScope.removeEventListener("pointerleave", onHeroLeave);
        heroScope.classList.remove("is-full-xray");
        if (heroInvertLens) heroInvertLens.remove();
        if (heroLensGrid) heroLensGrid.remove();
        if (heroReticleLayer) heroReticleLayer.remove();
      }
    },
  };
}
