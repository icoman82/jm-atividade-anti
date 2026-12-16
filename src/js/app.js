/**
 * ============================================================================
 * JM Atividade Física — Orquestrador Principal da Aplicação
 * Header arquitetônico (JM.) + Barra de progresso + Dock flutuante inferior.
 * ============================================================================
 */

import {
  getState,
  getBrand,
  subscribe,
  setTheme,
  setColorMode,
  getResolvedColorMode,
  applyThemeToDocument,
  setView,
  setToastHandler,
} from "./state.js";
import { ICONS } from "./icons.js";
import { renderIdentitiesView } from "./views/identitiesView.js";
import { renderLandingView } from "./views/landingView.js";
import { renderStudentView } from "./views/studentView.js";
import { renderTrainerView } from "./views/trainerView.js";
import { initParallax, destroyParallax } from "./parallax.js";

let toastTimeout = null;

function syncColorModeUI(root = document) {
  const { colorMode } = getState();
  const resolvedLabel = getResolvedColorMode() === "dark" ? "Escuro" : "Claro";
  root.querySelectorAll("#jm-mode-switch [data-color-mode]").forEach((btn) => {
    const m = btn.getAttribute("data-color-mode");
    const active = m === colorMode;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
    if (m === "auto") {
      const autoLabel = `Modo automático (sistema: ${resolvedLabel})`;
      btn.setAttribute("title", autoLabel);
      btn.setAttribute("aria-label", autoLabel);
    }
  });
}

function renderTopbar(topbarHost) {
  const state = getState();
  const brand = getBrand();

  topbarHost.innerHTML = `
    <header class="jm-topbar">
      <div class="jm-container jm-topbar__inner">
        <button type="button" class="jm-brand-mini" id="topbar-home-btn" aria-label="Voltar para a página inicial">
          <span class="jm-brand-logo">${brand.shortMark}<span class="jm-brand-dot">.</span></span>
          <span class="jm-brand-stack">
            <span class="jm-brand-mini__title">${brand.name}</span>
            <span class="jm-brand-mini__sub">Musculação e condicionamento</span>
          </span>
        </button>

        <div class="jm-mode-switch" id="jm-mode-switch" role="group" aria-label="Alternar modo de cor">
          <button type="button" class="jm-mode-switch__btn" data-color-mode="light" aria-label="Modo claro" title="Modo claro" aria-pressed="false">
            ${ICONS.sun}<span class="jm-mode-switch__label">Claro</span>
          </button>
          <button type="button" class="jm-mode-switch__btn" data-color-mode="dark" aria-label="Modo escuro" title="Modo escuro" aria-pressed="false">
            ${ICONS.moon}<span class="jm-mode-switch__label">Escuro</span>
          </button>
          <button type="button" class="jm-mode-switch__btn" data-color-mode="auto" aria-label="Modo automático" title="Modo automático" aria-pressed="false">
            ${ICONS.autoMode}<span class="jm-mode-switch__label">Auto</span>
          </button>
        </div>

        <nav class="jm-nav-tabs" aria-label="Navegação principal">
          <button type="button" class="jm-nav-tab ${state.activeView === "landing" ? "is-active" : ""}" data-nav-view="landing" data-scroll-to="#como-funciona">
            Como funciona
          </button>
          <button type="button" class="jm-nav-tab" data-nav-view="landing" data-scroll-to="#especialidades">
            Modalidades
          </button>
          <button type="button" class="jm-nav-tab ${state.activeView === "student" && state.studentTab === "agenda" ? "is-active" : ""}" data-nav-student="agenda">
            Horários
          </button>
          <button type="button" class="jm-nav-tab ${state.activeView === "student" && state.studentTab !== "agenda" ? "is-active" : ""}" data-nav-view="student">
            Área do Aluno
          </button>
          <button type="button" class="jm-nav-tab ${state.activeView === "trainer" ? "is-active" : ""}" data-nav-view="trainer">
            Painel do Juca
          </button>
          <button type="button" class="jm-btn jm-btn--primary jm-btn--sm" id="topbar-cta-btn">
            Marcar avaliação
          </button>
        </nav>
      </div>
      <div class="jm-scroll-progress" id="jm-scroll-progress" aria-hidden="true"></div>
    </header>
  `;

  topbarHost.querySelector("#topbar-home-btn").addEventListener("click", () => setView("landing"));

  topbarHost.querySelectorAll("#jm-mode-switch [data-color-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setColorMode(btn.getAttribute("data-color-mode"));
    });
  });
  syncColorModeUI(topbarHost);

  topbarHost.querySelectorAll("[data-nav-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetView = btn.getAttribute("data-nav-view");
      const anchor = btn.getAttribute("data-scroll-to");
      if (state.activeView === targetView && anchor) {
        document.querySelector(anchor)?.scrollIntoView({ behavior: "smooth" });
      } else {
        setView(targetView);
        if (anchor) {
          setTimeout(() => {
            document.querySelector(anchor)?.scrollIntoView({ behavior: "smooth" });
          }, 80);
        }
      }
    });
  });

  topbarHost.querySelector("[data-nav-student]").addEventListener("click", () => {
    setView("student", "agenda");
  });

  topbarHost.querySelector("#topbar-cta-btn").addEventListener("click", () => {
    setView("student", "agenda");
  });
}

