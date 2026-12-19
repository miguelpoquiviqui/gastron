
import "dotenv/config";

import express from "express";
import { engine } from "express-handlebars";
import caminho from "path";
import sessao from "express-session";
import MongoStore from "connect-mongo";
import rotasUsuario from "./rotas/usuario";
import rotasPainel from "./rotas/painel";
import rotasMesa from "./rotas/mesa";
import rotasProduto from "./rotas/produto";
import rotasPedido from "./rotas/pedido";
import rotasRelatorio from "./rotas/relatorio";
const aplicativo = express();
const enderecoBanco = process.env.MONGODB_URI;
const segredoSessao = process.env.SESSAO_SEGREDO;

// Configuração do Handlebars
aplicativo.engine(
    "handlebars",
    engine({
        extname: ".handlebars",
        defaultLayout: "principal",
        layoutsDir: caminho.join(process.cwd(), "visualizacoes/layouts"),
        partialsDir: caminho.join(process.cwd(), "visualizacoes/parciais"),
        helpers: {
            eq: (valor1: unknown, valor2: unknown) => valor1 === valor2
        }
    })
);

aplicativo.set("view engine", "handlebars");
aplicativo.set("views", caminho.join(process.cwd(), "visualizacoes/paginas"));

// Middlewares
aplicativo.use(express.json());
aplicativo.use(express.urlencoded({ extended: true }));

// Configuração das sessões
if (!enderecoBanco || !segredoSessao) {
    throw new Error("Configure MONGODB_URI e SESSAO_SEGREDO no arquivo .env.");
}

aplicativo.use(
    sessao({
        secret: segredoSessao,
        resave: false,
        saveUninitialized: false,
        store: MongoStore.create({
            mongoUrl: enderecoBanco,
            collectionName: "sessoes"
        }),
        cookie: {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
            maxAge: 1000 * 60 * 60 * 24
        }
    })
);


aplicativo.use((requisicao, resposta, proximo) => {
    resposta.locals.sucesso = requisicao.session.sucesso;
    resposta.locals.erro = requisicao.session.erro;

    delete requisicao.session.sucesso;
    delete requisicao.session.erro;

    proximo();
});


// Arquivos públicos (CSS, JavaScript e imagens)
aplicativo.use(
    express.static(caminho.join(process.cwd(), "publico"), {
        index: false
    })
);

// Rotas de usuários
aplicativo.use(rotasUsuario);
aplicativo.use(rotasPainel);
aplicativo.use(rotasMesa);
aplicativo.use(rotasProduto);
aplicativo.use(rotasPedido);
aplicativo.use(rotasRelatorio);

// Página inicial
aplicativo.get("/", (requisicao, resposta) => {
    resposta.render("home");
});

export default aplicativo;
