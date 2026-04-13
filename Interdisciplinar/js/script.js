const STORAGE_KEYS = {
  users: "saude_mirim_users",
  currentUser: "saude_mirim_current_user",
  meds: "saude_mirim_medicamentos",
  history: "saude_mirim_historico"
};

let state = {
  users: load(STORAGE_KEYS.users, []),
  currentUser: load(STORAGE_KEYS.currentUser, null),
  meds: load(STORAGE_KEYS.meds, []),
  history: load(STORAGE_KEYS.history, []),
  deleteId: null,
  editId: null,
  switchId: null
};

const el = {
  viewAuth: document.getElementById("view-auth"),
  viewApp: document.getElementById("view-app"),
  loginForm: document.getElementById("loginForm"),
  signupForm: document.getElementById("signupForm"),
  loginEmail: document.getElementById("loginEmail"),
  loginPassword: document.getElementById("loginPassword"),
  signupName: document.getElementById("signupName"),
  signupEmail: document.getElementById("signupEmail"),
  signupPassword: document.getElementById("signupPassword"),
  signupPhone: document.getElementById("signupPhone"),
  googleLogin: document.getElementById("googleLogin"),
  appleLogin: document.getElementById("appleLogin"),
  googleSignup: document.getElementById("googleSignup"),
  appleSignup: document.getElementById("appleSignup"),
  btnLogout: document.getElementById("btnLogout"),
  userNameLabel: document.getElementById("userNameLabel"),

  statTotal: document.getElementById("statTotal"),
  statPending: document.getElementById("statPending"),
  statTaken: document.getElementById("statTaken"),
  statToday: document.getElementById("statToday"),

  medList: document.getElementById("medList"),
  reminderList: document.getElementById("reminderList"),
  historyTable: document.getElementById("historyTable"),
  emptyState: document.getElementById("emptyState"),
  emptyReminder: document.getElementById("emptyReminder"),

  medicineForm: document.getElementById("medicineForm"),
  medName: document.getElementById("medName"),
  medType: document.getElementById("medType"),
  medQuantity: document.getElementById("medQuantity"),
  medDose: document.getElementById("medDose"),
  medIntervalHours: document.getElementById("medIntervalHours"),
  medNotes: document.getElementById("medNotes"),
  groupQuantity: document.getElementById("groupQuantity"),
  groupDose: document.getElementById("groupDose"),
  groupHours: document.getElementById("groupHours"),

  editForm: document.getElementById("editForm"),
  editId: document.getElementById("editId"),
  editName: document.getElementById("editName"),
  editType: document.getElementById("editType"),
  editQuantity: document.getElementById("editQuantity"),
  editDose: document.getElementById("editDose"),
  editIntervalHours: document.getElementById("editIntervalHours"),
  editNotes: document.getElementById("editNotes"),
  editGroupQuantity: document.getElementById("editGroupQuantity"),
  editGroupDose: document.getElementById("editGroupDose"),
  editGroupHours: document.getElementById("editGroupHours"),

  btnClearAll: document.getElementById("btnClearAll"),
  btnClearHistory: document.getElementById("btnClearHistory"),
  confirmDeleteBtn: document.getElementById("confirmDeleteBtn"),
  acceptSwitchBtn: document.getElementById("acceptSwitchBtn"),

  toastApp: document.getElementById("toastApp"),
  toastMessage: document.getElementById("toastMessage"),

  modalMedicine: document.getElementById("medicineModal"),
  modalEdit: document.getElementById("editModal"),
  modalDelete: document.getElementById("deleteModal"),
  modalSwitch: document.getElementById("switchTimeModal"),
};

const modals = {
  medicine: bootstrap.Modal.getOrCreateInstance(el.modalMedicine),
  edit: bootstrap.Modal.getOrCreateInstance(el.modalEdit),
  delete: bootstrap.Modal.getOrCreateInstance(el.modalDelete),
  switch: bootstrap.Modal.getOrCreateInstance(el.modalSwitch),
  toast: bootstrap.Toast.getOrCreateInstance(el.toastApp, { delay: 2200 })
};

function load(key, fallback) {
  const raw = localStorage.getItem(key);
  if (!raw) return fallback;
  try { return JSON.parse(raw); } catch { return fallback; }
}

function save() {
  localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(state.users));
  localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(state.currentUser));
  localStorage.setItem(STORAGE_KEYS.meds, JSON.stringify(state.meds));
  localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(state.history));
}

function uid() {
  return (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now() + Math.random());
}

