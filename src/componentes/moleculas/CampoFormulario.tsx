import Input from "../atomos/Input";
import MensajeCampo from "../atomos/MensajeCampo";

type Props = {
    etiqueta: string;
    tipo: string;
    nombre: string;
    valor: string; // Recibe el valor del campo
    alCambiar: (valor: string) => void; // Recibe la funcion que actualiza el valor
    alSalir?: () => void;
    error?: string;
    ayuda?: string; // Sugerencia que se muestra bajo el campo
    placeholder?: string;
    autoCompletar?: string;
    sugerencias?: string[];
};

function CampoFormulario({ etiqueta, nombre, error, ayuda, ...resto }: Props) {

    const idMensaje = `${nombre}-mensaje`

    return (
        <div className="mb-3">
            <label className="form-label" htmlFor={nombre}>
                {etiqueta}
            </label>

            <Input
                nombre={nombre}
                error={error}
                descritoPor={error || ayuda ? idMensaje : undefined}
                {...resto}
            />

            <MensajeCampo id={idMensaje} error={error} ayuda={ayuda} />
        </div>
    );
}

export default CampoFormulario;
