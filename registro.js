
let estudiantes = [];   
let idCounter   = 1;   

function agregarEstudiante() {
  const nombre   = document.getElementById('nombre').value.trim();
  const apellido = document.getElementById('apellido').value.trim();
  const carnet   = document.getElementById('carnet').value.trim();
  const curso    = document.getElementById('curso').value.trim();
  const t1       = parseFloat(document.getElementById('t1').value);
  const t2       = parseFloat(document.getElementById('t2').value);
  const t3       = parseFloat(document.getElementById('t3').value);

  if (!nombre || !apellido || !carnet || !curso) {
    mostrarError('Por favor completa todos los datos del estudiante (nombre, apellido, carnet y curso).');
    return;
  }

  if (isNaN(t1) || isNaN(t2) || isNaN(t3)) {
    mostrarError('Por favor ingresa las notas de los tres trimestres.');
    return;
  }

  if ([t1, t2, t3].some(n => n < 0 || n > 100)) {
    mostrarError('Las notas deben estar entre 0 y 100.');
    return;
  }


  if (estudiantes.some(e => e.carnet === carnet)) {
    mostrarError('Ya existe un estudiante con ese carnet de identidad.');
    return;
  }

  ocultarError();

  const promedio = calcularPromedio(t1, t2, t3);
  const estado   = promedio >= 51 ? 'aprobado' : 'reprobado';

  const estudiante = { id: idCounter++, nombre, apellido, carnet, curso, t1, t2, t3, promedio, estado };
  estudiantes.push(estudiante);

  renderTabla();
  actualizarStats();
  limpiarFormulario();
}

function calcularPromedio(t1, t2, t3) {
  return Math.round(((t1 + t2 + t3) / 3) * 10) / 10;
}


function eliminarEstudiante(id) {
  if (!confirm('¿Estás seguro de eliminar este estudiante?')) return;
  estudiantes = estudiantes.filter(e => e.id !== id);
  renderTabla();
  actualizarStats();
}


function renderTabla() {
  const busqueda = document.getElementById('buscador').value.toLowerCase();
  const filtro   = document.getElementById('filtro-estado').value;

  const filtrados = estudiantes.filter(e => {
    const coincide =
      e.nombre.toLowerCase().includes(busqueda)   ||
      e.apellido.toLowerCase().includes(busqueda) ||
      e.carnet.toLowerCase().includes(busqueda)   ||
      e.curso.toLowerCase().includes(busqueda);

    const estadoOk = filtro === 'todos' || e.estado === filtro;
    return coincide && estadoOk;
  });

  const tbody       = document.getElementById('tabla-body');
  const estadoVacio = document.getElementById('estado-vacio');
  const tabla       = document.getElementById('tabla-estudiantes');

  tbody.innerHTML = '';

  if (filtrados.length === 0) {
    tabla.style.display       = 'none';
    estadoVacio.style.display = 'block';
    estadoVacio.innerHTML     = estudiantes.length === 0
      ? '<p>Aún no hay estudiantes registrados.</p><p>Completa el formulario de arriba para agregar el primero.</p>'
      : '<p> No se encontraron estudiantes con ese criterio.</p>';
    return;
  }

  tabla.style.display       = 'table';
  estadoVacio.style.display = 'none';

  filtrados.forEach((e, idx) => {
    const fila = document.createElement('tr');
    fila.innerHTML = `
      <td>${idx + 1}</td>
      <td><strong>${e.nombre}</strong></td>
      <td>${e.apellido}</td>
      <td>${e.carnet}</td>
      <td>${e.curso}</td>
      <td class="${colorNota(e.t1)}">${e.t1}</td>
      <td class="${colorNota(e.t2)}">${e.t2}</td>
      <td class="${colorNota(e.t3)}">${e.t3}</td>
      <td class="td-promedio ${colorNota(e.promedio)}">${e.promedio}</td>
      <td><span class="badge badge-${e.estado}">${e.estado === 'aprobado' ? '✔ Aprobado' : '✖ Reprobado'}</span></td>
      <td><button class="btn-eliminar" onclick="eliminarEstudiante(${e.id})">Eliminar</button></td>
    `;
    tbody.appendChild(fila);
  });
}

function colorNota(nota) {
  if (nota >= 75) return 'num-alto';
  if (nota >= 51) return 'num-medio';
  return 'num-bajo';
}

function actualizarStats() {
  const section    = document.getElementById('stats-section');
  const total      = estudiantes.length;
  const aprobados  = estudiantes.filter(e => e.estado === 'aprobado').length;
  const reprobados = total - aprobados;
  const promGeneral = total > 0
    ? Math.round((estudiantes.reduce((s, e) => s + e.promedio, 0) / total) * 10) / 10
    : null;

  document.getElementById('stat-total').textContent      = total;
  document.getElementById('stat-aprobados').textContent  = aprobados;
  document.getElementById('stat-reprobados').textContent = reprobados;
  document.getElementById('stat-promedio').textContent   = promGeneral !== null ? promGeneral : '—';

  section.classList.toggle('oculto', total === 0);
}

function filtrarEstudiantes() {
  renderTabla();
}

function limpiarFormulario() {
  ['nombre','apellido','carnet','curso','t1','t2','t3'].forEach(id => {
    document.getElementById(id).value = '';
  });
  ocultarError();
  document.getElementById('nombre').focus();
}


function mostrarError(msg) {
  const el = document.getElementById('mensaje-error');
  el.textContent = '⚠ ' + msg;
  el.classList.remove('oculto');
}

function ocultarError() {
  document.getElementById('mensaje-error').classList.add('oculto');
}

document.getElementById('year').textContent = new Date().getFullYear();

document.querySelectorAll('input').forEach(input => {
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') agregarEstudiante();
  });
});
renderTabla();
actualizarStats();