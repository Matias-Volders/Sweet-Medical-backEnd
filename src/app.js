require("dotenv").config();
require("./db/schemas/ServicioSchema");
require("./db/schemas/ObraSocialSchema");
require("./db/schemas/UsuarioSchema");
const cors = require('cors');


const express         = require("express");
const swaggerUi       = require("swagger-ui-express");
const cors = require("cors")
const swaggerSpec     = require("./config/swagger");

const turnoRoutes          = require("./routes/turnoRoutes");
const disponibilidadRoutes = require("./routes/disponibilidadRoutes");
const medicoRoutes         = require("./routes/medicoRoutes");
const pacienteRoutes = require("./routes/pacienteRoutes");
const servicioRoutes = require("./routes/servicioRoutes");
const notificacionRoutes = require("./routes/notificacionRoutes");
const obraSocialRoutes  = require("./routes/obraSocialRoutes");
const usuarioRoutes     = require("./routes/usuarioRoutes");

const { notFoundHandler } = require("./middlewares/notFoundHandler");
const { errorLogger }     = require("./middlewares/errorLogger");
const { errorHandler }    = require("./middlewares/errorHandler");
const { authHandler }     = require("./middlewares/authHandler")

const app = express();

app.use(express.json());
app.use(cors({
    origin: process.env.FRONTEND_URL, // agregar al .env el puerto
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], // Verbos permitidos para seguridad
}));

app.use(cors({origin: 'http://localhost:3000'}));

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use("/turnos",           turnoRoutes);
app.use("/disponibilidades", disponibilidadRoutes);
app.use("/medicos",          medicoRoutes);

app.use("/pacientes", pacienteRoutes);
app.get("/health", (req, res) => res.json({ status: "ok" }));
app.use("/servicios", servicioRoutes);
app.use("/obras-sociales", obraSocialRoutes);
app.use("/usuarios", usuarioRoutes);

app.use("/notificaciones", notificacionRoutes);

app.use(notFoundHandler);
app.use(errorLogger);
app.use(errorHandler);

module.exports = app;
