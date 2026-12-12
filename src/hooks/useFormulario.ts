import React, { useState } from 'react'

// Hook que comparten todos los formularios: guarda los valores, calcula los
// errores en tiempo real y decide cuándo mostrarlos.
//
// - iniciales: valor inicial de cada campo
// - validar: función que recibe los valores y devuelve { campo: 'mensaje de error' }
function useFormulario<T extends { [K in keyof T]: string }>(
    iniciales: T | (() => T),
    validar: (valores: T) => { [campo: string]: string }
) {
    const [valores, setValores] = useState<T>(iniciales)

    // Campos por los que el usuario ya pasó. Así no se muestran errores
    // en un campo que todavía no ha alcanzado a llenar.
    const [tocados, setTocados] = useState<string[]>([])

    // Se recalcula en cada renderizado, es decir, con cada tecla
    const errores = validar(valores)

    // Cambia uno o más campos a la vez. Parte del valor más reciente (previos), porque
    // el autocompletado del navegador puede llenar varios campos al mismo tiempo.
    const cambiar = (cambios: Partial<T>) => setValores(previos => ({ ...previos, ...cambios }))

    // Props que necesita un campo: <CampoFormulario etiqueta="Nombre" {...campo("nombre")} />
    const campo = (nombre: keyof T & string) => ({
        nombre,
        valor: valores[nombre] as string,
        error: tocados.includes(nombre) ? errores[nombre] : undefined,
        alCambiar: (valor: string) => cambiar({ [nombre]: valor } as unknown as Partial<T>),
        alSalir: () => setTocados(previos => [...previos, nombre])
    })

    // Al enviar: si hay errores los muestra todos y lleva el cursor al primero.
    // Si no hay, ejecuta la función recibida.
    const enviar = (alSerValido: () => void) => (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault() // Evita recargar la página

        const conError = Object.keys(errores)
        if (conError.length > 0) {
            setTocados(Object.keys(valores))
            document.getElementById(conError[0])?.focus()
            return
        }

        alSerValido()
    }

    // Vuelve a los valores iniciales, o a los que se le indiquen
    const reiniciar = (nuevos?: T) => {
        setValores(nuevos ?? iniciales)
        setTocados([])
    }

    return { valores, cambiar, campo, enviar, reiniciar }
}

export default useFormulario
