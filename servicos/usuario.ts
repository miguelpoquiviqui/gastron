
import bcrypt from "bcryptjs";
import Usuario from "../modelos/usuario";

interface DadosCadastro {
    nome: string;
    email: string;
    senha: string;
}

export async function cadastrarUsuario(dados: DadosCadastro) {
    const nome = dados.nome.trim();
    const email = dados.email.trim().toLowerCase();

    if (!nome || !email || !dados.senha) {
        throw new Error("Preencha todos os campos.");
    }

    if (dados.senha.length < 6) {
        throw new Error("A senha precisa ter pelo menos 6 caracteres.");
    }

    const usuarioExistente = await Usuario.findOne({ email });

    if (usuarioExistente) {
        throw new Error("Este e-mail já está cadastrado.");
    }

    const senhaProtegida = await bcrypt.hash(dados.senha, 10);

    const novoUsuario = await Usuario.create({
        nome,
        email,
        senha: senhaProtegida
    });

    const { senha, ...dadosUsuario } = novoUsuario.toObject();

    return dadosUsuario;
}

export async function autenticarUsuario(email: string, senha: string) {
    const emailNormalizado = email.trim().toLowerCase();

    const usuario = await Usuario.findOne({
        email: emailNormalizado
    }).select("+senha");

    if (!usuario) {
        throw new Error("Usuário ou senha incorretos.");
    }

    const senhaCorreta = await bcrypt.compare(senha, usuario.senha);

    if (!senhaCorreta) {
        throw new Error("Usuário ou senha incorretos.");
    }

    const { senha: senhaArmazenada, ...dadosUsuario } = usuario.toObject();

    return dadosUsuario;
}
