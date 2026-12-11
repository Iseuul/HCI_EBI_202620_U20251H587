// script.js
document.querySelectorAll('.nav-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const targetId = btn.getAttribute('data-target');
    document.querySelectorAll('.nav-btn').forEach((b) => {
      b.classList.remove('active');
      b.setAttribute('aria-pressed', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');
    document.querySelectorAll('.segment-view').forEach((v) => {
      const match = v.id === targetId;
      v.hidden = !match;
      v.classList.toggle('active', match);
    });
  });
});

let toastTimer;
function mostrarToast(mensaje) {
  const toast = document.getElementById('toast');
  toast.textContent = mensaje;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
}

/* =========================================================
   PANTALLA 1: MULTITAREAS (Buscador por día + perfiles)
   ========================================================= */
const inputDiaSeg1 = document.getElementById('input-dia-seg1');
const errorSeg1 = document.getElementById('error-seg1');
let diaSeleccionado = 'todos';

function filtrarPerfilesSeg1() {
  const texto = inputDiaSeg1.value.trim().toLowerCase();
  let visibles = 0;

  document.querySelectorAll('.perfil-card').forEach((card) => {
    const diaCard = card.getAttribute('data-dia');
    const busquedaCard = card.getAttribute('data-busqueda');
    const coincidePill = diaSeleccionado === 'todos' || diaCard === diaSeleccionado;
    const coincideTexto = !texto || busquedaCard.includes(texto);
    const mostrar = coincidePill && coincideTexto;
    card.hidden = !mostrar;
    if (mostrar) visibles++;
  });

  errorSeg1.hidden = visibles > 0;
}

inputDiaSeg1.addEventListener('input', filtrarPerfilesSeg1);

document.getElementById('btn-buscar-dia').addEventListener('click', () => {
  if (!inputDiaSeg1.value.trim() && diaSeleccionado === 'todos') {
    errorSeg1.hidden = false;
    return;
  }
  filtrarPerfilesSeg1();
  mostrarToast(`📅 Mostrando perfiles filtrados (${inputDiaSeg1.value.trim() || diaSeleccionado})`);
});

document.getElementById('btn-recuperar-seg1').addEventListener('click', () => {
  inputDiaSeg1.value = '';
  diaSeleccionado = 'todos';
  document.querySelectorAll('#view-seg1 .pill-btn').forEach((p) => p.classList.remove('active'));
  document.querySelector('#view-seg1 .pill-btn[data-dia="todos"]').classList.add('active');
  filtrarPerfilesSeg1();
  mostrarToast('✔ Búsqueda restablecida: todos los días visibles');
});

document.querySelectorAll('#view-seg1 .pill-btn').forEach((pill) => {
  pill.addEventListener('click', () => {
    document.querySelectorAll('#view-seg1 .pill-btn').forEach((p) => p.classList.remove('active'));
    pill.classList.add('active');
    diaSeleccionado = pill.getAttribute('data-dia');
    filtrarPerfilesSeg1();
  });
});

document.querySelectorAll('.btn-llamar-rapido').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (btn.disabled) return;
    const nombre = btn.closest('.perfil-card').querySelector('h3').textContent;
    btn.disabled = true;
    btn.className = 'btn-disabled';
    btn.textContent = '📞 Contactando...';
    mostrarToast(`📞 Iniciando contacto rápido con ${nombre}`);
    setTimeout(() => {
      btn.disabled = false;
      btn.className = 'btn-accent btn-llamar-rapido';
      btn.textContent = '📞 Llamar / Contactar';
    }, 1800);
  });
});

document.querySelectorAll('.btn-marcar-atendido').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (btn.disabled) return;
    btn.disabled = true;
    btn.textContent = '✔ Atendido';
    mostrarToast('✔ Cliente marcado como atendido en el día');
  });
});

document.querySelectorAll('.ia-check-seg1').forEach((chk) => {
  chk.addEventListener('change', () => {
    const activos = document.querySelectorAll('.ia-check-seg1:checked').length;
    document.getElementById('contador-ia-seg1').textContent = activos;
    mostrarToast(`🤖 (Simulación IA) ${activos} reglas de priorización activas`);
  });
});

/* =========================================================
   PANTALLA 2: PLANIFICADOR (Pasos, Entrega/Servicio, IA)
   ========================================================= */
const nombresPasosSeg2 = {
  1: 'Paso 1 de 3 — Registrar Cliente',
  2: 'Paso 2 de 3 — Panel de Confirmación',
  3: 'Paso 3 de 3 — Oportunidad y Reactivación'
};

function actualizarPasoSeg2(paso) {
  document.getElementById('texto-paso-actual').textContent = nombresPasosSeg2[paso];
  document.querySelectorAll('#view-seg2 .step-item').forEach((item) => {
    const num = Number(item.getAttribute('data-step'));
    item.classList.toggle('active-step', num === paso);
    if (num <= paso) item.classList.add('done');
  });
}

