/**
 * ============================================================================
 * JM Atividade Física — Estado Central Reativo + Persistência em localStorage
 * Sincroniza em tempo real: Tema (A/B/C), Área do Aluno e Painel do Juca.
 * ============================================================================
 */

import { SITE_DATA } from "../config/siteData.js";

const STORAGE_KEY = "jm_proto_v3";

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function createInitialState() {
  return {
    theme: "a", // 'a' | 'b' | 'c'
    colorMode: "auto", // 'light' | 'dark' | 'auto'
    activeView: "landing", // 'identities' | 'landing' | 'student' | 'trainer'
    identityViewMode: "compare", // 'compare' | 'single'
    identityFocus: "a",
    studentTab: "hoje", // 'hoje' | 'treinos' | 'agenda' | 'evolucao'
    trainerTab: "agenda", // 'agenda' | 'alunos' | 'edicao'
    activeStudentId: "claudia",
    selectedDayKey: "qua",
    selectedDisciplineId: "forca",
    selectedZoneId: "core",
    fullXray: false,
    students: clone(SITE_DATA.initialStudents),
    schedule: clone(SITE_DATA.initialSchedule),
    brandOverrides: {
      name: SITE_DATA.brand.name,
      trainerName: SITE_DATA.brand.trainerName,
      cref: SITE_DATA.brand.cref,
      whatsappNumber: SITE_DATA.brand.whatsappNumber,
      heroTitle: SITE_DATA.landing.heroTitle,
      heroSubtitle: SITE_DATA.landing.heroSubtitle,
      heroJucaAside: SITE_DATA.landing.heroJucaAside,
    },
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    const fresh = createInitialState();
    return {
      ...fresh,
      ...parsed,
      brandOverrides: { ...fresh.brandOverrides, ...(parsed.brandOverrides || {}) },
    };
  } catch {
    return createInitialState();
  }
}

let state = loadState();
const listeners = new Set();
let toastCallback = null;

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}