function toast(message) {
  el.toastMessage.textContent = message;
  modals.toast.show();
}

function showAuth() {
  el.viewAuth.classList.remove("d-none");
  el.viewApp.classList.add("d-none");
}

function showApp() {
  el.viewAuth.classList.add("d-none");
  el.viewApp.classList.remove("d-none");
}

function renderUser() {
  el.userNameLabel.textContent = state.currentUser?.name || state.currentUser?.email || "Usuário";
}

function statusLabel(status) {
  return ({ tomado: "Tomado", atrasado: "Atrasado", ignorado: "Ignorado", pendente: "Pendente" })[status] || "Pendente";
}

function statusClass(status) {
  return ({ tomado: "success", atrasado: "warning", ignorado: "danger", pendente: "secondary" })[status] || "secondary";
}

function escapeHtml(text) {
  return String(text ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatTime(dateLike) {
  const date = dateLike instanceof Date ? dateLike : new Date(dateLike);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

function addHours(dateLike, hours) {
  const date = dateLike instanceof Date ? new Date(dateLike) : new Date(dateLike);
  if (Number.isNaN(date.getTime())) return null;
  date.setHours(date.getHours() + Number(hours || 0));
  return date;
}

function calculateNextDose(med) {
  const hours = Number(med.intervalHours);
  if (!hours) return med.hour || "—";

  const base = med.lastTakenAt || med.createdAt || null;
  if (!base) return med.hour || "—";

  const next = addHours(base, hours);
  return next ? formatTime(next) : med.hour || "—";
}

function getTodayCount() {
  const today = new Date().toDateString();
  return state.history.filter(h => new Date(h.timestamp).toDateString() === today).length;
}

function addHistoryItem(med, action) {
  state.history.push({
    id: uid(),
    name: med.name,
    hour: med.lastTakenAt ? formatTime(med.lastTakenAt) : (med.hour || "—"),
    timestamp: new Date().toLocaleString("pt-BR"),
    action
  });
}

function render() {
  renderUser();
  renderStats();
  renderMedicines();
  renderReminders();
  renderHistory();
  save();
}

function renderStats() {
  const total = state.meds.length;
  const taken = state.meds.filter(m => m.status === "tomado").length;
  const pending = state.meds.filter(m => m.status === "pendente").length;

  el.statTotal.textContent = total;
  el.statTaken.textContent = taken;
  el.statPending.textContent = pending;
  el.statToday.textContent = getTodayCount();
}

function renderMedicines() {
  el.medList.innerHTML = state.meds.length ? state.meds.map(m => `
    <div class="col-md-6">
      <div class="card med-card h-100">
        <div class="card-body p-4">
          <div class="d-flex justify-content-between align-items-start gap-3">
            <div class="d-flex gap-3">
              <div class="brand-badge brand-badge-sm"><i class="bi bi-capsule"></i></div>
              <div>
                <h4 class="h5 mb-1">${escapeHtml(m.name)}</h4>
                <p class="text-muted mb-1">
                  ${escapeHtml(m.type)}
                  ${m.dose ? ` • ${escapeHtml(m.dose)}` : ""}
                  ${m.quantity ? ` • ${escapeHtml(m.quantity)}x/dia` : ""}
                </p>
                <p class="small mb-0">${escapeHtml(m.notes || "Sem observações.")}</p>
              </div>
            </div>
            <span class="badge med-pill rounded-pill">${escapeHtml(m.hour || "—")}</span>
          </div>

          <div class="mt-3 d-flex flex-wrap gap-2 align-items-center med-actions">
            <span class="badge text-bg-${statusClass(m.status)}">${statusLabel(m.status)}</span>
            <button class="btn btn-outline-success btn-sm" data-action="taken" data-id="${m.id}">Tomado</button>
            <button class="btn btn-outline-warning btn-sm" data-action="late" data-id="${m.id}">Fora do horário</button>
            <button class="btn btn-outline-secondary btn-sm" data-action="pending" data-id="${m.id}">Não tomado</button>
            <button class="btn btn-outline-primary btn-sm ms-auto" data-action="edit" data-id="${m.id}"><i class="bi bi-pencil"></i></button>
            <button class="btn btn-outline-danger btn-sm" data-action="delete" data-id="${m.id}"><i class="bi bi-trash"></i></button>
          </div>

          <div class="mt-3 small text-muted">
            Próxima dose: <strong>${escapeHtml(calculateNextDose(m))}</strong>
          </div>
        </div>
      </div>
    </div>
  `).join("") : "";

  el.emptyState.classList.toggle("d-none", state.meds.length > 0);
}

function renderReminders() {
  el.reminderList.innerHTML = state.meds.length ? [...state.meds]
    .sort((a, b) => String(a.hour || "99:99").localeCompare(String(b.hour || "99:99")))
    .map(m => `
      <div class="reminder-card p-3">
        <div class="d-flex justify-content-between align-items-start gap-3">
          <div>
            <div class="d-flex gap-2 align-items-center mb-1">
              <span class="badge text-bg-${statusClass(m.status)}">${statusLabel(m.status)}</span>
              <strong>${escapeHtml(calculateNextDose(m))}</strong>
            </div>
            <div class="fw-semibold">${escapeHtml(m.name)}</div>
            <small class="text-muted">
              ${escapeHtml(m.type)}
              ${m.quantity ? ` • ${escapeHtml(m.quantity)} pílulas/dia` : ""}
              ${m.dose ? ` • ${escapeHtml(m.dose)}` : ""}
              ${m.intervalHours ? ` • a cada ${escapeHtml(m.intervalHours)}h` : ""}
            </small>
          </div>
          <i class="bi bi-alarm fs-4 text-primary"></i>
        </div>
      </div>
    `).join("") : "";

  el.emptyReminder.classList.toggle("d-none", state.meds.length > 0);
}

function renderHistory() {
  const items = [...state.history].reverse();
  el.historyTable.innerHTML = items.length ? items.map(h => `
    <tr>
      <td>${escapeHtml(h.name)}</td>
      <td>${escapeHtml(h.hour || h.timestamp)}</td>
      <td><span class="badge text-bg-${statusClass(h.action)}">${escapeHtml(statusLabel(h.action))}</span></td>
    </tr>
  `).join("") : `
    <tr><td colspan="3" class="text-center text-muted py-4">Sem registros por enquanto.</td></tr>
  `;
}

function syncLoginState() {
  if (state.currentUser) showApp();
  else showAuth();
}

function loginUser(user) {
  state.currentUser = user;
  syncLoginState();
  render();
  toast("Login realizado com sucesso.");
}

function applyTypeVisibility(selectEl, scope) {
  const type = selectEl.value;
  const groups = scope === "create"
    ? { qty: el.groupQuantity, dose: el.groupDose, hours: el.groupHours }
    : { qty: el.editGroupQuantity, dose: el.editGroupDose, hours: el.editGroupHours };

  groups.hours.classList.remove("d-none");

  if (type === "pílula") {
    groups.qty.classList.remove("d-none");
    groups.dose.classList.add("d-none");
  } else if (type === "dosagem") {
    groups.qty.classList.add("d-none");
    groups.dose.classList.remove("d-none");
  } else {
    groups.qty.classList.remove("d-none");
    groups.dose.classList.remove("d-none");
  }
}

function clearAllData() {
  const ok = confirm("Deseja apagar todos os medicamentos, o histórico e sair da conta?");
  if (!ok) return;

  state.meds = [];
  state.history = [];
  state.currentUser = null;
  state.deleteId = null;
  state.editId = null;
  state.switchId = null;

  localStorage.removeItem(STORAGE_KEYS.meds);
  localStorage.removeItem(STORAGE_KEYS.history);
  localStorage.removeItem(STORAGE_KEYS.currentUser);

  render();
  syncLoginState();
  toast("Tudo foi limpo.");
}

el.medType.addEventListener("change", () => applyTypeVisibility(el.medType, "create"));
el.editType.addEventListener("change", () => applyTypeVisibility(el.editType, "edit"));

el.loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = el.loginEmail.value.trim();
  const password = el.loginPassword.value.trim();

  if (!email || !password) return toast("Preencha e-mail e senha.");

  const found = state.users.find(u => u.email === email && u.password === password);
  if (!found) return toast("Conta não encontrada. Crie uma conta primeiro.");

  loginUser({ name: found.name, email: found.email });
});

el.signupForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = el.signupName.value.trim();
  const email = el.signupEmail.value.trim();
  const password = el.signupPassword.value.trim();
  const phone = el.signupPhone.value.trim();

  if (!name || !email || !password) return toast("Preencha os campos obrigatórios.");
  if (state.users.some(u => u.email === email)) return toast("Já existe uma conta com este e-mail.");

  const user = { id: uid(), name, email, password, phone };
  state.users.push(user);
  loginUser({ name, email });
  e.target.reset();
});

