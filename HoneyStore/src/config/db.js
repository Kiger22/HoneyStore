const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.DB_URL);
    console.log("Conectado con éxito a la BBDD");
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const safeMessage = message.replace(/mongodb(?:\+srv)?:\/\/\S+/gi, "[URI de MongoDB oculta]");
    console.error("No hay conexión con la BBDD:", safeMessage);
  }
}
module.exports = { connectDB }