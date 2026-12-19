
import { Request, Response, NextFunction } from "express";

export function verificarAutenticacao(
    requisicao: Request,
    resposta: Response,
    proximo: NextFunction
): void {
    if (!requisicao.session.usuarioId) {
        resposta.redirect("/login");
        return;
    }

    proximo();
}
