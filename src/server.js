const app = require("./app");
const { conectarDB } = require("./db/connection");

const PORT = process.env.PORT || 8080;

conectarDB().then(() => {
    app.listen(PORT, () => {
    console.log(`Servidor corriendo en puerto ${PORT}`);
    console.log(`Swagger: http://localhost:${PORT}/api-docs`);
    });
});