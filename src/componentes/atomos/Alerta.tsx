type Props = {
    tipo: "success" | "danger" | "warning";
    mensaje: string;
};

// Aviso general de un formulario. Si no hay mensaje, no muestra nada.
function Alerta({ tipo, mensaje }: Props) {

    if (mensaje === "") return null

    return (
        <div className={`alert alert-${tipo}`} role="alert">
            {mensaje}
        </div>
    )
}

export default Alerta
