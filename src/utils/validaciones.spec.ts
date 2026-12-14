import { validarContacto, validarCorreo, validarRut } from "./validaciones";

describe("validaciones del cliente", () => {
    it("acepta correo permitido y RUN válido, y rechaza datos inválidos", () => {
        expect(validarCorreo("persona@gmail.com")).toBeTrue();
        expect(validarCorreo("persona@ejemplo.com")).toBeFalse();
        expect(validarRut("111111111")).toBeTrue();
        expect(validarRut("111111112")).toBeFalse();
        expect(validarContacto({ nombre: "", correo: "mal@dominio.com", mensaje: "" })).toEqual(
            jasmine.objectContaining({
                nombre: jasmine.any(String),
                correo: jasmine.any(String),
                mensaje: jasmine.any(String)
            })
        );
    });
});
