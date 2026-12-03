/* =========================================================
   Susuerte — Servicios y puntos de venta
   JavaScript sin librerías: carga los JSON, pinta las
   tarjetas y la lista de puntos, y valida el formulario.
   ========================================================= */

const ICONOS = {
  'Juegos': '🎲',
  'Servicios financieros': '💸',
  'Pagos y recaudos': '🧾',
  'Seguros': '🛡️',
};

let servicios = [];          // datos de servicios.json
let nombresServicio = {};    // id -> nombre ("recaudos" -> "Pago de servicios")
let puntos = [];             // datos de puntos-de-venta.json

const $ = (sel) => document.querySelector(sel);

/* Escapa texto antes de insertarlo como HTML (evita inyección si los JSON cambian). */
function esc(texto) {
  return String(texto).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

async function cargarJSON(ruta) {
  const resp = await fetch(ruta);
  if (!resp.ok) throw new Error(`No se pudo cargar ${ruta} (${resp.status})`);
  return resp.json();
}

/* ---------------- Menú hamburguesa ---------------- */
function iniciarMenu() {
  const boton = $('.menu-toggle');
  const menu = $('#menu-principal');
  const etiqueta = boton.querySelector('.visually-hidden');

  const cerrar = () => {
    menu.classList.remove('is-open');
    boton.setAttribute('aria-expanded', 'false');
    etiqueta.textContent = 'Abrir menú';
  };

  boton.addEventListener('click', () => {
    const abierto = menu.classList.toggle('is-open');
    boton.setAttribute('aria-expanded', String(abierto));
    etiqueta.textContent = abierto ? 'Cerrar menú' : 'Abrir menú';
  });
  // Al elegir una opción en el celular, se cierra el menú.
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) cerrar(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(); });
}

/* "Encuentra tu punto": además de bajar, deja el foco en el selector. */
function iniciarBotonHero() {
  document.querySelectorAll('[data-focus]').forEach((enlace) => {
    enlace.addEventListener('click', () => {
      const destino = $(enlace.dataset.focus);
      if (destino) setTimeout(() => destino.focus({ preventScroll: true }), 400);
    });
  });
}

/* ---------------- Servicios ---------------- */
function pintarFiltros() {
  const categorias = ['Todas', ...new Set(servicios.map((s) => s.categoria))];
  const cont = $('#filtros');
  cont.innerHTML = categorias.map((cat, i) => `
    <button type="button" class="chip" data-categoria="${esc(cat)}" aria-pressed="${i === 0}">${esc(cat)}</button>
  `).join('');

  cont.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    cont.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    pintarServicios(chip.dataset.categoria);
  });
}

function pintarServicios(categoria = 'Todas') {
  const lista = categoria === 'Todas' ? servicios : servicios.filter((s) => s.categoria === categoria);

  $('#lista-servicios').innerHTML = lista.map((s) => `
    <li class="card">
      ${s.nuevo ? '<span class="badge-new">Nuevo</span>' : ''}
      <span class="card__icon" aria-hidden="true">${ICONOS[s.categoria] || '⭐'}</span>
      <h3>${esc(s.nombre)}</h3>
      <p>${esc(s.descripcion)}</p>
      <span class="tag">${esc(s.categoria)}</span>
    </li>
  `).join('');

  $('#servicios-estado').textContent =
    `Mostrando ${lista.length} servicio${lista.length === 1 ? '' : 's'}` +
    (categoria === 'Todas' ? '' : ` de la categoría ${categoria}`);
}

/* ---------------- Puntos de venta ---------------- */
function municipiosOrdenados() {
  return [...new Set(puntos.map((p) => p.municipio))].sort((a, b) => a.localeCompare(b, 'es'));
}

function llenarSelect(select, municipios) {
  select.insertAdjacentHTML('beforeend',
    municipios.map((m) => `<option value="${esc(m)}">${esc(m)}</option>`).join(''));
}

function pintarPuntos(municipio = '') {
  const lista = municipio ? puntos.filter((p) => p.municipio === municipio) : puntos;
  const cont = $('#lista-puntos');

  if (lista.length === 0) {
    cont.innerHTML = '<li class="empty">No encontramos puntos en ese municipio.</li>';
  } else {
    cont.innerHTML = lista.map((p) => `
      <li class="point">
        <h3>${esc(p.nombre)}</h3>
        <p class="point__muni">📍 ${esc(p.municipio)}</p>
        <dl>
          <dt>Dirección:</dt><dd>${esc(p.direccion)}</dd>
          <dt>Horario:</dt><dd>${esc(p.horario)}</dd>
        </dl>
        <p class="visually-hidden">Servicios disponibles:</p>
        <ul class="point__services" aria-label="Servicios disponibles en ${esc(p.nombre)}">
          ${p.servicios.map((id) => `<li class="tag">${esc(nombresServicio[id] || id)}</li>`).join('')}
        </ul>
      </li>
    `).join('');
  }

  $('#puntos-estado').textContent =
    `${lista.length} punto${lista.length === 1 ? '' : 's'} de venta` +
    (municipio ? ` en ${municipio}` : ' en total');
}

