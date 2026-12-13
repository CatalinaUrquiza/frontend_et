interface ResultadoPagoProps {
    aprobado: boolean;
    alCambiar: (aprobado: boolean) => void;
}

const opciones = [
    { id: 'pagoAprobado', texto: 'Aprobar el pago', valor: true },
    { id: 'pagoRechazado', texto: 'Rechazar el pago', valor: false }
]

// La tienda no está conectada a un banco, así que aquí se elige qué responde.
// Permite mostrar las dos pantallas: pago correcto y pago con error.
function ResultadoPago({ aprobado, alCambiar }: ResultadoPagoProps) {

    return (
        <fieldset className="border rounded bg-light p-3 mb-4">

            <legend className="fs-6 fw-bold mb-1">Simulación del pago*</legend>

            <p className="small text-muted fst-italic mb-2">
                *Simulación con fines de prueba para los desarrolladores
            </p>

            {opciones.map(o => (
                <div className="form-check form-check-inline" key={o.id}>
                    <input
                        type="radio"
                        id={o.id}
                        name="resultadoPago"
                        className="form-check-input"
                        checked={aprobado === o.valor}
                        onChange={() => alCambiar(o.valor)}
                    />
                    <label className="form-check-label" htmlFor={o.id}>{o.texto}</label>
                </div>
            ))}

        </fieldset>
    )
}

export default ResultadoPago
