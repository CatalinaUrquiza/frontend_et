import { opcionesEntrega } from '../../datos/entregas'

interface OpcionesEntregaProps {
    valor: string;
    alCambiar: (entrega: string) => void;
}

// El cliente elige cómo recibir su compra
function OpcionesEntrega({ valor, alCambiar }: OpcionesEntregaProps) {

    return (
        <fieldset className="mb-4">

            <legend className="h5 fw-bold mt-2">Opciones de entrega</legend>

            <div className="row g-3">
                {opcionesEntrega.map(o => (
                    <div className="col-md-6" key={o.id}>

                        {/* Al ser un label, se puede hacer clic en todo el recuadro */}
                        <label
                            htmlFor={o.id}
                            className={`d-flex gap-2 h-100 border rounded p-3 opcion-entrega ${valor === o.id ? "border-dark bg-light" : ""}`}
                        >
                            <input
                                type="radio"
                                id={o.id}
                                name="entrega"
                                className="form-check-input flex-shrink-0"
                                checked={valor === o.id}
                                onChange={() => alCambiar(o.id)}
                            />
                            <span>
                                <span className="fw-semibold d-block">{o.texto}</span>
                                <small className="text-muted">{o.detalle}</small>
                            </span>
                        </label>

                    </div>
                ))}
            </div>

        </fieldset>
    )
}

export default OpcionesEntrega
