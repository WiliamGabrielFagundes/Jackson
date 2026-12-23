
/* ==========================================
   ELEMENTOS DA PÁGINA
========================================== */

const dia = document.getElementById("dia");
const mes = document.getElementById("mes");
const ano = document.getElementById("ano");
const pessoa = document.getElementById("pessoa");

const meses = [
    "Janeiro", "Fevereiro", "Março", "Abril",
    "Maio", "Junho", "Julho", "Agosto",
    "Setembro", "Outubro", "Novembro", "Dezembro"
];


/* ==========================================
   FUNÇÕES AUXILIARES
========================================== */

// Evitar problemas com textos inseridos pelo usuário

function escaparHTML(valor) {

    return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[caractere]);

}


// Ler informações do armazenamento

function lerDados(chave, padrao = []) {

    try {

        return JSON.parse(
            localStorage.getItem(chave)
        ) ?? padrao;

    } catch (erro) {

        console.error("Erro ao carregar:", chave);

        return padrao;

    }

}


/* ==========================================
   PREENCHER DATA
========================================== */

function preencherData() {

    const hoje = new Date();

    // Dias

    for (let i = 1; i <= 31; i++) {

        dia.add(new Option(
            i,
            String(i).padStart(2, "0")
        ));

    }

    // Meses

    meses.forEach((nome, index) => {

        mes.add(new Option(
            nome,
            String(index + 1).padStart(2, "0")
        ));

    });

    // Anos

    for (
        let i = hoje.getFullYear() - 2;
        i <= hoje.getFullYear() + 5;
        i++
    ) {

        ano.add(new Option(i, i));

    }

    // Selecionar data atual

    dia.value = String(
        hoje.getDate()
    ).padStart(2, "0");

    mes.value = String(
        hoje.getMonth() + 1
    ).padStart(2, "0");

    ano.value = hoje.getFullYear();

}


/* ==========================================
   DATA SELECIONADA
========================================== */

function obterData() {

    return `${ano.value}-${mes.value}-${dia.value}`;

}


function dataValida() {

    const data = new Date(
        Number(ano.value),
        Number(mes.value) - 1,
        Number(dia.value)
    );

    return (
        data.getFullYear() === Number(ano.value) &&
        data.getMonth() === Number(mes.value) - 1 &&
        data.getDate() === Number(dia.value)
    );

}


function formatarData(data) {

    if (!data) return "";

    const partes = data.split("-");

    return `${partes[2]}/${partes[1]}/${partes[0]}`;

}


/* ==========================================
   CARREGAR ALUNOS
========================================== */

function carregarAlunos() {

    const alunos = lerDados("alunos_2A");

    pessoa.innerHTML = `
        <option value="todos">Todos os alunos</option>
    `;

    alunos.forEach(aluno => {

        pessoa.add(new Option(aluno, aluno));

    });

}


/* ==========================================
   ADICIONAR ALUNO
========================================== */

document.getElementById("adicionar-aluno")
.addEventListener("click", function () {

    const campo = document.getElementById("novo-aluno");

    const nome = campo.value.trim();

    if (!nome) {

        alert("Digite o nome do aluno.");

        campo.focus();

        return;

    }

    const alunos = lerDados("alunos_2A");

    // Verificar duplicidade

    if (alunos.some(aluno =>
        aluno.toLowerCase() === nome.toLowerCase()
    )) {

        alert("Esse aluno já está cadastrado.");

        return;

    }

    alunos.push(nome);

    localStorage.setItem(
        "alunos_2A",
        JSON.stringify(alunos)
    );

    carregarAlunos();

    pessoa.value = nome;

    campo.value = "";

    atualizarPagina();

    alert("Aluno adicionado com sucesso!");

});


/* ==========================================
   CONSULTAR PLANEJAMENTO
========================================== */

function consultarPlanejamento() {

    const area = document.getElementById(
        "planejamento-consulta"
    );

    const planejamento = lerDados(
        "planejamento_2A",
        null
    );

    const data = obterData();

    // Verificar planejamento

    if (!planejamento) {

        area.innerHTML = `
            <p>
                ⚠️ Nenhum planejamento foi salvo ainda.
            </p>

            <p>
                Acesse a página Planejamento e salve as informações.
            </p>
        `;

        return;

    }

    // Verificar período

    if (!planejamento.inicio || !planejamento.fim) {

        area.innerHTML = `
            <p>
                ⚠️ O planejamento ainda não possui um período definido.
            </p>
        `;

        return;

    }

    // Verificar se a data está dentro do planejamento

    if (
        data < planejamento.inicio ||
        data > planejamento.fim
    ) {

        area.innerHTML = `
            <p>
                ⚠️ Não existe planejamento para esta data.
            </p>

            <p>
                Período cadastrado:
                ${formatarData(planejamento.inicio)}
                até
                ${formatarData(planejamento.fim)}
            </p>
        `;

        return;

    }

    // Mostrar planejamento

    area.innerHTML = `

        <h3>
            🏫 ${escaparHTML(
                planejamento.turma || "Turma não informada"
            )}
        </h3>

        <p>
            <strong>Carga horária:</strong>
            ${escaparHTML(planejamento.carga || "-")}
        </p>

        <p>
            <strong>Equipe:</strong>
            ${escaparHTML(planejamento.equipe || "-")}
        </p>

        <p>
            <strong>Rotina:</strong>
            ${escaparHTML(planejamento.rotina || "-")}
        </p>

        <p>
            <strong>Alimentação:</strong>
            ${escaparHTML(planejamento.alimentacao || "-")}
        </p>

        <p>
            <strong>Especificidades:</strong>
            ${escaparHTML(planejamento.especificidades || "-")}
        </p>

        <p>
            <strong>Justificativa:</strong>
            ${escaparHTML(planejamento.justificativa || "-")}
        </p>

        <p>
            <strong>Proposta:</strong>
            ${escaparHTML(planejamento.proposta || "-")}
        </p>

        <p>
            <strong>Diário:</strong>
            ${escaparHTML(planejamento.diario || "-")}
        </p>

    `;

}