function socialMock(provider) {
  const name = provider === "google" ? "Conta Google" : "Conta Apple";
  const email = `${provider}@saudemirim.local`;
  loginUser({ name, email });
}

el.googleLogin.addEventListener("click", () => socialMock("google"));
el.appleLogin.addEventListener("click", () => socialMock("apple"));
el.googleSignup.addEventListener("click", () => socialMock("google"));
el.appleSignup.addEventListener("click", () => socialMock("apple"));

el.btnLogout.addEventListener("click", () => {
  state.currentUser = null;
  save();
  syncLoginState();
  toast("Você saiu da conta.");
});

el.medicineForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = el.medName.value.trim();
  if (!name) return toast("Digite o nome do medicamento.");

  const intervalHours = el.medIntervalHours.value ? Number(el.medIntervalHours.value) || null : null;

  const med = {
    id: uid(),
    name,
    type: el.medType.value,
    hour: intervalHours ? formatTime(new Date()) : "—",
    quantity: el.medQuantity.value.trim(),
    dose: el.medDose.value.trim(),
    intervalHours,
    notes: el.medNotes.value.trim(),
    status: "pendente",
    createdAt: new Date().toISOString(),
    lastTakenAt: null
  };

  state.meds.unshift(med);
  addHistoryItem(med, "pendente");

  render();
  e.target.reset();
  el.medType.value = "pílula";
  applyTypeVisibility(el.medType, "create");
  modals.medicine.hide();
  toast("Medicamento salvo com sucesso.");
});

