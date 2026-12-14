import { aplicarCupon, calcularResumen, motivoSinCupon, quitarCupon } from "./carrito";
import type { ItemCarrito } from "./tipos";

describe("reglas del carrito", () => {
    beforeEach(() => {
        localStorage.clear();
    });

    afterEach(() => {
        localStorage.clear();
    });

    it("calcula el descuento del cupón validado sobre un carrito regular", () => {
        const carrito: ItemCarrito[] = [{
            id: "HM002",
            nombre: "Alicate",
            precio: 5000,
            cantidad: 2,
            imagen: ""
        }];

        expect(aplicarCupon("MAESTRO10", 10, carrito)).toBe("");
        expect(calcularResumen(carrito)).toEqual({
            subtotal: 10000,
            cupon: "MAESTRO10",
            motivo: "",
            descuento: 1000,
            total: 9000
        });
    });

    it("rechaza el cupón cuando algún artículo ya está en oferta", () => {
        const carrito: ItemCarrito[] = [{
            id: "MC001",
            nombre: "Cemento",
            precio: 4000,
            precioOriginal: 5000,
            cantidad: 1,
            imagen: ""
        }];

        expect(motivoSinCupon(carrito)).toContain("no se puede usar junto");
        expect(aplicarCupon("MAESTRO10", 10, carrito)).toContain("no se puede usar junto");
        quitarCupon();
    });
});
