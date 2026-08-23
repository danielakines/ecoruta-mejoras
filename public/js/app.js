// js/app.js
// Maneja la interfaz: cambiar de vista, mandar los formularios a la API
// y pintar los datos que llegan de vuelta.

document.addEventListener('DOMContentLoaded', init);

function init() {
  setupTabs();
  setupForms();

  const user = getUser();
  const token = getToken();

  if (user && token) {
    showDashboard();
  } else {
    showAuth();
  }
}

// ---------- Tabs de login / registro ----------

function setupTabs() {
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
}

function switchTab(tab) {
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });
  document.getElementById('form-login').classList.toggle('hidden', tab !== 'login');
  document.getElementById('form-register').classList.toggle('hidden', tab !== 'register');
}

// ---------- Formularios ----------

function setupForms() {
  document.getElementById('form-login').addEventListener('submit', handleLogin);
  document.getElementById('form-register').addEventListener('submit', handleRegister);
  document.getElementById('form-contribution').addEventListener('submit', handleContribution);
}

async function handleLogin(event) {
  event.preventDefault();
  const errorEl = document.getElementById('login-error');
  const submitBtn = event.target.querySelector('button[type="submit"]');
  errorEl.textContent = '';

  const rut = document.getElementById('login-rut').value.trim();
  const password = document.getElementById('login-password').value;

  setBusy(submitBtn, true, 'Entrando...');
  try {
    const res = await Api.login({ rut, password });
    const tokenFinal = res.token || res.data?.token;

    // El backend ya envía "usuario" en el login; dejamos un respaldo
    // por si alguna vez cambia la forma de la respuesta.
    const usuarioFinal = res.usuario || res.user || res.data?.usuario || res.data?.user || { nombreCompleto: 'Reciclador' };

    setSession(tokenFinal, usuarioFinal);
    showDashboard();
  } catch (error) {
    errorEl.textContent = error.message;
  } finally {
    setBusy(submitBtn, false);
  }
}

async function handleRegister(event) {
  event.preventDefault();
  const errorEl = document.getElementById('register-error');
  const submitBtn = event.target.querySelector('button[type="submit"]');
  errorEl.textContent = '';

  const rut = document.getElementById('register-rut').value.trim();
  const nombreCompleto = document.getElementById('register-nombre').value.trim();
  const password = document.getElementById('register-password').value;

  setBusy(submitBtn, true, 'Creando cuenta...');
  try {
    await Api.register({ rut, nombreCompleto, password });
    // Iniciamos sesión automáticamente después de crear la cuenta
    const res = await Api.login({ rut, password });

    // Lógica inteligente para encontrar el token y el usuario
    const tokenFinal = res.token || res.data?.token;
    const usuarioFinal = res.usuario || res.user || res.data?.usuario || res.data?.user || { nombreCompleto };

    setSession(tokenFinal, usuarioFinal);
    showDashboard();
  } catch (error) {
    errorEl.textContent = error.message;
  } finally {
    setBusy(submitBtn, false);
  }
}

async function handleContribution(event) {
  event.preventDefault();
  const successEl = document.getElementById('contribution-success');
  const errorEl = document.getElementById('contribution-error');
  const submitBtn = event.target.querySelector('button[type="submit"]');
  successEl.textContent = '';
  errorEl.textContent = '';

  const puntoLimpioId = document.getElementById('contribution-point').value;
  const tipoMaterial = document.getElementById('contribution-material').value.trim();
  const pesoKilos = parseFloat(document.getElementById('contribution-kilos').value);

  setBusy(submitBtn, true, 'Registrando...');
  try {
    await Api.createContribution({ puntoLimpioId, tipoMaterial, pesoKilos });
    successEl.textContent = `¡Aporte registrado con éxito! ${materialIcon(tipoMaterial)}`;
    document.getElementById('form-contribution').reset();
    await loadHistory();
  } catch (error) {
    errorEl.textContent = error.message;
  } finally {
    setBusy(submitBtn, false);
  }
}

function logout() {
  clearSession();
  showAuth();
}

// ---------- Vistas ----------

function showAuth() {
  document.getElementById('view-auth').classList.remove('hidden');
  document.getElementById('view-dashboard').classList.add('hidden');
  document.getElementById('nav-auth').innerHTML = '';
  switchTab('login');
}

async function showDashboard() {
  document.getElementById('view-auth').classList.add('hidden');
  document.getElementById('view-dashboard').classList.remove('hidden');

  const user = getUser();
  const primerNombre = (user?.nombreCompleto || '').split(' ')[0] || 'ciudadano';

  document.getElementById('nav-auth').innerHTML = `
    <span class="nav-user">Hola, ${escapeHtml(primerNombre)}</span>
    <button id="btn-logout" class="btn-ghost" type="button">Salir</button>
  `;
  document.getElementById('btn-logout').addEventListener('click', logout);

  await Promise.all([loadRecyclePoints(), loadHistory()]);
}

