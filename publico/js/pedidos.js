
const listaProdutos = document.getElementById("listaProdutosPedido");
const botaoAdicionar = document.getElementById("adicionarProduto");
const modeloProduto = document.getElementById("modeloProdutoPedido");

if (listaProdutos && botaoAdicionar && modeloProduto) {

    function atualizarProdutos() {
        const produtos = listaProdutos.querySelectorAll(".item-produto-pedido");

        produtos.forEach((item, indice) => {
            const select = item.querySelector("select");
            const quantidade = item.querySelector('input[type="number"]');
            const botaoRemover = item.querySelector(".botao-remover-produto");

            select.name = `itens[${indice}][produtoId]`;
            quantidade.name = `itens[${indice}][quantidade]`;

            botaoRemover.disabled = produtos.length === 1;
        });
    }

    botaoAdicionar.addEventListener("click", () => {
        const novoProduto = modeloProduto.content.cloneNode(true);

        listaProdutos.appendChild(novoProduto);

        atualizarProdutos();
    });

    listaProdutos.addEventListener("click", (evento) => {
        const botao = evento.target.closest(".botao-remover-produto");

        if (!botao || botao.disabled) {
            return;
        }

        botao.closest(".item-produto-pedido").remove();

        atualizarProdutos();
    });

    atualizarProdutos();
}
