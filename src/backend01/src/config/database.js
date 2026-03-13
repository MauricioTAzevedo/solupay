import { connect } from "mongoose";
import dotenv from "dotenv";

dotenv.config();

async function connectDB() {
  try {
    await connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    console.log("✅ Conectado ao MongoDB Atlas");
  } catch (error) {
    console.error("❌ Erro ao se conectar no MongoDB Atlas:", error.message);
    process.exit(1);
  }
}

export default connectDB;
