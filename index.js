function insertar(valor) {
  document.getElementById("resultado").value += valor;
}

function calcular() {
  const resultado = document.getElementById("resultado");
  if (resultado.value === "") return;

  try {
    const res = eval(resultado.value);
    resultado.value = Number.isFinite(res) ? res : "Error";
  } catch (e) {
    resultado.value = "Error";
  }
}

function borrar() {
  document.getElementById("resultado").value = "";
}