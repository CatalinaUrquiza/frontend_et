import MensajeCampo from "../atomos/MensajeCampo";

// Una opción puede ser un texto, o un valor con un texto distinto para mostrar
type Opcion = string | { valor: string; texto: string };

type Props = {
    etiqueta: string;
    nombre: string;
    valor: string;
    opciones: Opcion[];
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

                {opciones.map(opcion => {
                    const { valor, texto } = typeof opcion === "string" ? { valor: opcion, texto: opcion } : opcion
                    return <option key={valor} value={valor}>{texto}</option>
                })}
            </select>

            <MensajeCampo id={idMensaje} error={error} />
        </div>
    );
}

export default CampoSelect;
