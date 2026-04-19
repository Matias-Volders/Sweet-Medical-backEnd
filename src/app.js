const express = require("express");
const app = express();
app.use(express.json());
const turnoRoutes = require("./routes/turnoRoutes");
app.use("/turnos", turnoRoutes);

const disponibilidadRoutes = require("./routes/disponibilidadRoutes");
app.use("/disponibilidades", disponibilidadRoutes);


app.get("/health", (req, res) => {
    res.json({ status: "ok" });
});


const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en puerto ${PORT}`);
});