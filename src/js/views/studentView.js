/**
 * ============================================================================
 * Tela 03 — Área do Aluno (UX Direta para Público 35+ Não Tech-Savvy)
 * 4 abas fixas com ícone + texto: Hoje, Treinos, Agenda, Evolução.
 * ============================================================================
 */

import { SITE_DATA } from "../../config/siteData.js";
import {
  getState,
  getActiveStudent,
  buildWhatsAppLink,
  setStudentTab,
  setActiveStudent,
  setSelectedDay,
  toggleExerciseDone,
  updateExerciseLoad,
  submitWorkoutCheckin,
  toggleHabit,
  bookStudentSlot,
  cancelStudentSlot,
  showToast,
} from "../state.js";
import { ICONS } from "../icons.js";

// Estado local do cronômetro e modal para não perder contagem durante micro-interações
const timerState = {
  remaining: 60,
  total: 60,
  running: false,
  soundOn: true,
  intervalId: null,
};

let selectedRpe = "Na medida";
let modalData = null; // { mode: 'book'|'cancel', slotKey, label }

function formatSeconds(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function playGentleChime() {
  if (!timerState.soundOn) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.46);
  } catch {
    // Ignore audio context restrictions
  }
}

function findNextStudentSession(studentId, schedule) {
  for (const d of SITE_DATA.days) {
    for (const h of SITE_DATA.hours) {
      const key = `${d.key}-${h}`;
      const entry = schedule[key];
      if (entry && entry.type === "student" && entry.studentId === studentId) {
        return { key, dayLabel: d.label, hour: h, focus: entry.focus };
      }
    }
  }
  return null;
}

