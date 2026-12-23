
document.getElementById("salvar-planejamento")
    .addEventListener("click", function () {

        const campos = document.querySelectorAll(
            ".planning-panel textarea"
        );

        const planejamento = {
            turma: document.getElementById("turma").value,
            carga: document.getElementById("carga").value,
            alunos: document.getElementById("alunos").value,
            professores: document.getElementById("professores").value,

            inicio: document.getElementById("inicio").value,
            fim: document.getElementById("fim").value,

            gerenciamento: document.getElementById("gerenciar").value,

            equipe: campos[0].value,
            rotina: campos[1].value,
            alimentacao: campos[2].value,
            especificidades: campos[3].value,
            justificativa: campos[4].value,
            proposta: document.getElementById("proposta").value,
            diario: campos[6].value,

            tipoProposta: document.querySelector(
                'input[name="tipo-proposta"]:checked'
            ).value,

            tipoRegistro: document.getElementById("tipo-registro").value,
            quantidadeRegistros: document.getElementById(
                "quantidade-registros"
            ).value
        };

        localStorage.setItem(
            "planejamento_2A",
            JSON.stringify(planejamento)
        );

        alert("Planejamento salvo com sucesso!");

    });
