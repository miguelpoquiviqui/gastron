
import { Router } from "express";

import {
    mostrarProdutos,
    criarProduto,
    mostrarEdicaoProduto,
    editarProduto,
    mudarDisponibilidadeProduto,
    removerProduto
} from "../controladores/produto";

import { verificarAutenticacao } from "../middlewares/autenticacao";

const rotasProduto = Router();

rotasProduto.get("/produtos", verificarAutenticacao, mostrarProdutos);
rotasProduto.post("/produtos", verificarAutenticacao, criarProduto);

rotasProduto.get("/produtos/editar/:id", verificarAutenticacao, mostrarEdicaoProduto);
rotasProduto.post("/produtos/editar/:id", verificarAutenticacao, editarProduto);

rotasProduto.post("/produtos/disponibilidade/:id", verificarAutenticacao, mudarDisponibilidadeProduto);
rotasProduto.post("/produtos/excluir/:id", verificarAutenticacao, removerProduto);

export default rotasProduto;
