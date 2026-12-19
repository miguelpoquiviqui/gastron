
import "dotenv/config";
import aplicativo from "./aplicativo";
import { conectarBanco } from "./configuracoes/banco";

const PORTA = process.env.PORTA || 3000;
async function iniciarServidor(): Promise<void> {
    try {
        await conectarBanco();

        aplicativo.listen(PORTA, () => {
            console.log("Gastron iniciado com sucesso!");
            console.log(`Acesse: http://localhost:${PORTA}`);
        });
    } catch (erro) {
        console.error("Não foi possível iniciar o Gastron.");
        process.exit(1);
    }
}

iniciarServidor();
