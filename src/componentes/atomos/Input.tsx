type Props = {
    tipo: string;
    nombre: string;
    valor: string; // Valor actual del campo
    alCambiar: (valor: string) => void; // Función para actualizar el valor
    alSalir?: () => void; // Se ejecuta cuando el usuario sale del campo
    error?: string;
    placeholder?: string;
    autoCompletar?: string; // Le dice al navegador qué dato es (email, name, etc.)
    sugerencias?: string[]; // Opciones que se ofrecen mientras escribe
    descritoPor?: string; // id del texto de ayuda o de error
};

function Input({ tipo, nombre, valor, alCambiar, alSalir, error, placeholder, autoCompletar, sugerencias = [], descritoPor }: Props) {

    const idLista = `${nombre}-sugerencias`

    return (
        <>
            <input
                type={tipo}
                id={nombre}
                name={nombre}
                className={`form-control ${error ? "is-invalid" : ""}`}
                placeholder={placeholder}
                autoComplete={autoCompletar}
                list={sugerencias.length > 0 ? idLista : undefined}
                aria-invalid={error ? true : undefined}
                aria-describedby={descritoPor}

                // Muestra el valor guardado
                value={valor}

                // Detecta cuando el usuario escribe
                onChange={(e) => alCambiar(e.target.value)}

                // Detecta cuando el usuario sale del campo
                onBlur={alSalir}
            />

            {sugerencias.length > 0 && (
                <datalist id={idLista}>
                    {sugerencias.map(s => <option key={s} value={s} />)}
                </datalist>
            )}
        </>
    );
}

export default Input;
