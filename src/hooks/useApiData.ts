import { useEffect, useState } from "react";
import { ErrorApi } from "../utils/api";

function useApiData<T>(consultar: () => Promise<T>, inicial: T) {
    const [datos, setDatos] = useState<T>(inicial);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let activo = true;

        consultar()
            .then(resultado => {
                if (activo) setDatos(resultado);
            })
            .catch((fallo: unknown) => {
                if (!activo) return;
                setError(fallo instanceof ErrorApi
                    ? fallo.message
                    : "No se pudo conectar con el catálogo. Verifica que el servicio esté iniciado.");
            })
            .finally(() => {
                if (activo) setCargando(false);
            });

        return () => {
            activo = false;
        };
    }, [consultar]);

    return { datos, cargando, error };
}

export default useApiData;
