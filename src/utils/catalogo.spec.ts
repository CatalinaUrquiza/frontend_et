import { estaEnOferta, precioFinal } from "./catalogo";

describe("utilidades del catálogo", () => {
    it("usa el precio normal cuando la API indica que no hay oferta", () => {
        expect(estaEnOferta({ precio: 5000, precioOferta: null })).toBeFalse();
        expect(precioFinal({ precio: 5000, precioOferta: null })).toBe(5000);
    });
});
