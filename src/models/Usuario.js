
const RolUsuario = {
        PACIENTE: "PACIENTE",
        MEDICO: "MEDICO",
    };

class Usuario {
    constructor({id, email, password, rol, perfilId = null, activo = true,
    } = {}) {
            this.id = id;
            this.email = email;
            this.password = password;
            this.rol = rol;
            this.perfilId = perfilId;
            this.activo = activo;
        }
}

module.exports = { Usuario, RolUsuario };