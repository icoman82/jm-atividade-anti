/**
 * ============================================================================
 * Tela 02 — Landing Page Full-Screen + Parallax Arquitetônico
 * Hero monumental fiel ao rascunho + seções que sobem com parallax no scroll.
 * ============================================================================
 */

import { SITE_DATA } from "../../config/siteData.js";
import {
  getState,
  getBrand,
  buildWhatsAppLink,
  setView,
  setSelectedDiscipline,
  setSelectedZone,
} from "../state.js";
import { mountDiscobolus } from "../discobolus.js";
import { ICONS } from "../icons.js";

let heroDiscHandle = null;
let revealObserver = null;

function setupRevealObserver(root) {
  if (revealObserver) {
    revealObserver.disconnect();
    revealObserver = null;
  }

  const els = root.querySelectorAll(".jm-reveal");
  if (!("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.06, rootMargin: "0px 0px -24px 0px" }
  );

  els.forEach((el) => revealObserver.observe(el));
}

function formatHeroTitle(rawTitle) {
  return String(rawTitle || "")
    .split("\n")
    .map((line) => `<span class="jm-hero-line">${line}</span>`)
    .join("");
}

export function renderLandingView(root) {
  if (heroDiscHandle && heroDiscHandle.destroy) {
    heroDiscHandle.destroy();
    heroDiscHandle = null;
  }

  const state = getState();
  const brand = getBrand();
  const L = SITE_DATA.landing;
  const activeDisc =
    SITE_DATA.disciplines.find((d) => d.id === state.selectedDisciplineId) || SITE_DATA.disciplines[0];

  root.innerHTML = `
    <!-- HERO FULL-SCREEN (Ninguém nasce estátua + Discóbolo Frameless Raio-X) -->
    <section class="jm-hero" id="jm-hero">
      <div class="jm-container">
        <div class="jm-hero__grid">
          <div class="jm-hero__copy">
            <h1 class="jm-h1 jm-h1--monumental">${formatHeroTitle(brand.heroTitle)}</h1>

            <p class="jm-lead jm-hero__sub">
              ${brand.heroSubtitle}
            </p>

            <div class="jm-hero__actions">
              <a class="jm-btn jm-btn--primary jm-btn--lg" href="${buildWhatsAppLink()}" target="_blank" rel="noopener">
                <span>${L.ctaPrimary}</span>
              </a>
              <button type="button" class="jm-btn jm-btn--secondary jm-btn--lg" data-go-student="agenda">
                <span>${L.ctaSecondary}</span>
              </button>
            </div>

            <div class="jm-hero__meta-row">
              <span class="jm-target-hint">
                <span class="jm-target-icon" aria-hidden="true"><span></span></span>
                <span>${L.heroHint || "Passe o mouse: raio-x grátis."}</span>
              </span>
              <button type="button" class="jm-link-inline" data-go-student="hoje">
                Já é aluno? Entrar →
              </button>
            </div>
          </div>

          <div class="jm-hero__visual" id="landing-discobolus-slot"></div>
        </div>
      </div>
    </section>

    <!-- CORTINA ELEVADA QUE DESLIZA POR CIMA DO HERO ESTÁTICO -->
    <div class="jm-content-stack" id="jm-content-stack">
    <!-- [ 01 ] PARA QUEM É -->
    <section class="jm-section jm-rise-sheet" id="para-quem">
      <div class="jm-container jm-reveal">
        <div class="jm-sheet-head">
          <div data-parallax="0.05">
            <span class="jm-eyebrow">[ 01 ] Para quem é</span>
            <h2 class="jm-h2" style="margin-top: 10px; max-width: 22ch;">
              Gente real com trabalho, família e zero paciência para firula.
            </h2>
          </div>
          <p class="jm-lead" data-parallax="-0.06" style="margin: 0;">
            ${brand.heroJucaAside}
          </p>
        </div>

        <div class="jm-arch-grid">
          ${L.audiences
            .map(
              (aud, idx) => `
            <article class="jm-arch-cell" data-parallax="${idx % 2 === 0 ? "0.04" : "-0.04"}">
              <span class="jm-arch-cell__num">${aud.num}</span>
              <h3 class="jm-h3" style="margin-bottom: 10px;">${aud.title}</h3>
              <p style="margin: 0; color: var(--jm-ink-muted);">${aud.desc}</p>
            </article>
          `
            )
            .join("")}
        </div>
      </div>
    </section>

    <!-- [ 02 ] AS 9 MODALIDADES COMBINADAS -->
    <section class="jm-section jm-section--surface" id="especialidades">
      <div class="jm-container jm-reveal">
        <span class="jm-eyebrow">[ 02 ] Modalidades combinadas</span>
        <h2 class="jm-h2" style="margin-top: 12px; max-width: 26ch;">
          Nove ferramentas diferentes — todas a serviço da sua semana.
        </h2>
        <p class="jm-lead" style="margin-top: 12px;">
          Você não fica preso a um rótulo rígido. Toque em qualquer frente abaixo para ver como o Juca dosa cada uma no seu plano:
        </p>

        <div class="jm-disciplines-layout">
          <div class="jm-disc-list" role="tablist" aria-label="Especialidades da JM Atividade Física">
            ${SITE_DATA.disciplines
              .map(
                (disc, idx) => `
              <button
                type="button"
                role="tab"
                aria-selected="${disc.id === activeDisc.id ? "true" : "false"}"
                class="jm-disc-row ${disc.id === activeDisc.id ? "is-active" : ""}"
                data-discipline-id="${disc.id}">
                <span class="jm-disc-row__idx">0${idx + 1}</span>
                <span class="jm-disc-row__name">${disc.name}</span>
                <span class="jm-disc-row__tag">${disc.tag}</span>
              </button>
            `
              )
              .join("")}
          </div>

          <aside class="jm-disc-detail" id="discipline-detail-panel" data-parallax="-0.05">
            <span class="jm-eyebrow">${activeDisc.tag}</span>
            <h3 class="jm-h2" style="margin-top: 10px; font-size: 1.8rem;">${activeDisc.name}</h3>
            <p style="margin: 14px 0 18px; font-size: 1.05rem;">${activeDisc.summary}</p>
            <div style="padding: 18px; border-radius: var(--jm-radius); background-color: var(--jm-bg); border: 1px solid var(--jm-border);">
              <strong style="display: block; font-size: 0.78rem; font-family: var(--jm-font-mono); text-transform: uppercase; color: var(--jm-cta); margin-bottom: 6px;">
                Como entra no treino do Juca
              </strong>
              <p style="margin: 0; color: var(--jm-ink-muted); font-size: 0.96rem;">${activeDisc.howJucaUses}</p>
            </div>
            <div style="margin-top: 20px;">
              <a class="jm-btn jm-btn--secondary jm-btn--sm" href="${buildWhatsAppLink(`Oi Juca! Tenho interesse em combinar ${activeDisc.name} nos meus treinos.`)}" target="_blank" rel="noopener">
                ${ICONS.chat}
                <span>Perguntar sobre ${activeDisc.name}</span>
              </a>
            </div>
          </aside>
        </div>
      </div>
    </section>

    <!-- [ 03 ] COMO FUNCIONA (Cards subindo com velocidades escalonadas de parallax) -->
    <section class="jm-section jm-section--alt" id="como-funciona">
      <div class="jm-container jm-reveal">
        <span class="jm-eyebrow">[ 03 ] Acompanhamento sem atrito</span>
        <h2 class="jm-h2" style="margin-top: 12px;">Da primeira conversa até o check-in pós-treino</h2>

        <div class="jm-steps-grid">
          ${L.steps
            .map(
              (st, idx) => `
            <article class="jm-step-card" data-parallax="${0.04 + idx * 0.045}">
              <span class="jm-eyebrow" style="color: var(--jm-cta);">${st.num}</span>
              <h3 class="jm-h3">${st.title}</h3>
              <p style="margin: 0; color: var(--jm-ink-muted);">${st.desc}</p>
            </article>
          `
            )
            .join("")}
        </div>

        <div class="jm-card" style="margin-top: 32px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 20px;">
          <div style="max-width: 60ch;">
            <span class="jm-eyebrow">Plataforma pronta para testar</span>
            <h3 class="jm-h3" style="margin-top: 6px;">Veja na prática a Área do Aluno e a Agenda do Juca</h3>
            <p style="margin: 8px 0 0; color: var(--jm-ink-muted);">
              Letra grande, cronômetro de descanso, check-in em 1 toque e calendário mostrando apenas horários livres — sincronizado ao vivo com o painel do personal.
            </p>
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 10px;">
            <button type="button" class="jm-btn jm-btn--primary" data-go-student="hoje">
              Testar Área do Aluno
            </button>
            <button type="button" class="jm-btn jm-btn--secondary" data-go-trainer="agenda">
              Abrir Painel do Juca
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- [ 04 ] SOBRE JUCA MORENO -->
    <section class="jm-section jm-section--surface" id="sobre-juca">
      <div class="jm-container jm-reveal">
        <div class="jm-juca-grid">
          <div class="jm-crest-card" data-parallax="-0.08">
            <svg viewBox="0 0 220 220" width="164" height="164" style="margin-inline: auto;" aria-hidden="true">
              <circle cx="110" cy="110" r="96" fill="none" stroke="var(--jm-xray-ring)" stroke-width="1.2" stroke-dasharray="4 5" />
              <circle cx="110" cy="110" r="82" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="1" />
              <path d="M 58 84 A 72 72 0 0 1 168 112" fill="none" stroke="var(--jm-plaque-ink)" stroke-width="1.8" />
              <circle cx="62" cy="84" r="14" fill="none" stroke="var(--jm-xray-ring)" stroke-width="1.8" />
              <text x="110" y="122" text-anchor="middle" fill="var(--jm-plaque-ink)" font-family="-apple-system, Georgia, serif" font-size="46" font-weight="800" letter-spacing="-2">JM.</text>
              <text x="110" y="148" text-anchor="middle" fill="var(--jm-plaque-muted)" font-family="monospace" font-size="10" letter-spacing="3">ATIVIDADE FÍSICA</text>
            </svg>

            <div style="margin-top: 16px;">
              <strong style="font-family: var(--jm-font-display); font-size: 1.28rem; display: block;">${brand.trainerName}</strong>
              <span style="font-family: var(--jm-font-mono); font-size: 0.78rem; color: var(--jm-plaque-muted); display: block; margin-top: 4px;">
                ${brand.cref}
              </span>
              <a
                href="${brand.instagramUrl}"
                target="_blank"
                rel="noopener"
                class="jm-btn jm-btn--ghost jm-btn--sm"
                style="margin-top: 16px; color: var(--jm-plaque-ink); border-color: rgba(255,255,255,0.2);">
                Instagram ${brand.instagramHandle} ↗
              </a>
            </div>
          </div>

          <div data-parallax="0.05">
            <span class="jm-eyebrow">[ 04 ] Quem acompanha você</span>
            <h2 class="jm-h2" style="margin-top: 12px;">${L.jucaBio.title}</h2>
            <p class="jm-lead" style="margin-top: 16px; color: var(--jm-ink);">${L.jucaBio.lead}</p>
            ${L.jucaBio.paragraphs
              .map((p) => `<p style="color: var(--jm-ink-muted); margin-top: 12px;">${p}</p>`)
              .join("")}
            <blockquote class="jm-hero__aside-note" style="margin-top: 22px;">
              ${L.jucaBio.humorQuote}
            </blockquote>
          </div>
        </div>
      </div>
    </section>

    <!-- FORMATOS DE ACOMPANHAMENTO -->
    <section class="jm-section" id="planos">
      <div class="jm-container jm-reveal">
        <span class="jm-eyebrow">Formatos presenciais & híbrido</span>
        <h2 class="jm-h2" style="margin-top: 12px;">Escolha como prefere treinar</h2>

        <div class="jm-3col">
          ${L.formats
            .map(
              (fmt) => `
            <article class="jm-card ${fmt.featured ? "jm-card--featured" : ""}">
              <span class="jm-eyebrow" style="color: ${fmt.featured ? "var(--jm-cta)" : "var(--jm-accent)"};">${fmt.tag}</span>
              <h3 class="jm-h3" style="margin-top: 10px;">${fmt.name}</h3>
              <p style="color: var(--jm-ink-muted); margin-top: 10px;">${fmt.desc}</p>
              <ul class="jm-list-clean">
                ${fmt.bullets.map((b) => `<li><span aria-hidden="true">✓</span><span>${b}</span></li>`).join("")}
              </ul>
              <div style="margin-top: 22px;">
                <a class="jm-btn ${fmt.featured ? "jm-btn--primary" : "jm-btn--secondary"}" style="width: 100%;" href="${buildWhatsAppLink(`Oi Juca! Quero saber valores e horários para ${fmt.name}.`)}" target="_blank" rel="noopener">
                  Consultar ${fmt.name}
                </a>
              </div>
            </article>
          `
            )
            .join("")}
        </div>
      </div>
    </section>

    <!-- HISTÓRIAS REAIS (MODELOS EDITÁVEIS) -->
    <section class="jm-section jm-section--alt">
      <div class="jm-container jm-reveal">
        <span class="jm-eyebrow">Constância real · textos editáveis</span>
        <h2 class="jm-h2" style="margin-top: 12px;">O que muda quando o treino cabe na vida</h2>

        <div class="jm-3col">
          ${L.testimonials
            .map(
              (t) => `
            <article class="jm-card">
              <p style="margin: 0 0 18px; font-size: 1.02rem;">“${t.quote}”</p>
              <strong style="display: block;">${t.name}</strong>
              <span style="font-family: var(--jm-font-mono); font-size: 0.72rem; color: var(--jm-ink-soft);">${t.note}</span>
            </article>
          `
            )
            .join("")}
        </div>
      </div>
    </section>

    <!-- FAQ HONESTO -->
    <section class="jm-section jm-section--surface" id="duvidas">
      <div class="jm-container jm-reveal">
        <span class="jm-eyebrow">Dúvidas frequentes</span>
        <h2 class="jm-h2" style="margin-top: 12px;">Perguntas diretas (sem letras miúdas)</h2>

        <div class="jm-faq-list">
          ${L.faqs
            .map(
              (item, i) => `
            <div class="jm-faq-item">
              <button type="button" class="jm-faq-q" aria-expanded="${i === 0 ? "true" : "false"}" data-faq-toggle="${i}">
                <span>${item.q}</span>
                <span aria-hidden="true" style="font-family: var(--jm-font-mono);">${i === 0 ? "−" : "+"}</span>
              </button>
              <div class="jm-faq-a" ${i === 0 ? "" : "hidden"}>
                ${item.a}
              </div>
            </div>
          `
            )
            .join("")}
        </div>
      </div>
    </section>

    <!-- CHAMADA FINAL -->
    <section class="jm-section">
      <div class="jm-container jm-reveal" style="text-align: center; max-width: 700px;">
        <span class="jm-eyebrow">Próximo passo</span>
        <h2 class="jm-h2" style="margin-top: 12px;">Bora alinhar seus objetivos e achar um horário na semana.</h2>
        <p class="jm-lead" style="margin: 16px auto 28px;">
          Mande uma mensagem para o Juca no WhatsApp ou confira direto os horários livres desta semana.
        </p>
        <div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 12px;">
          <a class="jm-btn jm-btn--primary jm-btn--lg" href="${buildWhatsAppLink()}" target="_blank" rel="noopener">
            ${ICONS.chat}
            <span>Falar com o Juca no WhatsApp</span>
          </a>
          <button type="button" class="jm-btn jm-btn--secondary jm-btn--lg" data-go-student="agenda">
            ${ICONS.calendar}
            <span>Ver horários livres</span>
          </button>
        </div>
      </div>
    </section>
    </div>
  `;

  const slot = root.querySelector("#landing-discobolus-slot");
  if (slot) {
    heroDiscHandle = mountDiscobolus(slot, {
      compact: false,
      initialZoneId: state.selectedZoneId || "core",
      idPrefix: "hero",
      heroScope: root.querySelector("#jm-hero"),
      onZoneChange: (z) => setSelectedZone(z.id),
    });
  }

  setupRevealObserver(root);

  root.querySelectorAll("[data-go-student]").forEach((btn) => {
    btn.addEventListener("click", () => setView("student", btn.getAttribute("data-go-student")));
  });

  root.querySelectorAll("[data-go-trainer]").forEach((btn) => {
    btn.addEventListener("click", () => setView("trainer", btn.getAttribute("data-go-trainer")));
  });

  root.querySelectorAll("[data-discipline-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setSelectedDiscipline(btn.getAttribute("data-discipline-id"));
    });
  });

  root.querySelectorAll("[data-faq-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      const answer = btn.nextElementSibling;
      const symbol = btn.querySelector("span:last-child");
      btn.setAttribute("aria-expanded", expanded ? "false" : "true");
      if (answer) answer.hidden = expanded;
      if (symbol) symbol.textContent = expanded ? "+" : "−";
    });
  });
}
