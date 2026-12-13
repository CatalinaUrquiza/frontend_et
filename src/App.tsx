import { useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Inicio from './paginas/Inicio'
import Productos from './paginas/Productos'
import Navbar from './componentes/organismos/Navbar'
import Footer from './componentes/organismos/Footer'
import Avisos from './componentes/organismos/Avisos'
import RutaProtegida from './componentes/organismos/RutaProtegida'
import QuienesSomos from './paginas/quienesSomos'
import Contacto from './paginas/Contacto'
import DetalleProducto from './paginas/DetalleProducto'
import Login from './paginas/Login'
import Registro from './paginas/Registro'
import Blogs from './paginas/Blogs'
import DetalleBlog from './paginas/DetalleBlog'
import NoEncontrada from './paginas/NoEncontrada'
import Carrito from './paginas/Carrito'
import Ofertas from './paginas/Ofertas'
import AdminLayout from './paginas/admin/AdminLayout'
import AdminDashboard from './paginas/admin/AdminDashboard'
import AdminProductos from './paginas/admin/AdminProductos'
import AdminProductoDetalle from './paginas/admin/AdminProductoDetalle'
import AdminProductoForm from './paginas/admin/AdminProductoForm'
import AdminOrdenes from './paginas/admin/AdminOrdenes'
import AdminBoleta from './paginas/admin/AdminBoleta'
import AdminUsuarios from './paginas/admin/AdminUsuarios'
import AdminUsuarioForm from './paginas/admin/AdminUsuarioForm'
import AdminUsuarioDetalle from './paginas/admin/AdminUsuarioDetalle'
import AdminCategorias from './paginas/admin/AdminCategorias'
import AdminCategoriaForm from './paginas/admin/AdminCategoriaForm'
import Checkout from './paginas/Checkout'
import PagoCorrecto from './paginas/PagoCorrecto'
import PagoError from './paginas/PagoError'
import AdminReportes from './paginas/admin/AdminReportes'
import AdminPerfil from './paginas/admin/AdminPerfil'

function App() {

  const { pathname } = useLocation()

  // Al cambiar de página, parte desde arriba
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  const rutas = (
    <Routes>

      <Route
        path = "/"
        element = {<Inicio />}
      />

      <Route
        path = "/productos"
        element = {<Productos />}
      />

      <Route
        path = "/ofertas"
        element = {<Ofertas />}
      />

      <Route
        path = "/quienesSomos"
        element = {<QuienesSomos />}
      />

      <Route
        path = "/contacto"
        element = {<Contacto />}
      />

      <Route
        path = "/login"
        element = {<Login />}
      />

      <Route
        path = "/registro"
        element = {<Registro />}
      />

      <Route
        path = "/blogs"
        element = {<Blogs />}
      />

      {/* Una página por noticia, según su id */}
      <Route
        path = "/blogs/:id"
        element = {<DetalleBlog />}
      />

      <Route
        path = "/carrito"
        element = {<Carrito />}
      />

      {/* Compra: formulario de pago y resultado */}
      <Route
        path = "/checkout"
        element = {<Checkout />}
      />

      <Route
        path = "/pago-correcto"
        element = {<PagoCorrecto />}
      />

      <Route
        path = "/pago-error"
        element = {<PagoError />}
      />

      {/* Ruta dinamica para mostrar el detalle segun el id del producto */}
      <Route
        path = "/producto/:id"
        element = {<DetalleProducto />}
      />

      {/* Panel: cada grupo de rutas indica qué roles pueden entrar */}
      <Route element = {<RutaProtegida roles = {['Administrador', 'Vendedor']} />}>
        <Route path = "/admin" element = {<AdminLayout />}>

          {/* Administrador y vendedor (el vendedor solo puede mirar) */}
          <Route path = "productos" element = {<AdminProductos />} />
          <Route path = "productos/criticos" element = {<AdminProductos soloCriticos />} />
          <Route path = "productos/:id" element = {<AdminProductoDetalle />} />
          <Route path = "ordenes" element = {<AdminOrdenes />} />
          <Route path = "ordenes/:numero" element = {<AdminBoleta />} />

          {/* Dirección del panel que no existe */}
          <Route path = "*" element = {<NoEncontrada ruta = "/admin" textoEnlace = "Volver al panel" />} />

          {/* Solo administrador */}
          <Route element = {<RutaProtegida roles = {['Administrador']} />}>
            <Route index element = {<AdminDashboard />} />

            <Route path = "productos/nuevo" element = {<AdminProductoForm />} />
            <Route path = "productos/editar/:id" element = {<AdminProductoForm />} />

            <Route path = "usuarios" element = {<AdminUsuarios />} />
            <Route path = "usuarios/nuevo" element = {<AdminUsuarioForm />} />
            <Route path = "usuarios/editar/:correo" element = {<AdminUsuarioForm />} />
            <Route path = "usuarios/:correo" element = {<AdminUsuarioDetalle />} />

            <Route path = "categorias" element = {<AdminCategorias />} />
            <Route path = "categorias/nueva" element = {<AdminCategoriaForm />} />
            <Route path = "categorias/editar/:id" element = {<AdminCategoriaForm />} />

            <Route path = "reportes" element = {<AdminReportes />} />
            <Route path = "perfil" element = {<AdminPerfil />} />
          </Route>

        </Route>
      </Route>

      {/* Cualquier otra dirección: página 404 */}
      <Route
        path = "*"
        element = {<NoEncontrada />}
      />

    </Routes>
  )

  // El panel de administración tiene su propio menú y su propio <main>
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return (
      <>
        {rutas}
        <Avisos />
      </>
    )
  }

  // La tienda: menú arriba, contenido al centro y footer siempre al final
  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />
      <main className="flex-grow-1">{rutas}</main>
      <Footer />
      <Avisos />
    </div>
  )
}

export default App
