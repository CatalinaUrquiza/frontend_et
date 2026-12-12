import MensajeCampo from "../atomos/MensajeCampo";

type Props = {
    etiqueta: string;
    nombre: string;
    valor: string;
    alCambiar: (valor: string) => void;
    alSalir?: () => void;
    error?: string;
    maximo: number; // Se usa para el contador de caracteres
    placeholder?: string;
};

// Campo para textos largos, con contador de caracteres
function CampoTexto({ etiqueta, nombre, valor, alCambiar, alSalir, error, maximo, placeholder }: Props) {

    const idMensaje = `${nombre}-mensaje`

    return (
        <div className="mb-3">
            <label className="form-label" htmlFor={nombre}>
                {etiqueta}
            </label>

            <textarea
                id={nombre}
                name={nombre}
                className={`form-control ${error ? "is-invalid" : ""}`}
                rows={4}
                placeholder={placeholder}
                value={valor}
                onChange={(e) => alCambiar(e.target.value)}
                onBlur={alSalir}
                aria-invalid={error ? true : undefined}
                aria-describedby={idMensaje}
            />

            <MensajeCampo id={idMensaje} error={error} ayuda={`${valor.length} de ${maximo} caracteres`} />
        </div>
    );
}

export default CampoTexto;
