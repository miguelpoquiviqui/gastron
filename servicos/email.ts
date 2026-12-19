
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

const remetente = process.env.EMAIL_ORIGEM || "Gastron <onboarding@resend.dev>";

function escaparHtml(texto: string): string {
    return texto.replace(/[&<>"']/g, caractere => {
        const entidades: Record<string, string> = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entidades[caractere];
    });
}

async function enviarEmail(destinatario: string, assunto: string, conteudo: string) {
    try {
        const { error } = await resend.emails.send({
            from: remetente,
            to: destinatario,
            subject: assunto,
            html: conteudo
        });

        if (error) {
            console.error("Erro ao enviar e-mail:", error);
        }
    } catch (erro) {
        console.error("Falha no envio do e-mail:", erro);
    }
}

export async function enviarEmailCadastro(email: string, nome: string) {
    const nomeSeguro = escaparHtml(nome);

    const conteudo = `
        <div style="font-family: Arial, sans-serif; background: #f7f7f8; padding: 40px 15px;">
            <div style="max-width: 560px; margin: auto; background: #ffffff; border-radius: 12px; overflow: hidden;">

                <div style="background: #35151d; padding: 30px; text-align: center;">
                    <h1 style="color: #ffffff; margin: 0; font-size: 30px;">
                        gastron<span style="color: #d9a5ad;">.</span>
                    </h1>
                    <p style="color: #d9a5ad; margin: 8px 0 0; font-size: 13px;">
                        Gestão inteligente. Operação simplificada.
                    </p>
                </div>

                <div style="padding: 35px;">
                    <h2 style="color: #25252b; margin-top: 0;">
                        Seja muito bem-vindo ao meu projeto!
                    </h2>

                    <p style="color: #666; line-height: 1.7;">
                        Olá, <strong>${nomeSeguro}</strong>!
                    </p>

                    <p style="color: #666; line-height: 1.7;">
                        É um prazer ter você por aqui! Sua conta foi criada
                        com sucesso e agora você faz parte do Gastron,
                        um projeto desenvolvido para tornar a gestão
                        de restaurantes mais simples, organizada e eficiente.
                    </p>

                    <p style="color: #666; line-height: 1.7;">
                        O Gastron nasceu com o objetivo de reunir ferramentas
                        essenciais para o gerenciamento de um restaurante,
                        como controle de mesas, produtos, pedidos e relatórios,
                        tudo em um só lugar.
                    </p>

                    <p style="color: #666; line-height: 1.7;">
                        Este projeto representa meu trabalho e minha dedicação
                        ao desenvolvimento de soluções tecnológicas.
                        Espero que você goste da experiência!
                    </p>

                    <div style="text-align: center; margin: 30px 0;">
                        <a href="http://localhost:3000/login"
                           style="display: inline-block; background: #8B2635; color: #fff; padding: 14px 25px; border-radius: 7px; text-decoration: none; font-weight: bold;">
                            Conhecer o Gastron
                        </a>
                    </div>

                    <p style="color: #666; line-height: 1.7;">
                        Obrigado por conhecer e fazer parte deste projeto!
                    </p>

                    <p style="color: #25252b; line-height: 1.7;">
                        Atenciosamente,<br>
                        <strong>Miguel Poquiviqui — Criador do Gastron</strong>
                    </p>
                </div>

                <div style="background: #f7f7f8; padding: 18px; text-align: center; color: #999; font-size: 11px;">
                    Gastron — Gestão inteligente. Operação simplificada.
                    <br><br>
                    Um projeto desenvolvido com dedicação.
                </div>
            </div>
        </div>
    `;

    await enviarEmail(email, "Seja bem-vindo ao meu projeto — Gastron", conteudo);
}

export async function enviarEmailLogin(email: string, nome: string) {
    const nomeSeguro = escaparHtml(nome);

    const conteudo = `
        <div style="font-family: Arial, sans-serif; background: #f7f7f8; padding: 40px 15px;">
            <div style="max-width: 560px; margin: auto; background: #ffffff; border-radius: 12px; overflow: hidden;">

                <div style="background: #35151d; padding: 30px; text-align: center;">
                    <h1 style="color: #ffffff; margin: 0; font-size: 30px;">
                        gastron<span style="color: #d9a5ad;">.</span>
                    </h1>
                    <p style="color: #d9a5ad; margin: 8px 0 0; font-size: 13px;">
                        Gestão inteligente. Operação simplificada.
                    </p>
                </div>

                <div style="padding: 35px;">
                    <h2 style="color: #25252b; margin-top: 0;">
                        Que bom ter você de volta!
                    </h2>

                    <p style="color: #666; line-height: 1.7;">
                        Olá, <strong>${nomeSeguro}</strong>!
                    </p>

                    <p style="color: #666; line-height: 1.7;">
                        Seu acesso ao Gastron foi realizado com sucesso.
                        É muito bom saber que você está explorando meu projeto!
                    </p>

                    <p style="color: #666; line-height: 1.7;">
                        Espero que a plataforma esteja proporcionando
                        uma experiência simples e organizada para acompanhar
                        a gestão do seu restaurante.
                    </p>

                    <p style="color: #666; line-height: 1.7;">
                        Continue explorando as funcionalidades e aproveite
                        tudo o que o Gastron oferece.
                    </p>

                    <p style="color: #999; font-size: 12px; line-height: 1.6;">
                        Se você não reconhece esse acesso, recomendamos
                        que altere sua senha para manter sua conta protegida.
                    </p>

                    <p style="color: #25252b; line-height: 1.7; margin-top: 25px;">
                        Obrigado pela visita!<br>
                        <strong>Miguel Poquiviqui — Criador do Gastron</strong>
                    </p>
                </div>

                <div style="background: #f7f7f8; padding: 18px; text-align: center; color: #999; font-size: 11px;">
                    Gastron — Gestão inteligente. Operação simplificada.
                    <br><br>
                    Um projeto desenvolvido com dedicação.
                </div>
            </div>
        </div>
    `;

    await enviarEmail(email, "Que bom ter você de volta! — Gastron", conteudo);
}