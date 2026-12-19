
import "express-session";

declare module "express-session" {
    interface SessionData {
        usuarioId: string;
        usuarioNome: string;
        sucesso?: string;
        erro?: string;
    }
}
