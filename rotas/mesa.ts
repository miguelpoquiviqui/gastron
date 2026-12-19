
import { Router } from "express";

import {
    mostrarMesas,
    criarMesa,
    mostrarEdicaoMesa,
    editarMesa,
    mudarStatusMesa,
    removerMesa
} from "../controladores/mesa";

import { verificarAutenticacao } from "../middlewares/autenticacao";

const rotasMesa = Router();

// Listar mesas
rotasMesa.get("/mesas", verificarAutenticacao, mostrarMesas);

// Cadastrar mesa
rotasMesa.post("/mesas", verificarAutenticacao, criarMesa);

// Exibir edição
rotasMesa.get("/mesas/editar/:id", verificarAutenticacao, mostrarEdicaoMesa);

// Salvar edição
rotasMesa.post("/mesas/editar/:id", verificarAutenticacao, editarMesa);

// Alterar status
rotasMesa.post("/mesas/status/:id", verificarAutenticacao, mudarStatusMesa);

// Excluir mesa
rotasMesa.post("/mesas/excluir/:id", verificarAutenticacao, removerMesa);

export default rotasMesa;
