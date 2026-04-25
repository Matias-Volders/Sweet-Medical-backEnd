const express = require("express");

const turnoRoutes = require("./routes/turnoRoutes");
const disponibilidadRoutes = require("./routes/disponibilidadRoutes");

const { notFoundHandler } = require("./middlewares/notFoundHandler");
const { errorLogger } = require("./middlewares/errorLogger");
const { errorHandler } = require("./middlewares/errorHandler");

const app = express();

app.use(express.json());

app.use("/turnos", turnoRoutes);
app.use("/disponibilidades", disponibilidadRoutes);

app.get("/health", (req, res) => {
    res.json({ status: "ok" });
});

app.use(notFoundHandler);
app.use(errorLogger);
app.use(errorHandler);

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Servidor corriendo en puerto ${PORT}`);
});