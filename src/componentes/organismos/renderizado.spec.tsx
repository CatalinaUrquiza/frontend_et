import { createElement } from "react";
import { flushSync } from "react-dom";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import Alerta from "../atomos/Alerta";
import BotonAgregar from "../atomos/BotonAgregar";
import ListaProductos from "./ListaProductos";
import type { Producto } from "../../utils/tipos";

describe("componentes de la tienda", () => {
    let contenedor: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        contenedor = document.createElement("div");
        document.body.appendChild(contenedor);
        root = createRoot(contenedor);
    });

    afterEach(() => {
        flushSync(() => root.unmount());
        contenedor.remove();
    });

    it("muestra una alerta solo cuando recibe un mensaje", () => {
        flushSync(() => root.render(createElement(Alerta, { tipo: "danger", mensaje: "" })));
        expect(contenedor.querySelector('[role="alert"]')).toBeNull();

        flushSync(() => root.render(createElement(Alerta, { tipo: "danger", mensaje: "No disponible" })));
        expect(contenedor.querySelector('[role="alert"]')?.textContent).toBe("No disponible");
    });

    it("renderiza todas las tarjetas que recibe en sus propiedades", () => {
        const productos: Producto[] = ["A", "B", "C"].map(id => ({
            id,
            nombre: `Producto ${id}`,
            precio: 1000,
            precioOferta: null,
            marca: "Marca",
            categoria: "herramientas",
            subcategoria: "Manuales",
            unidad: "Unidad",
            imagen: "/img/producto.webp",
            stock: 3
        }));

        flushSync(() => root.render(
            createElement(MemoryRouter, null, createElement(ListaProductos, { productos }))
        ));

        expect(contenedor.querySelectorAll("article").length).toBe(3);
    });

    it("ejecuta el evento de clic recibido como propiedad", () => {
        const alClick = jasmine.createSpy("alClick");
        flushSync(() => root.render(
            createElement(BotonAgregar, { alClick, sinStock: false })
        ));

        flushSync(() => {
            contenedor.querySelector("button")?.click();
        });

        expect(alClick).toHaveBeenCalledTimes(1);
    });
});
