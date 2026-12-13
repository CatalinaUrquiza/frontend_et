import { pagarCompraApi } from "./api";
import {
    calcularResumen,
    guardarUltimoPedido,
    obtenerCarrito,
    vaciarCarrito
} from "./carrito";
import type { DatosCliente, ItemCarrito, Pedido } from "./tipos";

function convertirItemsBoleta(
    itemsBoleta: { id: string; nombre: string; precio: number; cantidad: number }[],
    carrito: ItemCarrito[]
): ItemCarrito[] {
    return itemsBoleta.map(item => {
        const productoLocal = carrito.find(
            producto => producto.id.toUpperCase() === item.id.toUpperCase()
        );

        return {
            id: item.id,
            nombre: item.nombre,
            precio: item.precio,
            cantidad: item.cantidad,
            imagen: productoLocal?.imagen ?? ""
        };
    });
}

export async function procesarCompra(
    cliente: DatosCliente,
    aprobado: boolean
): Promise<Pedido> {
    const carrito = obtenerCarrito();
    const resumen = calcularResumen(carrito);
    const respuesta = await pagarCompraApi({
        ...cliente,
        items: carrito.map(({ id, cantidad }) => ({ id, cantidad })),
        cupon: resumen.cupon,
        aprobado
    });

    let pedido: Pedido;

    if (respuesta.exitoso) {
        if (!respuesta.boleta) {
            throw new Error(
                "El servidor confirmó la compra, pero no devolvió la boleta. No intentes pagar de nuevo; contacta a la tienda para confirmar el estado."
            );
        }

        const boleta = respuesta.boleta;
        pedido = {
            numero: boleta.numero,
            codigoOrden: boleta.codigoOrden,
            fecha: boleta.fecha,
            cliente,
            items: convertirItemsBoleta(boleta.items, carrito),
            subtotal: boleta.subtotal,
            descuento: boleta.descuento,
            cupon: boleta.cupon,
            total: boleta.total,
            estado: "exitoso",
            motivo: ""
        };
    } else {
        pedido = {
            numero: 0,
            codigoOrden: "",
            fecha: new Date().toISOString(),
            cliente,
            items: carrito,
            subtotal: resumen.subtotal,
            descuento: resumen.descuento,
            cupon: resumen.cupon,
            total: resumen.total,
            estado: "error",
            motivo: respuesta.motivo || "No se pudo completar la compra."
        };
    }

    guardarUltimoPedido(pedido);
    if (pedido.estado === "exitoso") vaciarCarrito();
    return pedido;
}
