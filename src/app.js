require("dotenv").config();
require("./db/schemas/ServicioSchema");
require("./db/schemas/ObraSocialSchema");
require("./db/schemas/UsuarioSchema");
const cors = require('cors');

const express         = require("express");
const swaggerUi       = require("swagger-ui-express");
const swaggerSpec     = require("./config/swagger");

const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const turnoRoutes          = require("./routes/turnoRoutes");
const disponibilidadRoutes = require("./routes/disponibilidadRoutes");
const medicoRoutes         = require("./routes/medicoRoutes");
const pacienteRoutes       = require("./routes/pacienteRoutes");
const servicioRoutes       = require("./routes/servicioRoutes");
const notificacionRoutes   = require("./routes/notificacionRoutes");
const obraSocialRoutes     = require("./routes/obraSocialRoutes");
const usuarioRoutes        = require("./routes/usuarioRoutes");

const { notFoundHandler } = require("./middlewares/notFoundHandler");
const { errorLogger }     = require("./middlewares/errorLogger");
const { errorHandler }    = require("./middlewares/errorHandler");
const { verificarToken }  = require("./middlewares/authHandler");

const medicoController   = require("./controllers/medicoController");
const pacienteController = require("./controllers/pacienteController");
const usuarioController  = require("./controllers/usuarioController");

const app = express();

app.use(express.json());
const allowedOrigins = [
    "http://localhost:3000",
    process.env.FRONTEND_URL,
    "https://two026-1c-frontend-mn-grupo-12.onrender.com",
].filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error(`Origen no permitido por CORS: ${origin}`));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
}));

app.options(/(.*)/,  cors());

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// (sin token)
app.get("/health", (req, res) => res.json({ status: "ok" }));
app.post("/usuarios/login", usuarioController.login);
app.post("/usuarios",       usuarioController.crearUsuario);
app.post("/medicos",        medicoController.createMedico);
app.post("/pacientes",      pacienteController.createPaciente);

// descomentar en produccion
//  Protegidas (piden token)
app.use(verificarToken);

app.use("/turnos",           turnoRoutes);
app.use("/disponibilidades", disponibilidadRoutes);
app.use("/medicos",          medicoRoutes);
app.use("/pacientes",        pacienteRoutes);
app.use("/servicios",        servicioRoutes);
app.use("/obras-sociales",   obraSocialRoutes);
app.use("/usuarios",         usuarioRoutes);
app.use("/notificaciones",   notificacionRoutes);


 // Eliminar en producción no pide jwt
/*app.use("/turnos",           turnoRoutes);
app.use("/disponibilidades", disponibilidadRoutes);
app.use("/medicos",          medicoRoutes);
app.use("/pacientes",        pacienteRoutes);
app.use("/servicios",        servicioRoutes);
app.use("/obras-sociales",   obraSocialRoutes);
app.use("/usuarios",         usuarioRoutes);
app.use("/notificaciones",   notificacionRoutes); 
*/
app.use(notFoundHandler);
app.use(errorLogger);
app.use(errorHandler);

module.exports = app;
