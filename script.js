    // ===== RECEITAS =====

    function obterReceitas() {
    return JSON.parse(localStorage.getItem("receitas")) || [];
    }

    function salvarReceitas(lista) {
    localStorage.setItem("receitas", JSON.stringify(lista));
    }

    function atualizarListaReceitas() {

    const lista = obterReceitas();
    const container = document.getElementById("listaReceitas");

    container.innerHTML = "";

    lista.forEach((rec, index) => {

        const div = document.createElement("div");

        div.innerHTML = `
        ${rec.nomeReceita}
        <div>
            <button class="btn-small btn-open" onclick="abrirReceita(${index})">Abrir</button>
            <button class="btn-small btn-delete" onclick="excluirReceita(${index})">Excluir</button>
        </div>
        `;

        container.appendChild(div);
    });
    }

    function excluirReceita(index) {
    const lista = obterReceitas();
    lista.splice(index, 1);
    salvarReceitas(lista);
    atualizarListaReceitas();
    }

    function abrirReceita(index) {

    const lista = obterReceitas();
    const receita = lista[index];

    document.getElementById("nomeReceita").value = receita.nomeReceita;
    document.getElementById("qtdProduzida").value = receita.qtdProduzida;
    document.getElementById("lucro").value = receita.lucro;

    document.getElementById("ingredientes").innerHTML = "";

    receita.ingredientes.forEach(ing => adicionarIngrediente(ing));

    document.getElementById("resultado").innerHTML = receita.resultado;
    }

    function adicionarIngrediente(dados = null) {

    const container = document.getElementById("ingredientes");

    const div = document.createElement("div");
    div.classList.add("ingrediente");

    div.innerHTML = `
        <input placeholder="Ingrediente" value="${dados?.nome || ""}">
        <select>
        <option>g</option>
        <option>ml</option>
        <option>un</option>
        <option>kg</option>
        <option>l</option>
        </select>
        <input type="number" placeholder="Qtd usada" value="${dados?.qtdUsada || ""}">
        <input type="number" placeholder="Qtd embalagem" value="${dados?.qtdEmb || ""}">
        <input type="number" placeholder="Preço" value="${dados?.preco || ""}">
        <button class="remover" onclick="this.parentElement.remove()">X</button>
    `;

    container.appendChild(div);
    }

    function calcularPreco() {

    const ingredientes = document.querySelectorAll(".ingrediente");

    let custoTotal = 0;
    let listaIngredientes = [];

    ingredientes.forEach(div => {

        const inputs = div.querySelectorAll("input");

        const nome = inputs[0].value;
        const qtdUsada = Number(inputs[1].value);
        const qtdEmb = Number(inputs[2].value);
        const precoEmb = Number(inputs[3].value);

        if (qtdEmb > 0) {
        custoTotal += (qtdUsada / qtdEmb) * precoEmb;
        }

        listaIngredientes.push({
        nome,
        qtdUsada,
        qtdEmb,
        preco: precoEmb
        });
    });

    const qtdProduzida = Number(document.getElementById("qtdProduzida").value);
    const lucro = Number(document.getElementById("lucro").value);

    const custoUnitario = custoTotal / qtdProduzida;
    const precoFinal = custoUnitario * (1 + lucro / 100);

    const resultadoHTML = `
        Custo total: R$ ${custoTotal.toFixed(2)} <br>
        Preço por unidade: R$ ${precoFinal.toFixed(2)}
    `;

    document.getElementById("resultado").innerHTML = resultadoHTML;

    const dados = {
        nomeReceita: document.getElementById("nomeReceita").value,
        qtdProduzida,
        lucro,
        ingredientes: listaIngredientes,
        resultado: resultadoHTML
    };

    const lista = obterReceitas();
    lista.push(dados);

    salvarReceitas(lista);
    atualizarListaReceitas();
    }


    // ===== FINANCEIRO =====

    function obterMovimentos() {
    return JSON.parse(localStorage.getItem("movimentos")) || [];
    }

    function salvarMovimentos(lista) {
    localStorage.setItem("movimentos", JSON.stringify(lista));
    }

    function adicionarMovimento() {

    const descricao = document.getElementById("descMov").value;
    const valor = Number(document.getElementById("valorMov").value);
    const tipo = document.getElementById("tipoMov").value;

    if (!descricao || !valor) return;

    const lista = obterMovimentos();

    lista.push({
        descricao,
        valor,
        tipo,
        data: new Date().toISOString()
    });

    salvarMovimentos(lista);

    atualizarFinanceiro();

    document.getElementById("descMov").value = "";
    document.getElementById("valorMov").value = "";
    }

    function atualizarFinanceiro() {

    const lista = obterMovimentos();

    let entradas = 0;
    let saidas = 0;

    lista.forEach(mov => {
        if (mov.tipo === "entrada") entradas += mov.valor;
        else saidas += mov.valor;
    });

    document.getElementById("totalEntradas").innerText = entradas.toFixed(2);
    document.getElementById("totalSaidas").innerText = saidas.toFixed(2);
    document.getElementById("lucroTotal").innerText = (entradas - saidas).toFixed(2);

    atualizarRelatorioMensal(lista);
    }


// ===== RELATÓRIO MENSAL =====

function atualizarRelatorioMensal(lista) {

    const hoje = new Date();
    const mesAtual = hoje.getMonth();
    const anoAtual = hoje.getFullYear();

    let entradasMes = 0;
    let saidasMes = 0;

    lista.forEach(mov => {

    const dataMov = new Date(mov.data);

    if (
        dataMov.getMonth() === mesAtual &&
        dataMov.getFullYear() === anoAtual
    ) {
        if (mov.tipo === "entrada") entradasMes += mov.valor;
        else saidasMes += mov.valor;
    }
});

    document.getElementById("entradasMes").innerText = entradasMes.toFixed(2);
    document.getElementById("saidasMes").innerText = saidasMes.toFixed(2);
    document.getElementById("lucroMes").innerText = (entradasMes - saidasMes).toFixed(2);
}


// ===== INICIALIZAÇÃO =====

window.onload = function () {
    atualizarListaReceitas();
    atualizarFinanceiro();
};


// ===== PWA =====

if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("service-worker.js");
}