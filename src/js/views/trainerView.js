/**
 * ============================================================================
 * Tela 04 — Painel do Juca (Visão do Personal + Agenda Completa + Edição)
 * Sincroniza em tempo real com a Área do Aluno e permite editar textos ao vivo.
 * ============================================================================
 */

import { SITE_DATA } from "../../config/siteData.js";
import {
  getState,
  getBrand,
  getStudentById,
  buildWhatsAppLink,
  setTrainerTab,
  setSelectedDay,
  setView,
  trainerAssignSlot,
  trainerBlockSlot,
  trainerClearSlot,
  trainerToggleAttended,
  updateCoachNote,
  updateBrandOverrides,
  resetDemo,
  showToast,
} from "../state.js";
import { ICONS } from "../icons.js";

let trainerModal = null; // { mode: 'free'|'student'|'blocked', slotKey, label, entry }

export function renderTrainerView(root) {
  const state = getState();
  const brand = getBrand();
  const tab = state.trainerTab || "agenda";
  const activeDay = SITE_DATA.days.find((d) => d.key === state.selectedDayKey) || SITE_DATA.days[2];

  // Contar estatísticas da semana
  const entries = Object.values(state.schedule);
  const bookedCount = entries.filter((e) => e.type === "student").length;
  const blockedCount = entries.filter((e) => e.type === "blocked").length;
  const totalSlots = SITE_DATA.days.length * SITE_DATA.hours.length;
  const freeCount = totalSlots - bookedCount - blockedCount;

  root.innerHTML = `
    <div class="jm-container jm-app-shell">
      <header class="jm-app-header">
        <div>
          <span class="jm-eyebrow">Painel do Personal · ${brand.trainerName}</span>
          <h1 class="jm-h2" style="margin-top: 4px;">Visão do Juca</h1>
          <span style="font-size: 0.92rem; color: var(--jm-ink-muted);">
            ${bookedCount} aulas marcadas · ${freeCount} horários livres · Tudo sincronizado com os alunos
          </span>
        </div>

        <div style="display: flex; flex-wrap: wrap; gap: 10px;">
          <button type="button" class="jm-btn jm-btn--secondary jm-btn--sm" id="btn-preview-as-student">
            ${ICONS.eye}
            <span>Ver como Aluno</span>
          </button>
          <button type="button" class="jm-btn jm-btn--ghost jm-btn--sm" id="btn-reset-demo">
            ↺ Restaurar demo
          </button>
        </div>
      </header>

      <nav class="jm-trainer-tabs" aria-label="Abas do Painel do Juca">
        <button type="button" class="jm-btn ${tab === "agenda" ? "jm-btn--accent" : "jm-btn--secondary"}" data-tr-tab="agenda">
          ${ICONS.calendar}
          <span>Agenda da Semana (Quem & Quando)</span>
        </button>
        <button type="button" class="jm-btn ${tab === "alunos" ? "jm-btn--accent" : "jm-btn--secondary"}" data-tr-tab="alunos">
          ${ICONS.users}
          <span>Alunos & Check-ins (${state.students.length})</span>
        </button>
        <button type="button" class="jm-btn ${tab === "edicao" ? "jm-btn--accent" : "jm-btn--secondary"}" data-tr-tab="edicao">
          ${ICONS.edit}
          <span>Edição Rápida do Site</span>
        </button>
      </nav>

      <div id="trainer-tab-content"></div>
    </div>
    <div id="trainer-modal-host"></div>
  `;

  const content = root.querySelector("#trainer-tab-content");

  if (tab === "agenda") {
    content.innerHTML = `
      <section class="jm-card">
        <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px;">
          <div>
            <span class="jm-eyebrow">Grade semanal completa</span>
            <h2 class="jm-h2" style="margin-top: 4px;">Quem está agendado e quando</h2>
            <p style="margin: 6px 0 0; color: var(--jm-ink-muted);">
              Toque em qualquer horário <strong>Livre</strong> para agendar um aluno ou bloquear (ex.: almoço/deslocamento).
              O que você mudar aqui reflete na hora na Área do Aluno.
            </p>
          </div>
        </div>

        <div class="jm-cal-legend">
          <span class="jm-legend-item"><span class="jm-dot jm-dot--mine"></span> Aluno agendado</span>
          <span class="jm-legend-item"><span class="jm-dot jm-dot--free"></span> Livre</span>
          <span class="jm-legend-item"><span class="jm-dot jm-dot--blocked"></span> Bloqueado pelo Juca</span>
        </div>

        <!-- Desktop Grid -->
        <div class="jm-cal-desktop">
          <table class="jm-cal-table">
            <thead>
              <tr>
                <th>Hora</th>
                ${SITE_DATA.days.map((d) => `<th>${d.label}</th>`).join("")}
              </tr>
            </thead>
            <tbody>
              ${SITE_DATA.hours
                .map(
                  (h) => `
                <tr>
                  <td class="jm-cal-time">${h}</td>
                  ${SITE_DATA.days
                    .map((d) => {
                      const key = `${d.key}-${h}`;
                      const entry = state.schedule[key];
                      if (!entry) {
                        return `
                          <td>
                            <button type="button" class="jm-slot-btn jm-slot-btn--free" data-tr-slot="${key}" data-slot-label="${d.label} às ${h}">
                              <span>+ Livre</span>
                            </button>
                          </td>
                        `;
                      }
                      if (entry.type === "student") {
                        const s = getStudentById(entry.studentId);
                        return `
                          <td>
                            <button type="button" class="jm-slot-btn jm-slot-btn--mine" data-tr-slot="${key}" data-slot-label="${d.label} às ${h}">
                              <span>${entry.attended ? "✓ " : ""}${s ? s.firstName : "Aluno"}</span>
                              <span style="font-size: 0.72rem; font-weight: 400; opacity: 0.9;">${entry.focus}</span>
                            </button>
                          </td>
                        `;
                      }
                      return `
                        <td>
                          <button type="button" class="jm-slot-btn jm-slot-btn--blocked" data-tr-slot="${key}" data-slot-label="${d.label} às ${h}">
                            <span>Bloqueado</span>
                            <span style="font-size: 0.72rem; font-weight: 400;">${entry.reason}</span>
                          </button>
                        </td>
                      `;
                    })
                    .join("")}
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
        </div>

        <!-- Mobile List -->
        <div class="jm-cal-mobile">
          <div class="jm-day-pills">
            ${SITE_DATA.days
              .map(
                (d) => `
              <button type="button" class="jm-day-pill ${d.key === activeDay.key ? "is-active" : ""}" data-select-day="${d.key}">
                ${d.short}
              </button>
            `
              )
              .join("")}
          </div>

          <h3 class="jm-h3" style="margin-bottom: 10px;">${activeDay.label}</h3>
          <div class="jm-mobile-slots">
            ${SITE_DATA.hours
              .map((h) => {
                const key = `${activeDay.key}-${h}`;
                const entry = state.schedule[key];
                if (!entry) {
                  return `
                    <button type="button" class="jm-slot-btn jm-slot-btn--free" data-tr-slot="${key}" data-slot-label="${activeDay.label} às ${h}" style="flex-direction: row; justify-content: space-between; align-items: center; padding: 12px 14px;">
                      <strong class="tabular-nums">${h}</strong>
                      <span>+ Livre (Agendar ou bloquear)</span>
                    </button>
                  `;
                }
                if (entry.type === "student") {
                  const s = getStudentById(entry.studentId);
                  return `
                    <button type="button" class="jm-slot-btn jm-slot-btn--mine" data-tr-slot="${key}" data-slot-label="${activeDay.label} às ${h}" style="flex-direction: row; justify-content: space-between; align-items: center; padding: 12px 14px;">
                      <span><strong class="tabular-nums">${h}</strong> · ${entry.attended ? "✓ " : ""}${s ? s.name : "Aluno"}</span>
                      <span style="font-size: 0.8rem;">${entry.focus}</span>
                    </button>
                  `;
                }
                return `
                  <button type="button" class="jm-slot-btn jm-slot-btn--blocked" data-tr-slot="${key}" data-slot-label="${activeDay.label} às ${h}" style="flex-direction: row; justify-content: space-between; align-items: center; padding: 12px 14px;">
                    <strong class="tabular-nums">${h}</strong>
                    <span>Bloqueado · ${entry.reason}</span>
                  </button>
                `;
              })
              .join("")}
          </div>
        </div>
      </section>
    `;
  } else if (tab === "alunos") {
    content.innerHTML = `
      <div style="display: grid; gap: 16px;">
        ${state.students
          .map(
            (s) => `
          <article class="jm-card">
            <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start; gap: 12px;">
              <div>
                <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px;">
                  <h2 class="jm-h3">${s.name}, ${s.age} anos</h2>
                  <span class="jm-status-badge jm-status-badge--${s.status}">${s.statusLabel}</span>
                </div>
                <p style="margin: 6px 0 0; color: var(--jm-ink-muted); font-size: 0.95rem;">
                  ${s.modality} · Meta: <strong>${s.weeklyDone}/${s.weeklyGoal}</strong> na semana · Último treino: ${s.lastWorkoutLabel}
                </p>
                <p style="margin: 6px 0 0; font-size: 0.94rem;">
                  <strong>Objetivo:</strong> ${s.goal}
                </p>
              </div>
              <a class="jm-btn jm-btn--whatsapp jm-btn--sm" href="${buildWhatsAppLink(`Oi ${s.firstName}! Tudo bem? Passando para alinhar seu treino da semana.`)}" target="_blank" rel="noopener">
                ${ICONS.chat}
                <span>Chamar ${s.firstName}</span>
              </a>
            </div>

            ${
              s.lastCheckin
                ? `
              <div style="margin-top: 14px; padding: 12px 14px; border-radius: var(--jm-radius); background-color: var(--jm-bg); border: 1px solid var(--jm-border);">
                <span class="jm-eyebrow">Último check-in (${s.lastCheckin.when})</span>
                <p style="margin: 4px 0 0;">
                  Sensação: <strong>${s.lastCheckin.rpe}</strong> — “${s.lastCheckin.note}”
                </p>
              </div>
            `
                : ""
            }

            <div class="jm-field" style="margin-top: 14px;">
              <label for="note-${s.id}">Recado da semana exibido na tela do aluno:</label>
              <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                <input id="note-${s.id}" class="jm-input" style="flex: 1; min-width: 240px;" type="text" value="${s.coachNote.replace(/"/g, "&quot;")}" />
                <button type="button" class="jm-btn jm-btn--primary jm-btn--sm" data-save-note="${s.id}">
                  Atualizar recado
                </button>
              </div>
            </div>
          </article>
        `
          )
          .join("")}
      </div>
    `;
  } else if (tab === "edicao") {
    content.innerHTML = `
      <section class="jm-card">
        <span class="jm-eyebrow">Feito para editar depois sem complicação</span>
        <h2 class="jm-h2" style="margin-top: 6px;">Ajuste os textos principais ao vivo</h2>
        <p style="margin: 6px 0 20px; color: var(--jm-ink-muted);">
          Altere qualquer campo abaixo e veja imediatamente na Landing Page e nos painéis. Ao terminar a revisão com o Juca, você pode baixar o JSON atualizado.
        </p>

        <div class="jm-form-grid">
          <div class="jm-field">
            <label for="ed-name">Nome da Marca</label>
            <input id="ed-name" class="jm-input" type="text" value="${brand.name.replace(/"/g, "&quot;")}" />
          </div>
          <div class="jm-field">
            <label for="ed-trainer">Nome do Personal</label>
            <input id="ed-trainer" class="jm-input" type="text" value="${brand.trainerName.replace(/"/g, "&quot;")}" />
          </div>
          <div class="jm-field">
            <label for="ed-cref">Registro CREF</label>
            <input id="ed-cref" class="jm-input" type="text" value="${brand.cref.replace(/"/g, "&quot;")}" />
          </div>
          <div class="jm-field">
            <label for="ed-wa">WhatsApp (somente números, com DDI 55)</label>
            <input id="ed-wa" class="jm-input" type="text" value="${brand.whatsappNumber}" />
          </div>
        </div>

        <div class="jm-field" style="margin-top: 16px;">
          <label for="ed-hero-title">Título Principal da Landing Page</label>
          <input id="ed-hero-title" class="jm-input" type="text" value="${brand.heroTitle.replace(/"/g, "&quot;")}" />
        </div>

        <div class="jm-field" style="margin-top: 16px;">
          <label for="ed-hero-sub">Subtítulo da Landing Page</label>
          <textarea id="ed-hero-sub" class="jm-textarea">${brand.heroSubtitle}</textarea>
        </div>

        <div class="jm-field" style="margin-top: 16px;">
          <label for="ed-hero-aside">Frase de destaque do Juca</label>
          <textarea id="ed-hero-aside" class="jm-textarea">${brand.heroJucaAside}</textarea>
        </div>

        <div style="display: flex; flex-wrap: wrap; gap: 12px; margin-top: 20px;">
          <button type="button" class="jm-btn jm-btn--primary" id="btn-save-edits">
            ✓ Aplicar alterações no site
          </button>
          <button type="button" class="jm-btn jm-btn--secondary" id="btn-export-json">
            ${ICONS.download}
            <span>Baixar configuração (.json)</span>
          </button>
          <button type="button" class="jm-btn jm-btn--ghost" id="btn-edit-view-landing">
            Ver como ficou na Landing →
          </button>
        </div>
      </section>
    `;
  }

  renderTrainerModal(root.querySelector("#trainer-modal-host"), state, root);

  root.querySelector("#btn-preview-as-student")?.addEventListener("click", () => setView("student", "agenda"));
  root.querySelector("#btn-reset-demo")?.addEventListener("click", () => resetDemo());

  root.querySelectorAll("[data-tr-tab]").forEach((btn) => {
    btn.addEventListener("click", () => setTrainerTab(btn.getAttribute("data-tr-tab")));
  });

  root.querySelectorAll("[data-select-day]").forEach((btn) => {
    btn.addEventListener("click", () => setSelectedDay(btn.getAttribute("data-select-day")));
  });

  root.querySelectorAll("[data-tr-slot]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const slotKey = btn.getAttribute("data-tr-slot");
      const label = btn.getAttribute("data-slot-label");
      const entry = state.schedule[slotKey];
      trainerModal = {
        mode: !entry ? "free" : entry.type,
        slotKey,
        label,
        entry,
      };
      renderTrainerModal(root.querySelector("#trainer-modal-host"), state, root);
    });
  });

  root.querySelectorAll("[data-save-note]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const sid = btn.getAttribute("data-save-note");
      const val = root.querySelector(`#note-${sid}`)?.value || "";
      updateCoachNote(sid, val);
    });
  });

  root.querySelector("#btn-save-edits")?.addEventListener("click", () => {
    updateBrandOverrides({
      name: root.querySelector("#ed-name").value.trim() || SITE_DATA.brand.name,
      trainerName: root.querySelector("#ed-trainer").value.trim() || SITE_DATA.brand.trainerName,
      cref: root.querySelector("#ed-cref").value.trim() || SITE_DATA.brand.cref,
      whatsappNumber: root.querySelector("#ed-wa").value.trim() || SITE_DATA.brand.whatsappNumber,
      heroTitle: root.querySelector("#ed-hero-title").value.trim() || SITE_DATA.landing.heroTitle,
      heroSubtitle: root.querySelector("#ed-hero-sub").value.trim() || SITE_DATA.landing.heroSubtitle,
      heroJucaAside: root.querySelector("#ed-hero-aside").value.trim() || SITE_DATA.landing.heroJucaAside,
    });
    showToast("Textos e contatos atualizados em todo o protótipo!");
  });

  root.querySelector("#btn-edit-view-landing")?.addEventListener("click", () => setView("landing"));

  root.querySelector("#btn-export-json")?.addEventListener("click", () => {
    const payload = {
      theme: state.theme,
      brand: getBrand(),
      students: state.students,
      schedule: state.schedule,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "jm-atividade-fisica-config.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Arquivo JSON baixado com suas personalizações!");
  });
}

