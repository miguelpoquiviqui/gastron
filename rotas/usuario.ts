
import { Router } from "express";

import {
    mostrarCadastro,
    cadastrar,
    mostrarLogin,
    entrar,
    sair
} from "../controladores/usuario";

const rotasUsuario = Router();

rotasUsuario.get("/cadastro", mostrarCadastro);
rotasUsuario.post("/cadastro", cadastrar);

rotasUsuario.get("/login", mostrarLogin);
rotasUsuario.post("/login", entrar);

rotasUsuario.post("/sair", sair);

export default rotasUsuario;
