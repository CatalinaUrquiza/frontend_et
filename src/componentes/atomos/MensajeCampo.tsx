type Props = {
    id: string;
    error?: string;
    ayuda?: string;
};

// Texto bajo un campo: el error si lo hay; si no, la ayuda
function MensajeCampo({ id, error, ayuda }: Props) {

    if (error) {
        return <div id={id} className="invalid-feedback d-block">{error}</div>
    }

    if (ayuda) {
        return <div id={id} className="form-text">{ayuda}</div>
    }

    return null
}

export default MensajeCampo
