import MensajeCampo from "../atomos/MensajeCampo";

type Props = {
    etiqueta: string;
    nombre: string;
    valor: string;
    opciones: string[];
    textoInicial: string;
    alCambiar: (valor: string) => void;
    alSalir?: () => void;
    error?: string;
    deshabilitado?: boolean;
};

function CampoSelect({ etiqueta, nombre, valor, opciones, textoInicial, alCambiar, alSalir, error, deshabilitado }: Props) {

    const idMensaje = `${nombre}-mensaje`

    return (
        <div className="mb-3">
            <label className="form-label" htmlFor={nombre}>
                {etiqueta}
            </label>

            <select
                id={nombre}
                className={`form-select ${error ? "is-invalid" : ""}`}
                name={nombre}
                value={valor}
                disabled={deshabilitado}
                onChange={(e) => alCambiar(e.target.value)}
                onBlur={alSalir}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? idMensaje : undefined}
            >
                <option value="">{textoInicial}</option>

                {opciones.map(opcion => (
                    <option key={opcion} value={opcion}>{opcion}</option>
                ))}
            </select>

            <MensajeCampo id={idMensaje} error={error} />
        </div>
    );
}

export default CampoSelect;
