import mongoose from "mongoose";

const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI não definido no .env");
    }

    mongoose.set("strictQuery", true);
    mongoose.set("debug", true); // <- loga as queries no console (dev)

    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log("✅ MongoDB conectado");
    console.log("🔎 readyState:", mongoose.connection.readyState); // 1 = connected
  } catch (e) {
    console.error("❌ Erro ao conectar no Mongo:", e);
    process.exit(1);
  }
};

export default connectDB;