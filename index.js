const pantalla = document.getElementById('pantalla');
const historial = document.getElementById('historial');
const teclado = document.querySelector('.teclado');

const SIMBOLOS = { '+': '+', '-': '−', '*': '×', '/': '÷' };

let partes = [];       // números y operadores ya confirmados, ej: [2, '+', 3, '*']
let actual = '0';      // número que se está escribiendo ('' justo después de un operador)
let terminado = false; // true después de pulsar "="

function esOperador(valor) {
  return valor in SIMBOLOS;
}

function formatear(lista) {
  return lista.map(p => (esOperador(p) ? SIMBOLOS[p] : p)).join(' ');
}

function actualizarPantalla() {
  if (actual !== '') {
    pantalla.textContent = actual;
  } else {
    pantalla.textContent = partes[partes.length - 2];
  }
  if (!terminado) {
    historial.textContent = formatear(partes);
  }
}

function limpiar() {
  partes = [];
  actual = '0';
  terminado = false;
}

function agregarDigito(digito) {
  if (terminado || actual === 'Error') limpiar();

  // Máximo 15 dígitos para no perder precisión
  if (actual.replace(/\D/g, '').length >= 15) return;

  if (actual === '0') actual = digito;
  else if (actual === '-0') actual = '-' + digito;
  else actual += digito;
}

function agregarPunto() {
  if (terminado || actual === 'Error') limpiar();

  if (actual === '' || actual === '-') actual += '0.';
  else if (!actual.includes('.')) actual += '.';
}

function agregarOperador(operador) {
  if (actual === 'Error') return;

  // Permite empezar con un número negativo, o escribir 5 × -2
  const ultimo = partes[partes.length - 1];
  const inicio = partes.length === 0 && actual === '0';
  const trasMultiplicar = actual === '' && (ultimo === '*' || ultimo === '/');

  if (operador === '-' && (inicio || trasMultiplicar)) {
    actual = '-';
    terminado = false;
    return;
  }

  if (actual === '-') {
    // Se cambia de idea después de escribir el signo negativo
    if (partes.length === 0) {
      actual = '0';
      return;
    }
    actual = '';
  }

  if (actual === '') {
    partes[partes.length - 1] = operador; // reemplaza el operador anterior
  } else {
    partes.push(Number(actual), operador);
    actual = '';
  }
  terminado = false;
}

function borrar() {
  if (terminado || actual === 'Error') {
    limpiar();
    return;
  }

  if (actual !== '') {
    actual = actual.slice(0, -1);
    if (actual === '' && partes.length === 0) actual = '0';
  } else {
    // Quita el operador y recupera el número anterior
    partes.pop();
    actual = String(partes.pop());
  }
}

// Primero resuelve × y ÷, después + y −
function evaluar(lista) {
  const pila = [lista[0]];

  for (let i = 1; i < lista.length; i += 2) {
    const operador = lista[i];
    const numero = lista[i + 1];

    if (operador === '*') pila[pila.length - 1] *= numero;
    else if (operador === '/') pila[pila.length - 1] /= numero;
    else pila.push(operador, numero);
  }

  let total = pila[0];
  for (let i = 1; i < pila.length; i += 2) {
    total = pila[i] === '+' ? total + pila[i + 1] : total - pila[i + 1];
  }
  return total;
}

function calcular() {
  if (terminado || partes.length === 0) return;

  const expresion = [...partes];
  if (actual === '' || actual === '-') expresion.pop(); // ignora un operador suelto
  else expresion.push(Number(actual));

  const resultado = evaluar(expresion);

  // toPrecision evita cosas como 0.1 + 0.2 = 0.30000000000000004
  actual = Number.isFinite(resultado)
    ? String(Number(resultado.toPrecision(12)))
    : 'Error';

  historial.textContent = formatear(expresion) + ' =';
  partes = [];
  terminado = true;
}

function ejecutar(accion) {
  if (/^[0-9]$/.test(accion)) agregarDigito(accion);
  else if (esOperador(accion)) agregarOperador(accion);
  else if (accion === '.') agregarPunto();
  else if (accion === 'clear') limpiar();
  else if (accion === 'delete') borrar();
  else if (accion === 'igual') calcular();

  actualizarPantalla();
}

teclado.addEventListener('click', evento => {
  const boton = evento.target.closest('button[data-accion]');
  if (boton) ejecutar(boton.dataset.accion);
});

// Soporte para el teclado físico
document.addEventListener('keydown', evento => {
  if (evento.ctrlKey || evento.metaKey || evento.altKey) return;

  const teclas = {
    Enter: 'igual',
    '=': 'igual',
    Backspace: 'delete',
    Escape: 'clear',
    Delete: 'clear',
    ',': '.'
  };
  const accion = teclas[evento.key] || evento.key;

  if (/^[0-9.+\-*/]$/.test(accion) || ['igual', 'delete', 'clear'].includes(accion)) {
    evento.preventDefault();
    ejecutar(accion);
  }
});