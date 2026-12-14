# Ferretería Los Maestros

Tienda online de una ferretería familiar de La Serena, con catálogo, carrito de compras y panel de administración.

Proyecto de la asignatura **DSY1104 Desarrollo Fullstack II**, Duoc UC.

| Integrante | Rol |
|---|---|
| Catalina Urquiza Olivero | Desarrolladora Frontend |
| Felipe Rosales Llantén | Desarrollador Backend |

## Cómo ejecutarlo

Se necesita [Node.js](https://nodejs.org) 22.13 o superior.

```bash
git clone https://github.com/CatalinaUrquiza/frontend_et.git
cd frontend_et
npm install
npm run dev
```

Después, abrir http://localhost:5173 en el navegador.

| Comando | Qué hace |
|---|---|
| `npm run dev` | Inicia el servidor de desarrollo |
| `npm run build` | Revisa los tipos y genera la versión final en `dist/` |
| `npm run preview` | Muestra la versión generada con `build` |
| `npm run lint` | Revisa el código con ESLint |

## Cuentas de prueba

| Rol | Correo | Contraseña | Acceso |
|---|---|---|---|
| Administrador | `admin@duoc.cl` | `admin` | Tienda y panel completo |
| Vendedor | `vendedor@duoc.cl` | `1234` | Tienda; en el panel, productos y órdenes (solo lectura) |
| Cliente | `cliente@gmail.com` | `1234` | Tienda |

## Funcionalidades

**Tienda**

- Catálogo de 85 productos con buscador, filtros por categoría, marca y ofertas, y orden por precio o nombre.
- Detalle de producto con productos relacionados.
- Carrito que respeta el stock disponible y se conserva al cerrar el navegador.
- Cupón `MAESTRO10`: 10% de descuento, no acumulable con productos en oferta.
- Compra con despacho a domicilio o retiro en tienda.
- Registro, inicio de sesión y contacto, con validación en tiempo real.
- Blog con una página por noticia.

**Panel de administración**

- Gestión de productos, categorías, usuarios y estado de las órdenes.
- Boletas imprimibles, reportes de ventas y aviso de stock crítico.

El diseño se adapta a celulares, tablets y computadores.

## Tecnologías

- React 19 y TypeScript
- Vite
- React Router
- Bootstrap 5 y Bootstrap Icons

## Estructura

Los componentes siguen **Atomic Design**: los más simples se combinan para formar los más complejos.

```text
src/
├── componentes/
│   ├── atomos/       Piezas básicas: botones, campos, mensajes
│   ├── moleculas/    Grupos de átomos: tarjetas, campos con etiqueta
│   └── organismos/   Secciones completas: menú, formularios, listas
├── paginas/          Una por ruta; las del panel están en admin/
├── datos/            Contenido fijo: noticias, regiones, entregas, equipo
├── hooks/            useFormulario (formularios) y useApiData (consultas a la API)
└── utils/            Conexión con la API, carrito, sesión, validaciones y tipos
```

Las rutas se definen en `src/App.tsx`.

## Estado actual

- Usuarios, productos, categorías, cupones, boletas y mensajes de contacto se guardan en MySQL, a través del backend (`backend_et`), que debe estar iniciado.
- En el `localStorage` solo quedan el carrito, el último pedido y la sesión (datos del usuario y tokens JWT, nunca la contraseña).
- El acceso por rol se controla en el navegador y también en el backend.
- El pago es simulado: en el checkout se elige si se aprueba o se rechaza.