function notify(reason = "update") {
  persist();
  listeners.forEach((fn) => fn(state, reason));
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function setToastHandler(fn) {
  toastCallback = fn;
}

export function showToast(message) {
  if (toastCallback) toastCallback(message);
}

export function getState() {
  return state;
}

export function getActiveStudent() {
  return state.students.find((s) => s.id === state.activeStudentId) || state.students[0];
}

export function getStudentById(id) {
  return state.students.find((s) => s.id === id) || null;
}

export function getBrand() {
  return {
    ...SITE_DATA.brand,
    ...state.brandOverrides,
  };
}

export function buildWhatsAppLink(customMessage) {
  const num = (state.brandOverrides.whatsappNumber || SITE_DATA.brand.whatsappNumber).replace(/\D/g, "");
  const msg = encodeURIComponent(
    customMessage || `Oi Juca! Vim pela página da ${getBrand().name} e queria conversar sobre os treinos.`
  );
  return `https://wa.me/${num}?text=${msg}`;
}

export function getSystemColorMode() {
  if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return "light";
}

export function getResolvedColorMode(mode = state.colorMode) {
  return mode === "light" || mode === "dark" ? mode : getSystemColorMode();
}

export function applyThemeToDocument() {
  const resolved = getResolvedColorMode(state.colorMode);
  document.documentElement.setAttribute("data-theme", state.theme);
  document.body.setAttribute("data-theme", state.theme);
  document.documentElement.setAttribute("data-color-mode", state.colorMode);
  document.documentElement.setAttribute("data-mode", resolved);
  document.body.setAttribute("data-mode", resolved);
}

export function setColorMode(mode) {
  if (!["light", "dark", "auto"].includes(mode)) return;
  state.colorMode = mode;
  applyThemeToDocument();
  notify("colorMode");
}

export function setTheme(themeId) {
  if (!["a", "b", "c"].includes(themeId)) return;
  state.theme = themeId;
  applyThemeToDocument();
  notify("theme");
}

export function setView(viewName, subTab = null) {
  state.activeView = viewName;
  if (viewName === "student" && subTab) state.studentTab = subTab;
  if (viewName === "trainer" && subTab) state.trainerTab = subTab;
  window.scrollTo({ top: 0, behavior: "smooth" });
  notify("view");
}

export function setIdentityMode(mode, focusId = null) {
  state.identityViewMode = mode;
  if (focusId) state.identityFocus = focusId;
  notify("identityMode");
}

export function setStudentTab(tab) {
  state.studentTab = tab;
  notify("studentTab");
}

export function setTrainerTab(tab) {
  state.trainerTab = tab;
  notify("trainerTab");
}

export function setActiveStudent(studentId) {
  state.activeStudentId = studentId;
  notify("activeStudent");
}

export function setSelectedDay(dayKey) {
  state.selectedDayKey = dayKey;
  notify("day");
}

export function setSelectedDiscipline(disciplineId) {
  state.selectedDisciplineId = disciplineId;
  notify("discipline");
}

export function setSelectedZone(zoneId) {
  state.selectedZoneId = zoneId;
  notify("zone");
}

export function toggleExerciseDone(studentId, exerciseId) {
  const stu = getStudentById(studentId);
  if (!stu) return;
  const ex = stu.exercises.find((e) => e.id === exerciseId);
  if (!ex) return;
  ex.done = !ex.done;
  notify("exercise");
}

export function updateExerciseLoad(studentId, exerciseId, newLoad) {
  const stu = getStudentById(studentId);
  if (!stu) return;
  const ex = stu.exercises.find((e) => e.id === exerciseId);
  if (!ex) return;
  ex.load = newLoad;
  notify("exerciseLoad");
}

export function submitWorkoutCheckin(studentId, rpe, note) {
  const stu = getStudentById(studentId);
  if (!stu) return;
  stu.lastCheckin = {
    rpe,
    note: note.trim() || "Treino concluído sem observações extras.",
    when: "Agora mesmo",
  };
  stu.status = "feedback";
  stu.statusLabel = `Enviou feedback (${rpe})`;
  stu.lastWorkoutLabel = "Hoje · recém-concluído";
  stu.weeklyDone = Math.min(stu.weeklyGoal, stu.weeklyDone + 1);
  if (!stu.monthTrainedDays.includes(26)) {
    stu.monthTrainedDays.push(26);
  }
  notify("checkin");
  showToast("Check-in enviado! O Juca já recebeu no painel dele.");
}

export function toggleHabit(studentId, habitId) {
  const stu = getStudentById(studentId);
  if (!stu) return;
  const hb = stu.habits.find((h) => h.id === habitId);
  if (!hb) return;
  hb.done = !hb.done;
  notify("habit");
}

/* ============================================================================
   Agenda Sincronizada (Área do Aluno ↔ Painel do Juca)
   ============================================================================ */

export function bookStudentSlot(slotKey, studentId, focusText = "Treino Presencial") {
  if (state.schedule[slotKey]) return false;
  state.schedule[slotKey] = {
    type: "student",
    studentId,
    focus: focusText,
    attended: false,
  };
  notify("schedule");
  showToast("Horário confirmado! Já aparece na agenda do Juca.");
  return true;
}

export function cancelStudentSlot(slotKey, studentId) {
  const current = state.schedule[slotKey];
  if (!current || current.type !== "student" || current.studentId !== studentId) return false;
  delete state.schedule[slotKey];
  notify("schedule");
  showToast("Horário liberado com sucesso.");
  return true;
}

export function trainerAssignSlot(slotKey, studentId, focusText = "Treino Presencial") {
  state.schedule[slotKey] = {
    type: "student",
    studentId,
    focus: focusText || "Treino Presencial",
    attended: false,
  };
  notify("schedule");
  showToast("Aula agendada na grade!");
}

export function trainerBlockSlot(slotKey, reason = "Bloqueado pelo Juca") {
  state.schedule[slotKey] = {
    type: "blocked",
    reason: reason.trim() || "Horário reservado",
  };
  notify("schedule");
  showToast("Horário bloqueado (já saiu dos horários livres para alunos).");
}

export function trainerClearSlot(slotKey) {
  delete state.schedule[slotKey];
  notify("schedule");
  showToast("Horário aberto como Livre novamente.");
}

export function trainerToggleAttended(slotKey) {
  const entry = state.schedule[slotKey];
  if (!entry || entry.type !== "student") return;
  entry.attended = !entry.attended;
  if (entry.attended) {
    const stu = getStudentById(entry.studentId);
    if (stu) {
      stu.status = "em_dia";
      stu.statusLabel = "Em dia";
      stu.lastWorkoutLabel = "Presença confirmada hoje";
    }
  }
  notify("schedule");
  showToast(entry.attended ? "Presença marcada!" : "Presença desmarcada.");
}

export function updateCoachNote(studentId, newNote) {
  const stu = getStudentById(studentId);
  if (!stu) return;
  stu.coachNote = newNote;
  notify("coachNote");
  showToast(`Recado para ${stu.firstName} atualizado!`);
}

export function updateBrandOverrides(partial) {
  state.brandOverrides = {
    ...state.brandOverrides,
    ...partial,
  };
  notify("brandOverrides");
}

export function resetDemo() {
  const currentTheme = state.theme;
  const currentColorMode = state.colorMode;
  const currentView = state.activeView;
  state = createInitialState();
  state.theme = currentTheme;
  state.colorMode = currentColorMode;
  state.activeView = currentView;
  applyThemeToDocument();
  notify("reset");
  showToast("Protótipo restaurado para os dados iniciais.");
}
