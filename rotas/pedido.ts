
import { Router } from "express";

import {
    mostrarPedidos,
    mostrarNovoPedido,
    criarPedido,
    mostrarDetalhesPedido,
    concluirPedido,
    interromperPedido
} from "../controladores/pedido";

import { verificarAutenticacao } from "../middlewares/autenticacao";

const rotasPedido = Router();

rotasPedido.get("/pedidos", verificarAutenticacao, mostrarPedidos);
rotasPedido.get("/pedidos/novo", verificarAutenticacao, mostrarNovoPedido);
rotasPedido.post("/pedidos", verificarAutenticacao, criarPedido);
rotasPedido.get("/pedidos/detalhes/:id", verificarAutenticacao, mostrarDetalhesPedido);
rotasPedido.post("/pedidos/finalizar/:id", verificarAutenticacao, concluirPedido);
rotasPedido.post("/pedidos/cancelar/:id", verificarAutenticacao, interromperPedido);

export default rotasPedido;