document.querySelectorAll('#view-seg2 .step-item').forEach((item) => {
  item.addEventListener('click', () => {
    const num = Number(item.getAttribute('data-step'));
    actualizarPasoSeg2(num);
    mostrarToast(`📍 Ubicado en ${nombresPasosSeg2[num]}`);
  });
});

// Registrar cliente
document.getElementById('form-registro-seg2').addEventListener('submit', (e) => {
  e.preventDefault();
  const nombre = document.getElementById('reg-nombre-seg2').value.trim();
  const tel = document.getElementById('reg-telefono-seg2').value.trim();
  const err = document.getElementById('error-seg2');

  if (!nombre || !tel) {
    err.hidden = false;
    return;
  }
  err.hidden = true;
  actualizarPasoSeg2(2);
  mostrarToast(`✔ Cliente "${nombre}" registrado. Pasando a Confirmación.`);
});

document.getElementById('btn-recuperar-seg2').addEventListener('click', () => {
  document.getElementById('reg-nombre-seg2').value = 'Elena Torres Gómez';
  document.getElementById('reg-telefono-seg2').value = '987 123 456';
  document.getElementById('error-seg2').hidden = true;
});

// Modalidad Entrega vs Servicio
let modalidadActual = 'Entrega';
const datosModalidad = {
  Entrega: {
    tiempo: '24 horas hábiles (Ruta Express)',
    costo: 'S/ 35.00 (Tarifa estándar)',
    condicion: 'Recepción en horario de oficina (9am - 5pm)'
  },
  Servicio: {
    tiempo: '2 horas técnicas en sitio',
    costo: 'S/ 120.00 (Incluye diagnóstico)',
    condicion: 'Acceso a área técnica y conformidad firmada'
  }
};

function cambiarModalidad(mod) {
  modalidadActual = mod;
  const info = datosModalidad[mod];
  document.getElementById('eval-mod-1').textContent = mod;
  document.getElementById('eval-mod-2').textContent = mod;
  document.getElementById('eval-mod-3').textContent = mod;
  document.getElementById('eval-val-1').textContent = info.tiempo;
  document.getElementById('eval-val-2').textContent = info.costo;
  document.getElementById('eval-val-3').textContent = info.condicion;

  const btnEnt = document.getElementById('btn-opt-entrega');
  const btnSer = document.getElementById('btn-opt-servicio');
  btnEnt.classList.toggle('active', mod === 'Entrega');
  btnEnt.setAttribute('aria-pressed', String(mod === 'Entrega'));
  btnSer.classList.toggle('active', mod === 'Servicio');
  btnSer.setAttribute('aria-pressed', String(mod === 'Servicio'));

  recalcularIASeg2();
  mostrarToast(`🔄 Modalidad cambiada a: ${mod}`);
}

document.getElementById('btn-opt-entrega').addEventListener('click', () => cambiarModalidad('Entrega'));
document.getElementById('btn-opt-servicio').addEventListener('click', () => cambiarModalidad('Servicio'));

// Botón Confirmar Todo
const btnConfirmarTodo = document.getElementById('btn-confirmar-todo');
btnConfirmarTodo.addEventListener('click', () => {
  if (btnConfirmarTodo.disabled) return;
  btnConfirmarTodo.disabled = true;
  btnConfirmarTodo.className = 'btn-disabled';
  btnConfirmarTodo.textContent = '✔ Todo Confirmado';
  actualizarPasoSeg2(3);
  mostrarToast(`🎉 Confirmado (${modalidadActual}): tiempo operativo, costo y condiciones validados.`);

  setTimeout(() => {
    btnConfirmarTodo.disabled = false;
    btnConfirmarTodo.className = 'btn-accent';
    btnConfirmarTodo.textContent = '✔ Confirmar Todo';
  }, 2200);
});

// Reactivación de cliente
document.querySelectorAll('.btn-reactivar').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (btn.disabled) return;
    btn.disabled = true;
    btn.textContent = '✔ Oferta Enviada';
    actualizarPasoSeg2(3);
    mostrarToast('🚀 Campaña de reactivación enviada según sugerencia IA.');
  });
});

// Sliders IA Segmento 2
const sliderCosto = document.getElementById('slider-costo');
const sliderReactivacion = document.getElementById('slider-reactivacion');

function recalcularIASeg2() {
  const c = sliderCosto.value;
  const r = sliderReactivacion.value;
  document.getElementById('val-costo').textContent = c;
  document.getElementById('val-reactivacion').textContent = r;
  document.getElementById('explicacion-ia-seg2').innerHTML =
    `<strong>Recomendación (Simulación IA):</strong> Para <strong>${modalidadActual}</strong>, con ${c}% de optimización de costo y ${r}% en reactivación, se recomienda confirmar ahora y enviar seguimiento personalizado a clientes inactivos.`;
}