export function renderStudentView(root) {
  const state = getState();
  const stu = getActiveStudent();
  const tab = state.studentTab || "hoje";
  const demoStudents = state.students.slice(0, 2); // Cláudia (44) e Roberto (52)
  const nextSession = findNextStudentSession(stu.id, state.schedule);
  const pctWeek = Math.min(100, Math.round((stu.weeklyDone / stu.weeklyGoal) * 100));

  root.innerHTML = `
    <div class="jm-container jm-app-shell">
      <!-- Cabeçalho amigável + acesso permanente ao WhatsApp do Juca -->
      <header class="jm-app-header">
        <div>
          <span class="jm-eyebrow">Área do Aluno · Acesso simples sem senha</span>
          <h1 class="jm-h2" style="margin-top: 4px;">Olá, ${stu.firstName}!</h1>
          <span style="font-size: 0.92rem; color: var(--jm-ink-muted);">${stu.modality}</span>
        </div>

        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px;">
          <label style="font-size: 0.85rem; color: var(--jm-ink-muted); display: flex; align-items: center; gap: 6px;">
            <span>Simular aluno:</span>
            <select id="student-demo-select" class="jm-select" style="width: auto; min-height: 40px; padding: 6px 10px;">
              ${demoStudents
                .map(
                  (d) => `<option value="${d.id}" ${d.id === stu.id ? "selected" : ""}>${d.firstName}, ${d.age} anos</option>`
                )
                .join("")}
            </select>
          </label>
          <a
            class="jm-btn jm-btn--whatsapp jm-btn--sm"
            href="${buildWhatsAppLink(`Oi Juca! Aqui é ${stu.firstName}, estou na minha área do aluno e queria tirar uma dúvida.`)}"
            target="_blank"
            rel="noopener">
            ${ICONS.chat}
            <span>Falar com o Juca</span>
          </a>
        </div>
      </header>

      <!-- 4 Abas Fixas (Ícone SVG + Rótulo escrito) -->
      <nav class="jm-student-tabs" aria-label="Menu do Aluno">
        <button type="button" class="jm-student-tab ${tab === "hoje" ? "is-active" : ""}" data-stu-tab="hoje">
          ${ICONS.home}
          <span>Hoje</span>
        </button>
        <button type="button" class="jm-student-tab ${tab === "treinos" ? "is-active" : ""}" data-stu-tab="treinos">
          ${ICONS.dumbbell}
          <span>Treinos</span>
        </button>
        <button type="button" class="jm-student-tab ${tab === "agenda" ? "is-active" : ""}" data-stu-tab="agenda">
          ${ICONS.calendar}
          <span>Agenda</span>
        </button>
        <button type="button" class="jm-student-tab ${tab === "evolucao" ? "is-active" : ""}" data-stu-tab="evolucao">
          ${ICONS.trend}
          <span>Evolução</span>
        </button>
      </nav>

      <div id="student-tab-content"></div>
    </div>
    <div id="student-modal-host"></div>
  `;

  const content = root.querySelector("#student-tab-content");

  if (tab === "hoje") {
    const doneExercises = stu.exercises.filter((e) => e.done).length;
    content.innerHTML = `
      <div style="display: grid; gap: 18px;">
        <!-- Recado do Juca -->
        <section class="jm-note-card">
          <span class="jm-eyebrow" style="color: var(--jm-accent);">Recado do Juca para você esta semana</span>
          <p style="margin: 8px 0 0; font-size: 1.08rem; font-weight: 500;">“${stu.coachNote}”</p>
        </section>

        <!-- Cartão Principal do Dia -->
        <section class="jm-card jm-card--featured">
          <span class="jm-eyebrow" style="color: var(--jm-cta);">Seu foco de hoje</span>
          <h2 class="jm-h2" style="margin-top: 6px;">${stu.todayTitle}</h2>
          <p style="margin: 8px 0 18px; color: var(--jm-ink-muted);">
            ${stu.todayDuration} · ${doneExercises} de ${stu.exercises.length} exercícios marcados até agora.
          </p>
          <div style="display: flex; flex-wrap: wrap; gap: 12px;">
            <button type="button" class="jm-btn jm-btn--primary jm-btn--lg" data-goto-tab="treinos">
              ${ICONS.play}
              <span>Abrir treino de hoje</span>
            </button>
            <button type="button" class="jm-btn jm-btn--secondary jm-btn--lg" data-goto-tab="agenda">
              ${ICONS.calendar}
              <span>Ver agenda presencial</span>
            </button>
          </div>
        </section>

        <!-- Progresso semanal + Próximo horário -->
        <div class="jm-form-grid">
          <section class="jm-card">
            <span class="jm-eyebrow">Meta da semana</span>
            <h3 class="jm-h3" style="margin-top: 8px;">${stu.weeklyDone} de ${stu.weeklyGoal} treinos feitos</h3>
            <div class="jm-progress-track" style="margin-top: 14px;" aria-label="Progresso semanal">
              <div class="jm-progress-fill" style="width: ${pctWeek}%;"></div>
            </div>
            <p style="margin: 10px 0 0; font-size: 0.92rem; color: var(--jm-ink-muted);">
              Último registro: ${stu.lastWorkoutLabel}
            </p>
          </section>

          <section class="jm-card">
            <span class="jm-eyebrow">Próximo encontro presencial</span>
            ${
              nextSession
                ? `
              <h3 class="jm-h3" style="margin-top: 8px;">${nextSession.dayLabel} às ${nextSession.hour}</h3>
              <p style="margin: 6px 0 14px; color: var(--jm-ink-muted);">${nextSession.focus}</p>
            `
                : `
              <h3 class="jm-h3" style="margin-top: 8px;">Nenhum horário marcado</h3>
              <p style="margin: 6px 0 14px; color: var(--jm-ink-muted);">Escolha um horário livre na agenda do Juca.</p>
            `
            }
            <button type="button" class="jm-btn jm-btn--secondary jm-btn--sm" data-goto-tab="agenda">
              Ver ou remarcar horário →
            </button>
          </section>
        </div>
      </div>
    `;
  } else if (tab === "treinos") {
    const completedCount = stu.exercises.filter((e) => e.done).length;
    content.innerHTML = `
      <!-- Cronômetro de Descanso de 1 Toque -->
      <section class="jm-timer-box" aria-label="Cronômetro de descanso">
        <div>
          <span class="jm-eyebrow">Descanso entre séries</span>
          <div style="display: flex; align-items: baseline; gap: 14px; margin-top: 6px;">
            <span class="jm-timer-readout" id="rest-timer-readout">${formatSeconds(timerState.remaining)}</span>
            <span style="font-size: 0.9rem; color: var(--jm-ink-muted);" id="rest-timer-status">
              ${timerState.running ? "Contando..." : "Toque em um tempo para iniciar"}
            </span>
          </div>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 8px;">
          <button type="button" class="jm-btn jm-btn--secondary jm-btn--sm" data-timer-start="45">45s</button>
          <button type="button" class="jm-btn jm-btn--secondary jm-btn--sm" data-timer-start="60">60s</button>
          <button type="button" class="jm-btn jm-btn--secondary jm-btn--sm" data-timer-start="90">90s</button>
          <button type="button" class="jm-btn jm-btn--ghost jm-btn--sm" id="btn-timer-toggle">
            ${timerState.running ? "Pausar" : "Continuar"}
          </button>
          <button type="button" class="jm-btn jm-btn--ghost jm-btn--sm" id="btn-timer-reset">Zerar</button>
        </div>
      </section>

      <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 14px;">
        <div>
          <h2 class="jm-h2">${stu.todayTitle}</h2>
          <span style="color: var(--jm-ink-muted);">${completedCount} de ${stu.exercises.length} exercícios concluídos</span>
        </div>
      </div>

      <!-- Lista limpa de exercícios -->
      <div class="jm-exercise-list">
        ${stu.exercises
          .map(
            (ex, idx) => `
          <article class="jm-exercise-card ${ex.done ? "is-done" : ""}">
            <div>
              <span class="jm-eyebrow">Exercício 0${idx + 1} · ${ex.focus}</span>
              <h3 class="jm-h3" style="margin-top: 4px;">${ex.name}</h3>
              <div class="jm-exercise-nums">
                <span class="jm-metric-box">Séries: <strong>${ex.sets} × ${ex.reps}</strong></span>
                <span class="jm-metric-box">Descanso: <strong>${ex.rest}s</strong></span>
                <span class="jm-metric-box">
                  Carga: <strong data-load-label="${ex.id}">${ex.load}</strong>
                  <button type="button" data-edit-load="${ex.id}" style="margin-left: 6px; border: 0; background: transparent; text-decoration: underline; font-size: 0.82rem; color: var(--jm-accent);">Alterar</button>
                </span>
              </div>
              <p style="margin: 10px 0 0; font-size: 0.95rem; color: var(--jm-ink-muted);">
                <strong>Dica do Juca:</strong> ${ex.tip}
              </p>
            </div>

            <div style="display: flex; flex-direction: column; gap: 8px; min-width: 170px;">
              <button
                type="button"
                class="jm-btn ${ex.done ? "jm-btn--accent" : "jm-btn--primary"}"
                data-toggle-ex="${ex.id}">
                ${ex.done ? "✓ Feito!" : "Marcar feito ✓"}
              </button>
              <button
                type="button"
                class="jm-btn jm-btn--secondary jm-btn--sm"
                data-timer-start="${ex.rest}">
                ${ICONS.timer}
                <span>Descansar ${ex.rest}s</span>
              </button>
            </div>
          </article>
        `
          )
          .join("")}
      </div>

      <!-- Check-in pós-treino em 1 toque -->
      <section class="jm-card" style="margin-top: 24px;">
        <span class="jm-eyebrow" style="color: var(--jm-cta);">Finalizou o treino?</span>
        <h3 class="jm-h2" style="margin-top: 6px;">Como foi o treino hoje?</h3>
        <p style="margin: 6px 0 10px; color: var(--jm-ink-muted);">
          Sua resposta vai direto para o Painel do Juca para ele ajustar o próximo treino.
        </p>

        <div class="jm-rpe-group" role="radiogroup" aria-label="Sensação do treino">
          ${["Leve", "Na medida", "Pesado"]
            .map(
              (opt) => `
            <button type="button" class="jm-rpe-btn ${selectedRpe === opt ? "is-selected" : ""}" data-rpe="${opt}">
              ${opt}
            </button>
          `
            )
            .join("")}
        </div>

        <div class="jm-field" style="margin-top: 10px;">
          <label for="checkin-note">Quer deixar algum recado para o Juca? (opcional)</label>
          <textarea id="checkin-note" class="jm-textarea" placeholder="Ex.: Senti o joelho bem melhor hoje, aumentei o peso na remada."></textarea>
        </div>

        <div style="margin-top: 14px;">
          <button type="button" class="jm-btn jm-btn--primary jm-btn--lg" id="btn-submit-checkin">
            Enviar para o Juca ✓
          </button>
        </div>
      </section>
    `;
  } else if (tab === "agenda") {
    const activeDay = SITE_DATA.days.find((d) => d.key === state.selectedDayKey) || SITE_DATA.days[2];
    content.innerHTML = `
      <section class="jm-card" style="margin-bottom: 18px;">
        <span class="jm-eyebrow">Agenda Presencial do Juca</span>
        <h2 class="jm-h2" style="margin-top: 6px;">Veja os horários livres e reserve o seu</h2>
        <p style="margin: 6px 0 0; color: var(--jm-ink-muted);">
          Para proteger a privacidade de todos, você vê apenas <strong>Seu horário</strong>, <strong>Livre</strong> ou <strong>Ocupado</strong> — sem nomes de outros alunos.
        </p>

        <div class="jm-cal-legend">
          <span class="jm-legend-item"><span class="jm-dot jm-dot--mine"></span> Seu horário (toque para liberar)</span>
          <span class="jm-legend-item"><span class="jm-dot jm-dot--free"></span> Livre (toque para agendar)</span>
          <span class="jm-legend-item"><span class="jm-dot jm-dot--busy"></span> Ocupado</span>
        </div>

        <!-- Grade Desktop -->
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
                            <button type="button" class="jm-slot-btn jm-slot-btn--free" data-stu-book="${key}" data-slot-label="${d.label} às ${h}">
                              <span>Livre</span>
                              <span style="font-size: 0.74rem; opacity: 0.85;">Reservar</span>
                            </button>
                          </td>
                        `;
                      }
                      if (entry.type === "student" && entry.studentId === stu.id) {
                        return `
                          <td>
                            <button type="button" class="jm-slot-btn jm-slot-btn--mine" data-stu-cancel="${key}" data-slot-label="${d.label} às ${h}">
                              <span>✓ Seu horário</span>
                              <span style="font-size: 0.74rem; font-weight: 400;">${entry.focus}</span>
                            </button>
                          </td>
                        `;
                      }
                      return `
                        <td>
                          <div class="jm-slot-btn jm-slot-btn--busy" aria-label="Horário ocupado">
                            <span>Ocupado</span>
                          </div>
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

        <!-- Lista por dia Mobile -->
        <div class="jm-cal-mobile">
          <div class="jm-day-pills" role="tablist" aria-label="Escolha o dia da semana">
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
                    <button type="button" class="jm-slot-btn jm-slot-btn--free" data-stu-book="${key}" data-slot-label="${activeDay.label} às ${h}" style="flex-direction: row; justify-content: space-between; align-items: center; padding: 12px 14px;">
                      <strong class="tabular-nums">${h}</strong>
                      <span>Livre · Toque para reservar →</span>
                    </button>
                  `;
                }
                if (entry.type === "student" && entry.studentId === stu.id) {
                  return `
                    <button type="button" class="jm-slot-btn jm-slot-btn--mine" data-stu-cancel="${key}" data-slot-label="${activeDay.label} às ${h}" style="flex-direction: row; justify-content: space-between; align-items: center; padding: 12px 14px;">
                      <strong class="tabular-nums">${h} · Seu horário</strong>
                      <span>Toque p/ remarcar</span>
                    </button>
                  `;
                }
                return `
                  <div class="jm-slot-btn jm-slot-btn--busy" style="flex-direction: row; justify-content: space-between; align-items: center; padding: 12px 14px;">
                    <strong class="tabular-nums">${h}</strong>
                    <span>Ocupado</span>
                  </div>
                `;
              })
              .join("")}
          </div>
        </div>
      </section>
    `;
  } else if (tab === "evolucao") {
    const trainedSet = new Set(stu.monthTrainedDays);
    content.innerHTML = `
      <div style="display: grid; gap: 18px;">
        <!-- Calendário de Constância (sem gráficos confusos) -->
        <section class="jm-card">
          <span class="jm-eyebrow">Sua constância no mês</span>
          <h2 class="jm-h2" style="margin-top: 6px;">${stu.monthTrainedDays.length} dias ativos neste mês</h2>
          <p style="margin: 6px 0 0; color: var(--jm-ink-muted);">
            Cada quadradinho destacado é um dia em que você se movimentou. Mais importante que a perfeição é não somar duas semanas parado.
          </p>
          <div class="jm-month-dots" aria-label="Calendário de dias treinados no mês">
            ${Array.from({ length: 30 }, (_, idx) => {
              const dayNum = idx + 1;
              const isTrained = trainedSet.has(dayNum);
              return `<div class="jm-day-dot ${isTrained ? "is-trained" : ""}" title="Dia ${dayNum}${isTrained ? " — Treinou" : ""}">${dayNum}</div>`;
            }).join("")}
          </div>
        </section>

        <!-- Comparativo Simples Início -> Atual -->
        <section class="jm-card">
          <span class="jm-eyebrow">Comparativo direto</span>
          <h3 class="jm-h2" style="margin-top: 6px;">Onde você começou → Onde está agora</h3>
          <table class="jm-compare-table">
            <thead>
              <tr>
                <th>O que medimos</th>
                <th>No início</th>
                <th>Agora</th>
              </tr>
            </thead>
            <tbody>
              ${stu.comparisons
                .map(
                  (c) => `
                <tr>
                  <td><strong>${c.metric}</strong></td>
                  <td style="color: var(--jm-ink-muted);">${c.start}</td>
                  <td style="color: var(--jm-accent); font-weight: 700;">${c.current}</td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
        </section>

        <!-- Hábitos Simples -->
        <section class="jm-card">
          <span class="jm-eyebrow">Saúde fora da academia</span>
          <h3 class="jm-h3" style="margin-top: 6px;">Combinados de hoje</h3>
          <div style="display: flex; flex-direction: column; gap: 10px; margin-top: 14px;">
            ${stu.habits
              .map(
                (hb) => `
              <button
                type="button"
                class="jm-btn ${hb.done ? "jm-btn--accent" : "jm-btn--secondary"}"
                style="justify-content: flex-start;"
                data-toggle-habit="${hb.id}">
                <span>${hb.done ? "✓" : "○"}</span>
                <span>${hb.label}</span>
              </button>
            `
              )
              .join("")}
          </div>
        </section>
      </div>
    `;
  }

  // Render Modal se ativo
  renderStudentModal(root.querySelector("#student-modal-host"), stu, root);

  // Listeners globais da Área do Aluno
  const stuSelect = root.querySelector("#student-demo-select");
  if (stuSelect) {
    stuSelect.addEventListener("change", (e) => setActiveStudent(e.target.value));
  }

  root.querySelectorAll("[data-stu-tab]").forEach((btn) => {
    btn.addEventListener("click", () => setStudentTab(btn.getAttribute("data-stu-tab")));
  });

  root.querySelectorAll("[data-goto-tab]").forEach((btn) => {
    btn.addEventListener("click", () => setStudentTab(btn.getAttribute("data-goto-tab")));
  });

  root.querySelectorAll("[data-toggle-ex]").forEach((btn) => {
    btn.addEventListener("click", () => toggleExerciseDone(stu.id, btn.getAttribute("data-toggle-ex")));
  });

  root.querySelectorAll("[data-edit-load]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const exId = btn.getAttribute("data-edit-load");
      const ex = stu.exercises.find((item) => item.id === exId);
      if (!ex) return;
      modalData = { mode: "editLoad", exId, currentLoad: ex.load, exName: ex.name };
      renderStudentModal(root.querySelector("#student-modal-host"), stu, root);
    });
  });

  // Cronômetro de descanso
  function refreshTimerDom() {
    const read = root.querySelector("#rest-timer-readout");
    const status = root.querySelector("#rest-timer-status");
    const toggle = root.querySelector("#btn-timer-toggle");
    if (read) read.textContent = formatSeconds(timerState.remaining);
    if (status) {
      status.textContent = timerState.running
        ? "Descansando... respire fundo"
        : timerState.remaining === 0
        ? "Tempo concluído! Bora para a próxima série"
        : "Pronto para iniciar";
    }
    if (toggle) toggle.textContent = timerState.running ? "Pausar" : "Continuar";
  }

  function startTimer(sec) {
    clearInterval(timerState.intervalId);
    timerState.total = sec;
    timerState.remaining = sec;
    timerState.running = true;
    refreshTimerDom();
    timerState.intervalId = setInterval(() => {
      if (!timerState.running) return;
      timerState.remaining = Math.max(0, timerState.remaining - 1);
      refreshTimerDom();
      if (timerState.remaining === 0) {
        timerState.running = false;
        clearInterval(timerState.intervalId);
        playGentleChime();
        showToast("Descanso finalizado! Pode ir para a próxima série.");
        refreshTimerDom();
      }
    }, 1000);
  }

  root.querySelectorAll("[data-timer-start]").forEach((btn) => {
    btn.addEventListener("click", () => startTimer(Number(btn.getAttribute("data-timer-start"))));
  });

  const btnTimerToggle = root.querySelector("#btn-timer-toggle");
  if (btnTimerToggle) {
    btnTimerToggle.addEventListener("click", () => {
      if (timerState.remaining === 0) {
        startTimer(timerState.total);
        return;
      }
      timerState.running = !timerState.running;
      if (timerState.running && !timerState.intervalId) {
        startTimer(timerState.remaining);
      } else {
        refreshTimerDom();
      }
    });
  }

  const btnTimerReset = root.querySelector("#btn-timer-reset");
  if (btnTimerReset) {
    btnTimerReset.addEventListener("click", () => {
      clearInterval(timerState.intervalId);
      timerState.intervalId = null;
      timerState.running = false;
      timerState.remaining = timerState.total;
      refreshTimerDom();
    });
  }

  // RPE Check-in
  root.querySelectorAll("[data-rpe]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedRpe = btn.getAttribute("data-rpe");
      root.querySelectorAll("[data-rpe]").forEach((b) => {
        b.classList.toggle("is-selected", b.getAttribute("data-rpe") === selectedRpe);
      });
    });
  });

  const btnCheckin = root.querySelector("#btn-submit-checkin");
  if (btnCheckin) {
    btnCheckin.addEventListener("click", () => {
      const note = root.querySelector("#checkin-note")?.value || "";
      submitWorkoutCheckin(stu.id, selectedRpe, note);
    });
  }

  // Agenda mobile day switch & slot actions
  root.querySelectorAll("[data-select-day]").forEach((btn) => {
    btn.addEventListener("click", () => setSelectedDay(btn.getAttribute("data-select-day")));
  });

  root.querySelectorAll("[data-stu-book]").forEach((btn) => {
    btn.addEventListener("click", () => {
      modalData = {
        mode: "book",
        slotKey: btn.getAttribute("data-stu-book"),
        label: btn.getAttribute("data-slot-label"),
      };
      renderStudentModal(root.querySelector("#student-modal-host"), stu, root);
    });
  });

  root.querySelectorAll("[data-stu-cancel]").forEach((btn) => {
    btn.addEventListener("click", () => {
      modalData = {
        mode: "cancel",
        slotKey: btn.getAttribute("data-stu-cancel"),
        label: btn.getAttribute("data-slot-label"),
      };
      renderStudentModal(root.querySelector("#student-modal-host"), stu, root);
    });
  });

  root.querySelectorAll("[data-toggle-habit]").forEach((btn) => {
    btn.addEventListener("click", () => toggleHabit(stu.id, btn.getAttribute("data-toggle-habit")));
  });
}

