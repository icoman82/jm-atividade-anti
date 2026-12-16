/**
 * ============================================================================
 * Tela 01 — Comparador das 3 Identidades (A Anatomia, B Ginásio, C Mármore)
 * Cada amostra é renderizada em um quadro isolado [data-theme="a|b|c"].
 * ============================================================================
 */

import { SITE_DATA } from "../../config/siteData.js";
import { getState, setTheme, setView, setIdentityMode, getBrand } from "../state.js";
import { mountDiscobolus } from "../discobolus.js";

const activeMountHandles = [];

export function renderIdentitiesView(root) {
  while (activeMountHandles.length) {
    const h = activeMountHandles.pop();
    if (h && h.destroy) h.destroy();
  }

  const state = getState();
  const brand = getBrand();
  const mode = state.identityViewMode || "compare";
  const focusId = state.identityFocus || "a";
  const list =
    mode === "single"
      ? [SITE_DATA.identities[focusId]]
      : [SITE_DATA.identities.a, SITE_DATA.identities.b, SITE_DATA.identities.c];

  root.innerHTML = `
    <section class="jm-id-header">
      <div class="jm-container">
        <span class="jm-eyebrow">[ Identidades Visuais ]</span>
        <h1 class="jm-h1" style="margin-top: 10px; font-size: clamp(2.1rem, 4.2vw, 3.4rem);">
          Três direções para a ${brand.name}
        </h1>
        <p class="jm-lead" style="margin-top: 14px;">
          Abaixo está uma amostra viva de 1 tela para cada proposta: <strong>A Anatomia</strong>, <strong>B Ginásio</strong> e <strong>C Mármore</strong>.
          Passe o mouse sobre o Discóbolo em qualquer quadro ou aplique no site inteiro.
        </p>

        <div class="jm-id-toolbar">
          <div style="display: flex; flex-wrap: wrap; gap: 8px;">
            <button type="button" class="jm-btn jm-btn--sm ${mode === "compare" ? "jm-btn--primary" : "jm-btn--secondary"}" data-id-mode="compare">
              Ver as 3 lado a lado
            </button>
            <button type="button" class="jm-btn jm-btn--sm ${mode === "single" && focusId === "a" ? "jm-btn--primary" : "jm-btn--secondary"}" data-id-mode="single" data-id-focus="a">
              Foco: A Anatomia
            </button>
            <button type="button" class="jm-btn jm-btn--sm ${mode === "single" && focusId === "b" ? "jm-btn--primary" : "jm-btn--secondary"}" data-id-mode="single" data-id-focus="b">
              Foco: B Ginásio
            </button>
            <button type="button" class="jm-btn jm-btn--sm ${mode === "single" && focusId === "c" ? "jm-btn--primary" : "jm-btn--secondary"}" data-id-mode="single" data-id-focus="c">
              Foco: C Mármore
            </button>
          </div>
          <span class="jm-eyebrow">Ativa no site: ${SITE_DATA.identities[state.theme].code}</span>
        </div>
      </div>
    </section>

    <div class="jm-container">
      <div class="jm-id-grid ${mode === "single" ? "is-single" : ""}">
        ${list
          .map(
            (id) => `
          <article class="jm-id-card ${state.theme === id.id ? "is-chosen" : ""}" data-theme="${id.id}">
            <div class="jm-id-card__meta">
              <div class="jm-id-card__badge-row">
                <span class="jm-id-card__code">${id.code}</span>
                <span class="jm-id-card__tag">${id.badge}</span>
              </div>
              <p style="margin: 0 0 8px; font-size: 0.94rem; color: var(--jm-ink-muted);">${id.summary}</p>
              <span style="font-family: var(--jm-font-mono); font-size: 0.72rem; color: var(--jm-ink-soft);">${id.typography}</span>
            </div>

            <div class="jm-id-card__screen">
              <div class="jm-sample-nav">
                <strong style="font-family: var(--jm-font-display); font-size: 0.98rem;">
                  ${brand.shortMark}<span style="color: var(--jm-cta);">.</span> ${brand.name}
                </strong>
                <span style="padding: 4px 10px; border-radius: var(--jm-radius-btn); border: 1px solid var(--jm-border-strong); font-size: 0.76rem; font-weight: 600;">
                  Marcar avaliação
                </span>
              </div>

              <div class="jm-sample-hero">
                <div>
                  <span class="jm-eyebrow" style="font-size: 0.68rem;">${brand.trainerName} · 35+</span>
                  <h2 class="jm-sample-title">Ninguém nasce estátua.</h2>
                  <p style="margin: 0 0 14px; font-size: 0.9rem; color: var(--jm-ink-muted);">${id.sampleQuote}</p>
                  <button type="button" class="jm-btn jm-btn--primary jm-btn--sm" data-apply-and-go="${id.id}">
                    Abrir Landing em ${id.name}
                  </button>
                </div>

                <div data-sample-discobolus="${id.id}"></div>
              </div>

              <div class="jm-swatches">
                ${id.swatches
                  .map(
                    (sw) => `
                  <div class="jm-swatch">
                    <div class="jm-swatch__color" style="background-color: ${sw.hex};"></div>
                    <span class="jm-swatch__hex">${sw.label}<br/>${sw.hex}</span>
                  </div>
                `
                  )
                  .join("")}
              </div>

              <div class="jm-sample-miniwidgets">
                <div class="jm-miniwidget">
                  <div style="font-family: var(--jm-font-mono); font-size: 0.68rem; color: var(--jm-ink-soft); text-transform: uppercase;">Treino de Hoje</div>
                  <strong style="display: block; margin-top: 4px;">Agachamento Goblet</strong>
                  <span style="color: var(--jm-ink-muted); font-size: 0.8rem;">3 × 12 · Descanso 60s</span>
                </div>
                <div class="jm-miniwidget" style="background-color: var(--jm-free-bg); border-color: var(--jm-free-border); color: var(--jm-free-ink);">
                  <div style="font-family: var(--jm-font-mono); font-size: 0.68rem; text-transform: uppercase;">Agenda do Juca</div>
                  <strong style="display: block; margin-top: 4px;">Quinta · 08:00 Livre</strong>
                  <span style="font-size: 0.8rem;">Toque para reservar</span>
                </div>
              </div>
            </div>

            <div class="jm-id-card__footer">
              <button
                type="button"
                class="jm-btn ${state.theme === id.id ? "jm-btn--accent" : "jm-btn--primary"}"
                style="width: 100%;"
                data-apply-theme="${id.id}">
                ${state.theme === id.id ? "✓ Identidade ativa agora" : `Aplicar ${id.code} no site inteiro`}
              </button>
            </div>
          </article>
        `
          )
          .join("")}
      </div>
    </div>
  `;

  list.forEach((id) => {
    const slot = root.querySelector(`[data-sample-discobolus="${id.id}"]`);
    if (slot) {
      activeMountHandles.push(
        mountDiscobolus(slot, {
          compact: true,
          initialZoneId: "core",
          idPrefix: `sample-${id.id}`,
        })
      );
    }
  });

  root.querySelectorAll("[data-id-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setIdentityMode(btn.getAttribute("data-id-mode"), btn.getAttribute("data-id-focus"));
    });
  });

  root.querySelectorAll("[data-apply-theme]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setTheme(btn.getAttribute("data-apply-theme"));
    });
  });

  root.querySelectorAll("[data-apply-and-go]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setTheme(btn.getAttribute("data-apply-and-go"));
      setView("landing");
    });
  });
}
