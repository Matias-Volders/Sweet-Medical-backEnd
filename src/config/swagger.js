const swaggerJsdoc = require("swagger-jsdoc");

const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title:       "API Turnos Médicos",
            version:     "2.0.0",
            description: "API REST para gestión de turnos médicos con persistencia MongoDB",
        },
        servers: [
            { url: "http://localhost:3000", description: "Servidor local" },
        ],
    },
    apis: ["./src/routes/*.js"],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
