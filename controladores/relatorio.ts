
import { Request, Response } from "express";
import Pedido from "../modelos/pedido";

export async function mostrarRelatorios(
    requisicao: Request,
    resposta: Response
) {
    try {
        const usuarioId = requisicao.session.usuarioId;

        if (!usuarioId) {
            throw new Error("Sessão inválida. Faça login novamente.");
        }

        const periodoSolicitado = Number(requisicao.query.periodo);

        const dias = [1, 7, 30, 90].includes(periodoSolicitado)
            ? periodoSolicitado
            : 7;

        const dataInicio = new Date();
        dataInicio.setHours(0, 0, 0, 0);
        dataInicio.setDate(dataInicio.getDate() - (dias - 1));

        const pedidos = await Pedido.find({
            usuarioId,
            criadoEm: { $gte: dataInicio }
        })
            .sort({ criadoEm: -1 })
            .lean();

        const pedidosFinalizados = pedidos.filter(
            pedido => pedido.status === "finalizado"
        );

        const pedidosAbertos = pedidos.filter(
            pedido => pedido.status === "aberto"
        );

        const pedidosCancelados = pedidos.filter(
            pedido => pedido.status === "cancelado"
        );

        const faturamento = pedidosFinalizados.reduce(
            (total, pedido) => total + pedido.valorTotal,
            0
        );

        const produtosVendidos: Record<
            string,
            { nome: string; quantidade: number; faturamento: number }
        > = {};

        pedidosFinalizados.forEach(pedido => {
            pedido.itens.forEach(item => {
                const nome = item.nomeProduto;

                if (!produtosVendidos[nome]) {
                    produtosVendidos[nome] = {
                        nome,
                        quantidade: 0,
                        faturamento: 0
                    };
                }

                produtosVendidos[nome].quantidade += item.quantidade;
                produtosVendidos[nome].faturamento += item.subtotal;
            });
        });

        const produtosMaisVendidos = Object.values(produtosVendidos)
            .sort((a, b) => b.quantidade - a.quantidade)
            .slice(0, 5);

        const historico = Array.from({ length: dias }, (_, indice) => {
            const data = new Date(dataInicio);
            data.setDate(data.getDate() + indice);

            const pedidosDoDia = pedidosFinalizados.filter(pedido => {
                const dataPedido = new Date(
                    pedido.finalizadoEm || pedido.criadoEm
                );

                return dataPedido.toDateString() === data.toDateString();
            });

            return {
                data: data.toLocaleDateString("pt-BR", {
                    day: "2-digit",
                    month: "2-digit"
                }),
                faturamento: pedidosDoDia.reduce(
                    (total, pedido) => total + pedido.valorTotal,
                    0
                )
            };
        });

        resposta.render("relatorios", {
            usuario: requisicao.session.usuarioNome,
            periodo: dias,
            totalPedidos: pedidos.length,
            totalFinalizados: pedidosFinalizados.length,
            totalAbertos: pedidosAbertos.length,
            totalCancelados: pedidosCancelados.length,
            faturamento: faturamento.toLocaleString("pt-BR", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }),
            produtosMaisVendidos,
            historico
        });

    } catch (erro) {
        console.error("Erro ao carregar relatórios:", erro);
        resposta.status(500).send("Não foi possível carregar os relatórios.");
    }
}
