// Cambia estos datos por los tuyos.
export const MARCA = 'Mi Marca'
// Código de país + número, sin "+" ni espacios (Perú: 51XXXXXXXXX).
export const WHATSAPP = ''

export const enlaceConsulta = (sistema) => {
  const texto = sistema ? `Hola, me interesa el ${sistema}.` : 'Hola, quiero consultar por un sistema.'
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`
}
