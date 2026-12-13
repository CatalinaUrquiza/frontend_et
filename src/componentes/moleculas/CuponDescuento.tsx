import { useState } from 'react'
import Input from '../atomos/Input'
import MensajeCampo from '../atomos/MensajeCampo'
import { revisarCuponApi } from '../../utils/api'
import { aplicarCupon, obtenerCarrito, quitarCupon } from '../../utils/carrito'

interface CuponProps {
    cupon: string;    // código aplicado (vacío si no hay)
    motivo: string;   // por qué no está descontando
}

// Campo para ingresar un cupón, o el cupón aplicado con la opción de quitarlo
function CuponDescuento({ cupon, motivo }: CuponProps) {

    const [codigo, setCodigo] = useState("")
    const [error, setError] = useState("")
    const [aplicando, setAplicando] = useState(false)

    const escribir = (texto: string) => {
        setCodigo(texto)
        setError("")
    }

    // Se usa un form para que también funcione con la tecla Enter
    const aplicar = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()
        setAplicando(true)
        setError("")

        try {
            const respuesta = await revisarCuponApi(codigo, obtenerCarrito())
            const mensaje = respuesta.valido
                ? aplicarCupon(respuesta.codigo, respuesta.porcentaje)
                : respuesta.motivo
            setError(mensaje)
            if (mensaje === "") setCodigo("")
        } catch (fallo) {
            setError(fallo instanceof Error
                ? fallo.message
                : "No se pudo validar el cupón. Intenta nuevamente.")
        } finally {
            setAplicando(false)
        }
    }

    if (cupon !== "") {
        return (
            <div className="mb-4">
                <div className="d-flex justify-content-between align-items-center">
                    <span>
                        <i className="bi bi-ticket-perforated me-2"></i>
                        Cupón <strong>{cupon}</strong>
                    </span>
                    <button type="button" className="btn btn-sm btn-outline-secondary" onClick={quitarCupon}>
                        Quitar
                    </button>
                </div>
                <MensajeCampo id="cupon-mensaje" error={motivo} />
            </div>
        )
    }

    return (
        <form className="mb-4" onSubmit={aplicar} noValidate>
            <label htmlFor="cupon" className="form-label text-muted">
                Ingrese el cupón de descuento
            </label>
            <div className="input-group">
                <Input
                    tipo="text"
                    nombre="cupon"
                    valor={codigo}
                    alCambiar={escribir}
                    error={error}
                    placeholder="EJ: MAESTRO10"
                    autoCompletar="off"
                    descritoPor="cupon-mensaje"
                />
                <button className="btn btn-outline-secondary" type="submit" disabled={aplicando}>
                    {aplicando ? "Validando..." : "Aplicar"}
                </button>
            </div>
            <MensajeCampo id="cupon-mensaje" error={error} ayuda="No acumulable con productos en oferta." />
        </form>
    )
}

export default CuponDescuento