function renderDock(dockHost) {
  const state = getState();
  const isCompare = state.activeView === "identities";

  dockHost.innerHTML = `
    <div class="jm-identity-dock" role="region" aria-label="Alternar identidade visual">
      <span class="jm-dock-label">Identidade</span>
      <button type="button" class="jm-dock-pill ${!isCompare && state.theme === "a" ? "is-active" : ""}" data-dock-theme="a">
        A Anatomia
      </button>
      <button type="button" class="jm-dock-pill ${!isCompare && state.theme === "b" ? "is-active" : ""}" data-dock-theme="b">
        B Ginásio
      </button>
      <button type="button" class="jm-dock-pill ${!isCompare && state.theme === "c" ? "is-active" : ""}" data-dock-theme="c">
        C Mármore
      </button>
      <button type="button" class="jm-dock-pill jm-dock-pill--compare ${isCompare ? "is-active" : ""}" data-dock-compare>
        Comparar
      </button>
    </div>
  `;

  dockHost.querySelectorAll("[data-dock-theme]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const t = btn.getAttribute("data-dock-theme");
      setTheme(t);
      if (state.activeView === "identities") {
        setView("landing");
      }
    });
  });

  dockHost.querySelector("[data-dock-compare]").addEventListener("click", () => {
    setView("identities");
  });
}

function renderFooter(footerHost) {
  const brand = getBrand();
  footerHost.innerHTML = `
    <footer class="jm-footer">
      <div class="jm-container" style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px;">
        <div>
          <strong style="color: var(--jm-ink);">${brand.name}</strong> · ${brand.trainerName} (${brand.cref})
          <div style="font-size: 0.86rem; margin-top: 4px;">
            Modelo interativo conceitual — todos os textos, especialidades, alunos e horários podem ser editados.
          </div>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 14px; align-items: center;">
          <a href="${brand.instagramUrl}" target="_blank" rel="noopener" style="color: var(--jm-ink); font-weight: 600;">
            ${brand.instagramHandle} ↗
          </a>
        </div>
      </div>
    </footer>
  `;
}

function initToast(toastHost) {
  setToastHandler((message) => {
    clearTimeout(toastTimeout);
    toastHost.innerHTML = `<div class="jm-toast" role="status" aria-live="polite">${message}</div>`;
    toastTimeout = setTimeout(() => {
      toastHost.innerHTML = "";
    }, 3400);
  });
}

function ensureDockHost() {
  let dock = document.getElementById("jm-dock-host");
  if (!dock) {
    dock = document.createElement("div");
    dock.id = "jm-dock-host";
    document.body.appendChild(dock);
  }
  return dock;
}

function renderApp() {
  const state = getState();
  applyThemeToDocument();

  const topbarHost = document.getElementById("jm-topbar-host");
  const mainHost = document.getElementById("jm-main-host");
  const footerHost = document.getElementById("jm-footer-host");
  const dockHost = ensureDockHost();

  if (!topbarHost || !mainHost || !footerHost) return;

  destroyParallax();
  renderTopbar(topbarHost);

  if (state.activeView === "identities") {
    renderIdentitiesView(mainHost);
  } else if (state.activeView === "student") {
    renderStudentView(mainHost);
  } else if (state.activeView === "trainer") {
    renderTrainerView(mainHost);
  } else {
    renderLandingView(mainHost);
  }

  renderFooter(footerHost);
  renderDock(dockHost);
  initParallax(mainHost);
}

export function bootApp() {
  const toastHost = document.getElementById("jm-toast-host");
  if (toastHost) initToast(toastHost);

  subscribe((st, reason) => {
    if (reason === "colorMode") {
      applyThemeToDocument();
      syncColorModeUI();
      return;
    }
    renderApp();
  });

  if (typeof window.matchMedia === "function") {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onSchemeChange = () => {
      if (getState().colorMode === "auto") {
        applyThemeToDocument();
        syncColorModeUI();
      }
    };
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", onSchemeChange);
    } else if (typeof mq.addListener === "function") {
      mq.addListener(onSchemeChange);
    }
  }

  renderApp();
}

document.addEventListener("DOMContentLoaded", bootApp);
