const rolesDesdeBackend: Record<string, string> = {
    ADMIN: "Administrador",
    VENDEDOR: "Vendedor",
    CLIENTE: "Cliente"
};

const rolesHaciaBackend: Record<string, string> = {
    Administrador: "ADMIN",
    Vendedor: "VENDEDOR",
    Cliente: "CLIENTE"
};

// Nombres que se muestran en los formularios
export const roles = Object.keys(rolesHaciaBackend);

export function rolDesdeBackend(rol: string): string {
    const traducido = rolesDesdeBackend[rol];
    if (!traducido) throw new Error(`El backend devolvió un rol desconocido: ${rol}`);
    return traducido;
}

export function rolHaciaBackend(rol: string): string {
    const traducido = rolesHaciaBackend[rol];
    if (!traducido) throw new Error(`El frontend tiene un rol desconocido: ${rol}`);
    return traducido;
}
