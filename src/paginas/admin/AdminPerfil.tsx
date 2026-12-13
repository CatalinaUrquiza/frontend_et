import { useState } from 'react'
import { Link } from 'react-router-dom'
import CampoFormulario from '../../componentes/moleculas/CampoFormulario'
import Alerta from '../../componentes/atomos/Alerta'
import useFormulario from '../../hooks/useFormulario'
import { validarPerfil } from '../../utils/validaciones'
import { buscarUsuario, actualizarUsuario, esDePrueba } from '../../datos/usuarios'

function AdminPerfil() {

    // Quién tiene la sesión iniciada
    const guardado = localStorage.getItem('usuarioActivo')
    const activo = guardado ? JSON.parse(guardado) : null

    const { valores, campo, enviar, reiniciar } = useFormulario(
        { nombre: (activo?.nombre ?? "") as string, claveActual: "", clave: "", confirmarClave: "" },
        validarPerfil
    )

    const [aviso, setAviso] = useState("")
    const [error, setError] = useState("")

    if (!activo) {
        return (
            <div>
                <h1>Perfil</h1>
                <p className="text-muted">No hay una sesión activa.</p>
                <Link to="/login" className="btn btn-outline-dark">Iniciar sesión</Link>
            </div>
        )
    }

    // Los usuarios de prueba vienen predefinidos y no se editan
    if (esDePrueba(activo.correo)) {
        return (
            <div className="row justify-content-center">
                <div className="col-12 col-lg-6">
                    <h1 className="mb-4">Mi perfil</h1>
                    <div className="card shadow-sm p-4">
                        <p className="mb-1"><strong>Nombre:</strong> {activo.nombre || "—"}</p>
                        <p className="mb-1"><strong>Correo:</strong> {activo.correo}</p>
                        <p className="mb-3"><strong>Rol:</strong> {activo.rol}</p>
                        <p className="text-muted small mb-0">
                            Esta es una cuenta de prueba predefinida y sus datos no se pueden editar.
                        </p>
                    </div>
                </div>
            </div>
        )
    }

    const guardar = () => {
        setAviso("")
        setError("")

        const datos: { nombre: string, clave?: string } = { nombre: valores.nombre.trim() }

        // Solo se cambia la contraseña si escribió una nueva
        if (valores.clave !== "") {
            if (buscarUsuario(activo.correo)?.clave !== valores.claveActual) {
                setError("La contraseña actual no es correcta")
                return
            }
            datos.clave = valores.clave
        }

        actualizarUsuario(activo.correo, datos)

        // Se actualiza también la sesión para que la barra superior muestre el nombre nuevo
        localStorage.setItem('usuarioActivo', JSON.stringify({ ...activo, ...datos }))

        reiniciar({ nombre: datos.nombre, claveActual: "", clave: "", confirmarClave: "" })
        setAviso("Perfil actualizado")
    }

    return (
        <div className="row justify-content-center">
            <div className="col-12 col-lg-6">

                <h1 className="mb-4">Mi perfil</h1>

                <div className="card shadow-sm p-4">

                    <form onSubmit={enviar(guardar)} noValidate>

                        <Alerta tipo="success" mensaje={aviso} />
                        <Alerta tipo="danger" mensaje={error} />

                        {/* El correo es el identificador y el rol lo define otro administrador */}
                        <p className="text-muted mb-1">Correo: <strong>{activo.correo}</strong></p>
                        <p className="text-muted">Rol: <strong>{activo.rol}</strong></p>

                        <CampoFormulario etiqueta="Nombre *" tipo="text" autoCompletar="name" {...campo("nombre")} />

                        <hr />
                        <h2 className="h6 mb-3">Cambiar contraseña (opcional)</h2>

                        <CampoFormulario etiqueta="Contraseña actual" tipo="password" autoCompletar="current-password" {...campo("claveActual")} />
                        <CampoFormulario etiqueta="Nueva contraseña" tipo="password" ayuda="Entre 4 y 10 caracteres" autoCompletar="new-password" {...campo("clave")} />
                        <CampoFormulario etiqueta="Repetir nueva contraseña" tipo="password" autoCompletar="new-password" {...campo("confirmarClave")} />

                        <div className="d-flex gap-2">
                            <button type="submit" className="btn btn-dark">Guardar cambios</button>
                            <Link to="/admin" className="btn btn-outline-secondary">Cancelar</Link>
                        </div>

                    </form>

                </div>
            </div>
        </div>
    )
}

export default AdminPerfil