function renderTrainerModal(host, state, root) {
  if (!host) return;
  if (!trainerModal) {
    host.innerHTML = "";
    return;
  }

  if (trainerModal.mode === "free") {
    host.innerHTML = `
      <div class="jm-modal-backdrop" role="dialog" aria-modal="true">
        <div class="jm-modal">
          <span class="jm-eyebrow">Gerenciar horário livre</span>
          <h3 class="jm-h2" style="margin-top: 6px;">${trainerModal.label}</h3>

          <div class="jm-field" style="margin-top: 16px;">
            <label for="tr-assign-student">Agendar aluno neste horário:</label>
            <select id="tr-assign-student" class="jm-select">
              ${state.students.map((s) => `<option value="${s.id}">${s.name} (${s.age} anos)</option>`).join("")}
            </select>
          </div>

          <div class="jm-field" style="margin-top: 12px;">
            <label for="tr-assign-focus">Foco da aula</label>
            <input id="tr-assign-focus" class="jm-input" type="text" value="Treino Presencial" />
          </div>

          <button type="button" class="jm-btn jm-btn--primary" style="width: 100%; margin-top: 14px;" id="tr-btn-assign">
            ✓ Agendar aluno
          </button>

          <hr class="jm-rule" style="margin-block: 18px;" />

          <div class="jm-field">
            <label for="tr-block-reason">Ou bloquear horário na agenda:</label>
            <input id="tr-block-reason" class="jm-input" type="text" placeholder="Ex.: Almoço, Deslocamento, Avaliação" value="Horário reservado" />
          </div>

          <div style="display: flex; flex-wrap: wrap; gap: 10px; margin-top: 12px;">
            <button type="button" class="jm-btn jm-btn--secondary" id="tr-btn-block">Bloquear horário</button>
            <button type="button" class="jm-btn jm-btn--ghost" id="tr-btn-close">Fechar</button>
          </div>
        </div>
      </div>
    `;

    host.querySelector("#tr-btn-assign").addEventListener("click", () => {
      const sid = host.querySelector("#tr-assign-student").value;
      const focus = host.querySelector("#tr-assign-focus").value.trim();
      const key = trainerModal.slotKey;
      trainerModal = null;
      trainerAssignSlot(key, sid, focus);
    });

    host.querySelector("#tr-btn-block").addEventListener("click", () => {
      const reason = host.querySelector("#tr-block-reason").value;
      const key = trainerModal.slotKey;
      trainerModal = null;
      trainerBlockSlot(key, reason);
    });

    host.querySelector("#tr-btn-close").addEventListener("click", () => {
      trainerModal = null;
      renderTrainerModal(host, state, root);
    });
  } else if (trainerModal.mode === "student") {
    const entry = trainerModal.entry;
    const stu = getStudentById(entry.studentId);
    host.innerHTML = `
      <div class="jm-modal-backdrop" role="dialog" aria-modal="true">
        <div class="jm-modal">
          <span class="jm-eyebrow">Aula Agendada</span>
          <h3 class="jm-h2" style="margin-top: 6px;">${stu ? stu.name : "Aluno"} · ${trainerModal.label}</h3>
          <p style="margin: 8px 0 16px; color: var(--jm-ink-muted);">
            Foco: <strong>${entry.focus}</strong> · Status: ${entry.attended ? "Presença confirmada ✓" : "Aguardando aula"}
          </p>

          <div style="display: flex; flex-direction: column; gap: 10px;">
            <button type="button" class="jm-btn jm-btn--accent" id="tr-btn-attend">
              ${entry.attended ? "Desmarcar presença" : "✓ Confirmar presença do aluno"}
            </button>
            <a class="jm-btn jm-btn--whatsapp" href="${buildWhatsAppLink(`Oi ${stu ? stu.firstName : ""}! Passando para confirmar nossa aula de ${trainerModal.label}.`)}" target="_blank" rel="noopener">
              ${ICONS.chat}
              <span>Mandar WhatsApp para ${stu ? stu.firstName : "aluno"}</span>
            </a>
            <button type="button" class="jm-btn jm-btn--secondary" id="tr-btn-clear">
              Liberar horário (voltar para Livre)
            </button>
            <button type="button" class="jm-btn jm-btn--ghost" id="tr-btn-close">Fechar</button>
          </div>
        </div>
      </div>
    `;

    host.querySelector("#tr-btn-attend").addEventListener("click", () => {
      const key = trainerModal.slotKey;
      trainerModal = null;
      trainerToggleAttended(key);
    });
    host.querySelector("#tr-btn-clear").addEventListener("click", () => {
      const key = trainerModal.slotKey;
      trainerModal = null;
      trainerClearSlot(key);
    });
    host.querySelector("#tr-btn-close").addEventListener("click", () => {
      trainerModal = null;
      renderTrainerModal(host, state, root);
    });
  } else if (trainerModal.mode === "blocked") {
    host.innerHTML = `
      <div class="jm-modal-backdrop" role="dialog" aria-modal="true">
        <div class="jm-modal">
          <span class="jm-eyebrow">Horário Bloqueado</span>
          <h3 class="jm-h2" style="margin-top: 6px;">${trainerModal.label}</h3>
          <p style="margin: 8px 0 18px; color: var(--jm-ink-muted);">
            Motivo: <strong>${trainerModal.entry.reason}</strong>
          </p>
          <div style="display: flex; flex-wrap: wrap; gap: 10px;">
            <button type="button" class="jm-btn jm-btn--primary" id="tr-btn-clear">Liberar horário (abrir para alunos)</button>
            <button type="button" class="jm-btn jm-btn--ghost" id="tr-btn-close">Fechar</button>
          </div>
        </div>
      </div>
    `;
    host.querySelector("#tr-btn-clear").addEventListener("click", () => {
      const key = trainerModal.slotKey;
      trainerModal = null;
      trainerClearSlot(key);
    });
    host.querySelector("#tr-btn-close").addEventListener("click", () => {
      trainerModal = null;
      renderTrainerModal(host, state, root);
    });
  }
}