/* ---------------- Formulario "Sé nuestro aliado" ---------------- */
const REGLAS = {
  nombre: (v) => {
    if (!v) return 'Escribe tu nombre completo.';
    if (v.length < 5 || !v.includes(' ')) return 'Escribe tu nombre y apellido.';
    if (!/^[\p{L}\s'.-]+$/u.test(v)) return 'El nombre solo puede tener letras.';
    return '';
  },
  cedula: (v) => {
    if (!v) return 'Escribe tu número de cédula.';
    if (!/^\d+$/.test(v)) return 'La cédula solo puede tener números (sin puntos ni espacios).';
    if (v.length < 6 || v.length > 10) return 'La cédula debe tener entre 6 y 10 dígitos.';
    return '';
  },
  'municipio-form': (v) => (v ? '' : 'Selecciona tu municipio.'),
  correo: (v) => {
    if (!v) return 'Escribe tu correo electrónico.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Escribe un correo válido, por ejemplo nombre@correo.com.';
    return '';
  },
  celular: (v) => {
    if (!v) return 'Escribe tu número de celular.';
    if (!/^\d+$/.test(v)) return 'El celular solo puede tener números.';
    if (v.length !== 10) return 'El celular debe tener 10 dígitos.';
    if (!v.startsWith('3')) return 'El celular debe empezar por 3.';
    return '';
  },
};

function mostrarError(idCampo, mensaje) {
  const error = document.getElementById(`${idCampo}-error`);
  if (error) error.textContent = mensaje;
}

function validarCampo(input) {
  const mensaje = REGLAS[input.id](input.value.trim());
  input.setAttribute('aria-invalid', String(Boolean(mensaje)));
  mostrarError(input.id, mensaje);
  return !mensaje;
}

function validarLocal(form) {
  const elegido = form.querySelector('input[name="local"]:checked');
  const mensaje = elegido ? '' : 'Indica si tienes local comercial.';
  form.querySelectorAll('input[name="local"]').forEach((r) => r.setAttribute('aria-invalid', String(Boolean(mensaje))));
  mostrarError('local', mensaje);
  return !mensaje;
}

function validarAutorizacion(form) {
  const casilla = form.autorizacion;
  const mensaje = casilla.checked ? '' : 'Debes autorizar el tratamiento de tus datos personales para continuar.';
  casilla.setAttribute('aria-invalid', String(Boolean(mensaje)));
  mostrarError('autorizacion', mensaje);
  return !mensaje;
}

function iniciarFormulario() {
  const form = $('#form-aliado');
  const ok = $('#form-ok');
  const campos = Object.keys(REGLAS).map((id) => document.getElementById(id));

  // Validación al salir de cada campo; si ya tenía error, se revalida mientras escribe.
  campos.forEach((input) => {
    input.addEventListener('blur', () => { if (input.value.trim()) validarCampo(input); });
    input.addEventListener('input', () => { if (input.getAttribute('aria-invalid') === 'true') validarCampo(input); });
    input.addEventListener('change', () => { if (input.tagName === 'SELECT') validarCampo(input); });
  });
  form.querySelectorAll('input[name="local"]').forEach((r) => r.addEventListener('change', () => validarLocal(form)));
  form.autorizacion.addEventListener('change', () => validarAutorizacion(form));

  // Cédula y celular: se quitan caracteres que no sean números mientras se escribe.
  ['cedula', 'celular'].forEach((id) => {
    const input = document.getElementById(id);
    input.addEventListener('input', () => { input.value = input.value.replace(/\D/g, ''); });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    ok.hidden = true;

    const resultados = [
      ...campos.map(validarCampo),
      validarLocal(form),
      validarAutorizacion(form),
    ];

    if (resultados.every(Boolean)) {
      const nombre = form.nombre.value.trim().split(' ')[0];
      ok.textContent = `¡Gracias, ${nombre}! Recibimos tu solicitud. Un asesor de Susuerte te contactará pronto.`;
      ok.hidden = false;
      form.reset();
      form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
      ok.setAttribute('tabindex', '-1');
      ok.focus();
    } else {
      // Lleva el foco al primer campo con error para que sea fácil corregir.
      const primero = form.querySelector('[aria-invalid="true"]');
      if (primero) primero.focus();
    }
  });
}

/* ---------------- Inicio ---------------- */
async function iniciar() {
  iniciarMenu();
  iniciarBotonHero();
  iniciarFormulario();

  try {
    [servicios, puntos] = await Promise.all([
      cargarJSON('data/servicios.json'),
      cargarJSON('data/puntos-de-venta.json'),
    ]);
  } catch (err) {
    console.error(err);
    const aviso = `<li class="alert alert--error">No pudimos cargar la información. Si abriste el archivo con doble clic, ábrelo con un servidor local (ver README).</li>`;
    $('#lista-servicios').innerHTML = aviso;
    $('#lista-puntos').innerHTML = aviso;
    return;
  }

  nombresServicio = Object.fromEntries(servicios.map((s) => [s.id, s.nombre]));

  pintarFiltros();
  pintarServicios();

  const municipios = municipiosOrdenados();
  llenarSelect($('#municipio'), municipios);
  llenarSelect($('#municipio-form'), municipios);
  $('#municipio').addEventListener('change', (e) => pintarPuntos(e.target.value));
  pintarPuntos();
}

iniciar();