// ---------- Datos ----------

async function loadRecyclePoints() {
  const list = document.getElementById('points-list');
  const select = document.getElementById('contribution-point');

  list.innerHTML = stateBox('loading', '⏳', 'Cargando puntos limpios...');

  try {
    const res = await Api.getRecyclePoints();
    const points = res.data || [];

    if (points.length === 0) {
      list.innerHTML = stateBox('empty', '📍', 'Todavía no hay puntos limpios registrados.');
      select.innerHTML = '';
      return;
    }

    list.innerHTML = points
      .map(
        (p) => `
        <article class="point-card">
          <h3>${escapeHtml(p.nombre)}</h3>
          <p class="point-address">${escapeHtml(p.direccion)}</p>
          ${materialChips(p.materialesAceptados)}
        </article>
      `
      )
      .join('');

    select.innerHTML = points
      .map((p) => `<option value="${p.id}">${escapeHtml(p.nombre)}</option>`)
      .join('');
  } catch (error) {
    list.innerHTML = stateBox('error', '⚠️', `No se pudieron cargar los puntos limpios: ${escapeHtml(error.message)}`);
  }
}

async function loadHistory() {
  const listEl = document.getElementById('history-list');

  listEl.innerHTML = stateBox('loading', '⏳', 'Cargando tu historial...', 'li');

  try {
    const res = await Api.getMyContributions();
    const { totalKilos, totalAportes, aportes } = res.data;

    document.getElementById('stat-total-kilos').textContent = Number(totalKilos || 0).toFixed(1);
    document.getElementById('stat-total-count').textContent = totalAportes || 0;

    if (!aportes || aportes.length === 0) {
      listEl.innerHTML = stateBox('empty', '🌱', 'Aún no tienes aportes registrados. ¡Registra el primero!', 'li');
      return;
    }

    listEl.innerHTML = aportes
      .map(
        (a) => `
        <li>
          <span class="history-material">${materialIcon(a.tipoMaterial)} ${escapeHtml(a.tipoMaterial)}</span>
          <span class="history-kilos">${Number(a.pesoKilos).toFixed(1)} kg</span>
          <span class="history-date">${formatDate(a.fechaRegistro)}</span>
        </li>
      `
      )
      .join('');
  } catch (error) {
    listEl.innerHTML = `<li class="form-error">${escapeHtml(error.message)}</li>`;
  }
}

// ---------- Utilidades ----------

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str ?? '';
  return div.innerHTML;
}

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString('es-CL', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return iso;
  }
}

// Muestra un bloque centrado con ícono para estados de carga, vacío o error.
// `tag` permite usarlo tanto dentro de un <div> (points-list) como de un <ul> (history-list).
function stateBox(kind, icon, text, tag = 'div') {
  const stateClass = kind === 'error' ? 'state-error' : kind === 'loading' ? 'state-loading' : '';
  return `
    <${tag} class="state-box ${stateClass}">
      <span class="state-icon" aria-hidden="true">${icon}</span>
      <span>${escapeHtml(text)}</span>
    </${tag}>
  `;
}

// Convierte "Cartón, Vidrio, Latas" en chips individuales con ícono.
function materialChips(materialesTexto) {
  const materiales = String(materialesTexto || '')
    .split(',')
    .map((m) => m.trim())
    .filter(Boolean);

  if (materiales.length === 0) return '';

  return `
    <div class="material-chips">
      ${materiales
        .map((m) => `<span class="material-chip">${materialIcon(m)} ${escapeHtml(m)}</span>`)
        .join('')}
    </div>
  `;
}

// Ícono aproximado según palabras clave del tipo de material.
function materialIcon(materialTexto) {
  const texto = String(materialTexto || '').toLowerCase();
  if (texto.includes('vidrio')) return '🍾';
  if (texto.includes('cartón') || texto.includes('carton')) return '📦';
  if (texto.includes('papel')) return '📄';
  if (texto.includes('plástico') || texto.includes('plastico') || texto.includes('pet')) return '🥤';
  if (texto.includes('lata') || texto.includes('metal')) return '🥫';
  if (texto.includes('pila') || texto.includes('bater')) return '🔋';
  if (texto.includes('electr')) return '💻';
  return '♻️';
}

// Deshabilita un botón y cambia su texto mientras dura una petición,
// para evitar doble envío y dar retroalimentación inmediata.
function setBusy(button, busy, busyText) {
  if (!button) return;
  if (busy) {
    button.dataset.originalText = button.textContent;
    button.textContent = busyText || 'Enviando...';
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
  } else {
    button.textContent = button.dataset.originalText || button.textContent;
    button.disabled = false;
    button.removeAttribute('aria-busy');
  }
}
