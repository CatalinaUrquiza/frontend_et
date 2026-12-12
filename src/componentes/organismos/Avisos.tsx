import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { suscribirAvisos } from '../../utils/avisos'

interface Aviso {
    mensaje: string;
    ok: boolean;
}

// Muestra el último aviso en una esquina y lo quita solo después de 3 segundos
function Avisos() {

    const [aviso, setAviso] = useState<Aviso | null>(null)

    useEffect(() => {
        let temporizador: number | undefined

        const cancelar = suscribirAvisos((nuevo: Aviso) => {
            setAviso(nuevo)
            window.clearTimeout(temporizador)
            temporizador = window.setTimeout(() => setAviso(null), 3000)
        })

        return () => {
            cancelar()
            window.clearTimeout(temporizador)
        }
    }, [])

    return (
        // role="status" hace que los lectores de pantalla lean el aviso
        <div className="toast-container position-fixed bottom-0 end-0 p-3" role="status">
            {aviso && (
                <div className={`toast show text-bg-${aviso.ok ? "success" : "danger"}`}>
                    <div className="toast-body d-flex justify-content-between align-items-center gap-3">
                        {aviso.mensaje}
                        {aviso.ok && (
                            <Link to="/carrito" className="text-white fw-bold text-nowrap">Ver carrito</Link>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}

export default Avisos