function renderStudentModal(host, stu, root) {
  if (!host) return;
  if (!modalData) {
    host.innerHTML = "";
    return;
  }

  if (modalData.mode === "book") {
    host.innerHTML = `
      <div class="jm-modal-backdrop" role="dialog" aria-modal="true">
        <div class="jm-modal">
          <span class="jm-eyebrow">Confirmar horário com o Juca</span>
          <h3 class="jm-h2" style="margin-top: 6px;">${modalData.label}</h3>
          <p style="margin: 10px 0 14px; color: var(--jm-ink-muted);">
            Deseja reservar este horário presencial para <strong>${stu.firstName}</strong>?
          </p>
          <div class="jm-field">
            <label for="stu-book-focus">Observação rápida (opcional)</label>
            <input id="stu-book-focus" class="jm-input" type="text" value="Treino Presencial" />
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 10px; margin-top: 18px;">
            <button type="button" class="jm-btn jm-btn--primary" id="stu-modal-confirm">Sim, reservar horário</button>
            <button type="button" class="jm-btn jm-btn--secondary" id="stu-modal-close">Voltar</button>
          </div>
        </div>
      </div>
    `;
    host.querySelector("#stu-modal-confirm").addEventListener("click", () => {
      const focusVal = host.querySelector("#stu-book-focus").value.trim() || "Treino Presencial";
      const key = modalData.slotKey;
      modalData = null;
      bookStudentSlot(key, stu.id, focusVal);
    });
    host.querySelector("#stu-modal-close").addEventListener("click", () => {
      modalData = null;
      renderStudentModal(host, stu, root);
    });
  } else if (modalData.mode === "cancel") {
    host.innerHTML = `
      <div class="jm-modal-backdrop" role="dialog" aria-modal="true">
        <div class="jm-modal">
          <span class="jm-eyebrow">Seu horário reservado</span>
          <h3 class="jm-h2" style="margin-top: 6px;">${modalData.label}</h3>
          <p style="margin: 10px 0 16px; color: var(--jm-ink-muted);">
            Precisa remarcar? Ao liberar este horário, ele volta a ficar disponível e o Juca vê na agenda dele.
          </p>
          <div style="display: flex; flex-wrap: wrap; gap: 10px;">
            <button type="button" class="jm-btn jm-btn--primary" id="stu-modal-cancel-slot">Liberar este horário</button>
            <button type="button" class="jm-btn jm-btn--secondary" id="stu-modal-close">Manter horário</button>
          </div>
        </div>
      </div>
    `;
    host.querySelector("#stu-modal-cancel-slot").addEventListener("click", () => {
      const key = modalData.slotKey;
      modalData = null;
      cancelStudentSlot(key, stu.id);
    });
    host.querySelector("#stu-modal-close").addEventListener("click", () => {
      modalData = null;
      renderStudentModal(host, stu, root);
    });
  } else if (modalData.mode === "editLoad") {
    host.innerHTML = `
      <div class="jm-modal-backdrop" role="dialog" aria-modal="true">
        <div class="jm-modal">
          <span class="jm-eyebrow">Anotar carga usada</span>
          <h3 class="jm-h3" style="margin-top: 6px;">${modalData.exName}</h3>
          <div class="jm-field" style="margin-top: 14px;">
            <label for="stu-load-input">Peso ou referência atual</label>
            <input id="stu-load-input" class="jm-input" type="text" value="${modalData.currentLoad}" />
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 10px; margin-top: 18px;">
            <button type="button" class="jm-btn jm-btn--primary" id="stu-modal-save-load">Salvar carga</button>
            <button type="button" class="jm-btn jm-btn--secondary" id="stu-modal-close">Cancelar</button>
          </div>
        </div>
      </div>
    `;
    host.querySelector("#stu-modal-save-load").addEventListener("click", () => {
      const val = host.querySelector("#stu-load-input").value.trim() || modalData.currentLoad;
      const exId = modalData.exId;
      modalData = null;
      updateExerciseLoad(stu.id, exId, val);
    });
    host.querySelector("#stu-modal-close").addEventListener("click", () => {
      modalData = null;
      renderStudentModal(host, stu, root);
    });
  }
}
