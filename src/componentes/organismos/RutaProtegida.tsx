import { Navigate, Outlet } from 'react-router-dom'
import { obtenerSesion, rutaInicio } from '../../utils/sesion'

interface RutaProtegidaProps {
    roles: string[];   // roles que pueden entrar
}

// Envuelve rutas en App.tsx. Sin sesión lleva al login; con un rol que no
// corresponde, devuelve a la página de inicio de ese rol.
function RutaProtegida({ roles }: RutaProtegidaProps) {

    const usuario = obtenerSesion()

    if (!usuario) {
        return <Navigate to="/login" replace />
    }

    if (!roles.includes(usuario.rol)) {
        return <Navigate to={rutaInicio(usuario.rol)} replace />
    }

    return <Outlet />
}

export default RutaProtegida
