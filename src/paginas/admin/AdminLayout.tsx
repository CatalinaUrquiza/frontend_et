import { Outlet } from 'react-router-dom'
import AdminSidebar from '../../componentes/organismos/AdminSidebar'
import { obtenerSesion } from '../../utils/sesion'

// Diseño del panel. Quién puede entrar lo controla RutaProtegida, en App.tsx.
function AdminLayout() {

    const usuario = obtenerSesion()

    return (
        <div className="admin-layout">

            <AdminSidebar />

            <main className="admin-main">

                <div className="admin-topbar">
                    <span className="text-muted">{usuario?.rol === 'Vendedor' ? 'Panel de ventas' : 'Panel de administración'}</span>
                    <span className="fw-semibold">{usuario?.nombre || usuario?.correo}</span>
                </div>

                {/* Aquí se muestra la página elegida en la barra lateral */}
                <div className="p-4">
                    <Outlet />
                </div>

            </main>

        </div>
    )
}

export default AdminLayout