el.medList.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;

  const med = state.meds.find(item => item.id === btn.dataset.id);
  if (!med) return;

  const action = btn.dataset.action;

  if (action === "edit") {
    el.editId.value = med.id;
    el.editName.value = med.name || "";
    el.editType.value = med.type || "pílula";
    el.editQuantity.value = med.quantity || "";
    el.editDose.value = med.dose || "";
    el.editIntervalHours.value = med.intervalHours || "";
    el.editNotes.value = med.notes || "";
    applyTypeVisibility(el.editType, "edit");
    modals.edit.show();
    return;
  }

  if (action === "delete") {
    state.deleteId = med.id;
    modals.delete.show();
    return;
  }

  if (action === "taken") {
    med.status = "tomado";
    med.lastTakenAt = new Date().toISOString();
    addHistoryItem(med, "tomado");
    render();
    toast("Marcado como tomado.");
    return;
  }

  if (action === "pending") {
    med.status = "pendente";
    addHistoryItem(med, "pendente");
    render();
    toast("Marcado como não tomado.");
    return;
  }

  if (action === "late") {
    med.status = "atrasado";
    med.lastTakenAt = new Date().toISOString();
    state.switchId = med.id;
    addHistoryItem(med, "atrasado");
    render();
    modals.switch.show();
  }
});

el.acceptSwitchBtn.addEventListener("click", () => {
  const med = state.meds.find(item => item.id === state.switchId);
  if (!med) return;

  med.status = "tomado";
  med.lastTakenAt = new Date().toISOString();
  addHistoryItem(med, "tomado");
  state.switchId = null;

  modals.switch.hide();
  render();
  toast("Horário ajustado automaticamente. Próxima dose atualizada.");
});

el.editForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const med = state.meds.find(item => item.id === el.editId.value);
  if (!med) return;

  const name = el.editName.value.trim();
  if (!name) return toast("Preencha o nome do medicamento.");

  med.name = name;
  med.type = el.editType.value;
  med.quantity = el.editQuantity.value.trim();
  med.dose = el.editDose.value.trim();
  med.intervalHours = el.editIntervalHours.value ? Number(el.editIntervalHours.value) || null : null;
  med.notes = el.editNotes.value.trim();

  save();
  render();
  modals.edit.hide();
  toast("Medicamento atualizado.");
});

el.confirmDeleteBtn.addEventListener("click", () => {
  state.meds = state.meds.filter(item => item.id !== state.deleteId);
  state.deleteId = null;
  render();
  modals.delete.hide();
  toast("Medicamento excluído.");
});

el.btnClearAll.addEventListener("click", clearAllData);

el.btnClearHistory.addEventListener("click", () => {
  const ok = confirm("Deseja limpar apenas o histórico?");
  if (!ok) return;

  state.history = [];
  render();
  toast("Histórico limpo.");
});

(function init() {
  syncLoginState();
  applyTypeVisibility(el.medType, "create");
  applyTypeVisibility(el.editType, "edit");
  render();
})();
