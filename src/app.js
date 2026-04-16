const express = require("express");
const app = express();

const turnoRoutes = require("./routes/turnoRoutes");
app.use("/turnos", turnoRoutes);

const disponibilidadRoutes = require("./routes/disponibilidadRoutes");
app.use("/disponibilidades", disponibilidadRoutes);


app.use(express.json());
app.get("/health", (req, res) => {
    res.json({ status: "ok" });
});


const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en puerto ${PORT}`);
});