sliderCosto.addEventListener('input', recalcularIASeg2);
sliderReactivacion.addEventListener('input', recalcularIASeg2);

/* =========================================================
   PANTALLA 3: TRABAJADORES MAYORES (A+, Alto Contraste, IA)
   ========================================================= */
const btnTextoGrande = document.getElementById('btn-texto-grande');
btnTextoGrande.addEventListener('click', () => {
  const activo = document.body.classList.toggle('large-text');
  btnTextoGrande.setAttribute('aria-pressed', String(activo));
  mostrarToast(activo ? '🔍 Tamaño de letra aumentado' : '🔤 Tamaño de letra normal');
});

const btnAltoContraste = document.getElementById('btn-alto-contraste');
btnAltoContraste.addEventListener('click', () => {
  const activo = document.body.classList.toggle('high-contrast');
  btnAltoContraste.setAttribute('aria-pressed', String(activo));
  mostrarToast(activo ? '🌓 Alto contraste activado (Blanco y Azul Intenso)' : '☀️ Contraste estándar');
});

const inputDatoSeg3 = document.getElementById('input-dato-seg3');
const chipsArea = document.querySelector('.chips-area');
const errorSeg3 = document.getElementById('error-seg3');

function crearChipSeg3(texto) {
  const chip = document.createElement('span');
  chip.className = 'chip';
  chip.innerHTML = `${texto} <button type="button" class="remove-chip" aria-label="Quitar ${texto}">×</button>`;
  chipsArea.appendChild(chip);
  document.getElementById('seg3-paso-2').classList.add('done', 'active-step');
}

chipsArea.addEventListener('click', (e) => {
  if (e.target.classList.contains('remove-chip')) {
    e.target.closest('.chip').remove();
    mostrarToast('🗑️ Etiqueta eliminada');
  }
});

document.getElementById('btn-agregar-etiqueta').addEventListener('click', () => {
  const val = inputDatoSeg3.value.trim();
  if (!val) {
    errorSeg3.hidden = false;
    return;
  }
  errorSeg3.hidden = true;
  crearChipSeg3(val);
  inputDatoSeg3.value = '';
  mostrarToast(`✔ Dato agregado: "${val}"`);
});

document.getElementById('btn-recuperar-seg3').addEventListener('click', () => {
  inputDatoSeg3.value = 'Cliente atendido - Juan Pérez';
  errorSeg3.hidden = true;
  inputDatoSeg3.focus();
});

document.getElementById('form-cargar-seg3').addEventListener('submit', (e) => {
  e.preventDefault();
  const val = inputDatoSeg3.value.trim();
  const cantidad = chipsArea.querySelectorAll('.chip').length;

  if (!val && cantidad === 0) {
    errorSeg3.hidden = false;
    return;
  }
  errorSeg3.hidden = true;
  if (val) {
    crearChipSeg3(val);
    inputDatoSeg3.value = '';
  }

  document.getElementById('seg3-paso-2').classList.add('done');
  document.getElementById('seg3-paso-3').classList.add('done', 'active-step');

  const btnGuardar = document.getElementById('btn-guardar-seg3');
  btnGuardar.disabled = true;
  btnGuardar.className = 'btn-disabled btn-lg';
  btnGuardar.textContent = '✔ Datos Guardados';
  mostrarToast('✔ Datos cargados y guardados correctamente.');

  setTimeout(() => {
    btnGuardar.disabled = false;
    btnGuardar.className = 'btn-accent btn-lg';
    btnGuardar.textContent = '✔ Cargar y Guardar Datos';
  }, 2200);
});

const btnLeerGuia = document.getElementById('btn-leer-guia');
btnLeerGuia.addEventListener('click', () => {
  const activo = btnLeerGuia.getAttribute('aria-pressed') === 'true';
  const nuevo = !activo;
  btnLeerGuia.setAttribute('aria-pressed', String(nuevo));
  btnLeerGuia.textContent = nuevo ? '⏹️ Detener guía de voz' : '🔊 Escuchar guía en voz alta';
  document.getElementById('feedback-ia-seg3').innerHTML = nuevo
    ? '<strong>🔊 Leyendo guía (Simulación IA):</strong> "Paso 1: Escribe el dato en el recuadro blanco. Paso 2: Pulsa Agregar. Paso 3: Presiona el botón verde para guardar."'
    : '<strong>Ayuda IA (Simulación IA):</strong> Si la letra te resulta pequeña, usa el botón superior <em>"Aumentar tamaño de letra"</em> o activa <em>"Alto contraste"</em> para mayor nitidez.';
  mostrarToast(nuevo ? '🔊 Reproduciendo guía de voz IA...' : '⏹️ Guía de voz detenida');
});