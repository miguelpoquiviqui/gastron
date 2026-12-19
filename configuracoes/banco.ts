
import mongoose from "mongoose";

export async function conectarBanco(): Promise<void> {
    try {
        const endereco = process.env.MONGODB_URI;

        if (!endereco) {
            throw new Error("A variável MONGODB_URI não foi configurada no arquivo .env.");
        }

        await mongoose.connect(endereco);

        console.log("MongoDB conectado com sucesso!");
    } catch (erro) {
        console.error("Erro ao conectar ao MongoDB:", erro);
        throw erro;
    }
}
