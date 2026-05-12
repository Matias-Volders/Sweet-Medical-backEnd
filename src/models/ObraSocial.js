class Plan {
    constructor({ id, nombre, coberturas = [],  // [{ servicioId, porcentajeCubierto }] //como el servicio es practica o especialidad te ahorra doble campo cobertura
    } = {}) {
        this.id = id;
        this.nombre = nombre;
        this.coberturas = coberturas;
    }

    //DELEGAR EN SERVICES
    getCoberturaParaServicio(servicioId) {
        return this.coberturas.find(
            (c) => String(c.servicioId) === String(servicioId)
        ) || null;
    }
}

class ObraSocial {
    constructor({ id,  nombre,  planes = [],
    } = {}) {
        this.id = id;
        this.nombre = nombre;
        this.planes = planes;
    }
}

module.exports = { ObraSocial, Plan };
