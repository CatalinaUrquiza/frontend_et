// Cupones de descuento de la tienda
const cupones = [
    { codigo: 'MAESTRO10', porcentaje: 10 }
]

// No distingue mayúsculas ni espacios alrededor. Devuelve undefined si no existe.
export function buscarCupon(codigo) {
    const limpio = codigo.trim().toUpperCase()
    return cupones.find(c => c.codigo === limpio)
}
