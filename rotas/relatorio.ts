
import { Router } from "express";

import { mostrarRelatorios } from "../controladores/relatorio";
import { verificarAutenticacao } from "../middlewares/autenticacao";

const rotasRelatorio = Router();

rotasRelatorio.get("/relatorios", verificarAutenticacao, mostrarRelatorios);

export default rotasRelatorio;
