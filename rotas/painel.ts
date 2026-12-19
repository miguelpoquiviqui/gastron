
import { Router } from "express";

import {
    mostrarPainel,
    obterDadosGrafico
} from "../controladores/painel";

import { verificarAutenticacao } from "../middlewares/autenticacao";

const rotasPainel = Router();

rotasPainel.get(
    "/painel",
    verificarAutenticacao,
    mostrarPainel
);

rotasPainel.get(
    "/painel/dados-grafico",
    verificarAutenticacao,
    obterDadosGrafico
);

export default rotasPainel;