/* ==========================================
   ATUALIZAR DATA E PESSOA
========================================== */

function atualizarPagina() {

    // Verificar data

    if (!dataValida()) {

        document.getElementById(
            "data-registro"
        ).value = "Data inválida";

        document.getElementById(
            "planejamento-consulta"
        ).innerHTML = `
            <p>⚠️ Selecione uma data válida.</p>
        `;

        listarRegistros();

        return;

    }

    // Atualizar data

    document.getElementById(
        "data-registro"
    ).value = formatarData(obterData());

    // Atualizar pessoa

    document.getElementById(
        "pessoa-selecionada"
    ).value = pessoa.value === "todos"
        ? "Todos os alunos"
        : pessoa.value;

    consultarPlanejamento();

    listarRegistros();

}


// Eventos de alteração

dia.addEventListener("change", atualizarPagina);

mes.addEventListener("change", atualizarPagina);

ano.addEventListener("change", atualizarPagina);

pessoa.addEventListener("change", atualizarPagina);


/* ==========================================
   SALVAR REGISTRO
========================================== */

document.getElementById("salvar-registro")
.addEventListener("click", function () {

    const observacao = document.getElementById(
        "observacao"
    ).value.trim();

    // Verificar data

    if (!dataValida()) {

        alert("Selecione uma data válida.");

        return;

    }

    // Verificar observação

    if (!observacao) {

        alert("Escreva uma observação antes de salvar.");

        return;

    }

    // Carregar registros existentes

    const registros = lerDados("registros_2A");

    // Criar registro

    const novoRegistro = {

        id: Date.now(),

        data: obterData(),

        pessoa: pessoa.value,

        observacao: observacao

    };

    registros.push(novoRegistro);

    // Salvar

    localStorage.setItem(
        "registros_2A",
        JSON.stringify(registros)
    );

    // Limpar campo

    document.getElementById(
        "observacao"
    ).value = "";

    alert("Registro salvo com sucesso!");

    listarRegistros();

});


/* ==========================================
   LISTAR REGISTROS
========================================== */

function listarRegistros() {

    const area = document.getElementById(
        "lista-registros"
    );

    const registros = lerDados("registros_2A");

    // Filtrar pela data e pessoa

    const filtrados = registros.filter(registro => {

        return registro.data === obterData() &&

            (
                pessoa.value === "todos" ||

                registro.pessoa === pessoa.value ||

                registro.pessoa === "todos"
            );

    });

    area.innerHTML = "";

    // Nenhum registro

    if (filtrados.length === 0) {

        area.innerHTML = `
            <p>
                Nenhum registro encontrado para esta consulta.
            </p>
        `;

        return;

    }

    // Mostrar registros

    filtrados.forEach(registro => {

        const card = document.createElement("div");

        card.className = "registro-card";

        card.style.padding = "15px";

        card.style.marginBottom = "12px";

        card.style.border = "1px solid var(--border)";

        card.style.borderRadius = "8px";

        card.style.background = "var(--input-background)";


        // Nome da pessoa

        const titulo = document.createElement("h3");

        titulo.style.color = "var(--primary)";

        titulo.textContent =
            registro.pessoa === "todos"
                ? "Registro geral da turma"
                : registro.pessoa;


        // Observação

        const texto = document.createElement("p");

        texto.style.color = "var(--text)";

        texto.style.whiteSpace = "pre-wrap";

        texto.style.marginTop = "10px";

        texto.textContent = registro.observacao;


        // Data

        const dataTexto = document.createElement("small");

        dataTexto.style.color = "var(--text-secondary)";

        dataTexto.textContent = formatarData(registro.data);


        // Montar cartão

        card.appendChild(titulo);

        card.appendChild(dataTexto);

        card.appendChild(texto);

        area.appendChild(card);

    });

}


/* ==========================================
   LIMPAR CAMPO
========================================== */

document.getElementById("limpar-registro")
.addEventListener("click", function () {

    const confirmar = confirm(
        "Deseja limpar o campo de observações?"
    );

    if (confirmar) {

        document.getElementById(
            "observacao"
        ).value = "";

    }

});


/* ==========================================
   INICIALIZAÇÃO
========================================== */

preencherData();

carregarAlunos();

atualizarPagina();