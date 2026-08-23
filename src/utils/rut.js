// Utilidades para validar y normalizar el RUT chileno (Rol Único Tributario).

// Quita puntos y guion, y deja el dígito verificador en mayúscula (para aceptar "k" o "K").
function limpiarRut(rut) {
  return String(rut || '').replace(/[.\s]/g, '').replace('-', '').toUpperCase()
}

// Da formato estándar "12345678-9" a un RUT ya limpio.
function formatearRut(rut) {
  const limpio = limpiarRut(rut)
  if (limpio.length < 2) return limpio
  const cuerpo = limpio.slice(0, -1)
  const dv = limpio.slice(-1)
  return `${cuerpo}-${dv}`
}

// Calcula el dígito verificador esperado con el algoritmo módulo 11.
function calcularDigitoVerificador(cuerpo) {
  let suma = 0
  let multiplicador = 2

  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += parseInt(cuerpo[i], 10) * multiplicador
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1
  }

  const resto = 11 - (suma % 11)
  if (resto === 11) return '0'
  if (resto === 10) return 'K'
  return String(resto)
}

// Verifica que el RUT tenga un formato válido y que el dígito verificador coincida.
function esRutValido(rut) {
  const limpio = limpiarRut(rut)
  if (!/^\d{7,8}[0-9K]$/.test(limpio)) return false

  const cuerpo = limpio.slice(0, -1)
  const dv = limpio.slice(-1)
  return calcularDigitoVerificador(cuerpo) === dv
}

module.exports = {
  limpiarRut,
  formatearRut,
  esRutValido
}
