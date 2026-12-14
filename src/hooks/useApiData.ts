import { useEffect, useState } from "react";
import { ErrorApi } from "../utils/api";

function useApiData<T>(consultar: () => Promise<T>, inicial: T) {
    const [datos, setDatos] = useState<T>(inicial);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");
    const [version, setVersion] = useState(0);

    useEffect(() => {
        let activo = true;

        consultar()
            .then(resultado => {
                if (activo) {
                    setDatos(resultado);
                    setError("");
                }
            })
            .catch((fallo: unknown) => {
                if (!activo) return;
                setError(fallo instanceof ErrorApi
                    ? fallo.message
                    : "No se pudo conectar con el servidor. Verifica que los servicios estén iniciados.");
            })
            .finally(() => {
                if (activo) setCargando(false);
            });

        return () => {
            activo = false;
        };
    }, [consultar, version]);

    const recargar = () => {
        setCargando(true);
        setError("");
        setVersion(actual => actual + 1);
    };
    return { datos, cargando, error, recargar };
}

export default useApiData;
