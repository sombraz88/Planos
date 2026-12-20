
document.addEventListener("DOMContentLoaded", () => {
  const app = document.getElementById("app");

  const categorias = {
    obras: {
      nome: "Obras e Serviços",
      icone: "hard-hat"
    },
    casa: {
      nome: "Casa",
      icone: "sofa",
      campos: [
        ["nome", "Nome do móvel"],
        ["valor", "Valor previsto", "number"],
        ["secao", "Ambiente ou seção"],
        ["loja", "Onde comprar"],
        ["dataCompra", "Data da aquisição", "date"],
        ["valorPago", "Valor efetivamente pago", "number"]
      ]
    },
    eletronicos: {
      nome: "Eletrônicos",
      icone: "monitor-smartphone",
      campos: [
        ["nome", "Nome do produto"],
        ["valor", "Valor previsto", "number"],
        ["secao", "Ambiente ou seção"],
        ["loja", "Onde comprar"],
        ["dataCompra", "Data da aquisição", "date"],
        ["valorPago", "Valor efetivamente pago", "number"]
      ]
    },
    cursos: {
      nome: "Cursos",
      icone: "graduation-cap",
      campos: [
        ["nome", "Nome do curso"],
        ["local", "Onde fazer"],
        ["valor", "Valor do curso", "number"],
        ["duracao", "Duração"],
        ["dataConclusao", "Data de conclusão", "date"],
        ["valorPago", "Valor efetivamente pago", "number"]
      ]
    },
    automoveis: {
      nome: "Automóveis",
      icone: "car-front",
      campos: [
        ["nome", "Nome"],
        ["modelo", "Modelo"],
        ["cor", "Cor"],
        ["ano", "Ano", "number"],
        ["valor", "Valor previsto", "number"],
        ["dataCompra", "Data da aquisição", "date"],
        ["valorPago", "Valor efetivamente pago", "number"]
      ]
    },
    pessoal: {
      nome: "Pessoal",
      icone: "user-round",
      campos: [
        ["nome", "Nome do item"],
        ["descricao", "Do que se trata"],
        ["valor", "Valor previsto", "number"],
        ["dataInclusao", "Data de inclusão", "date"],
        ["valorPago", "Valor efetivamente pago", "number"]
      ]
    }
  };

  let registros = JSON.parse(
    localStorage.getItem("planejamento_v2") || "[]"
  );

  let categoriaAtual = "obras";
  let registroEditando = null;

  const dinheiro = valor =>
    Number(valor || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });

  const numero = valor => Number(valor || 0);

  function icone(nome, tamanho = 22) {
    return `
      <i data-lucide="${nome}"
         width="${tamanho}"
         height="${tamanho}"
         aria-hidden="true"></i>
    `;
  }

  function atualizarIcones() {
    if (window.lucide) window.lucide.createIcons();
  }

  function salvar() {
    localStorage.setItem(
      "planejamento_v2",
      JSON.stringify(registros)
    );
  }

  function totalMateriaisPrevistos(r) {
    return (r.materiaisLista || []).reduce(
      (s, m) => s + numero(m.quantidadePrevista) *
        numero(m.precoPrevisto), 0
    );
  }

  function totalMateriaisPagos(r) {
    return (r.materiaisLista || []).reduce(
      (s, m) => s + numero(m.quantidadeComprada) *
        numero(m.precoPago), 0
    );
  }

  function previsto(r) {
    if (r.categoria === "obras") {
      return totalMateriaisPrevistos(r) +
        numero(r.valorMaoObraPrevisto) +
        numero(r.valorPrevistoLegado);
    }

    return numero(r.valorPrevisto);
  }

  function realizado(r) {
    if (r.categoria === "obras") {
      return totalMateriaisPagos(r) +
        numero(r.valorMaoObraPago) +
        numero(r.valorPagoLegado);
    }

    return numero(r.valorPago);
  }

  function totais() {
    return {
      planejado: registros
        .filter(r => r.status !== "Concluído")
        .reduce((s, r) => s + previsto(r), 0),

      realizado: registros
        .filter(r => r.status === "Concluído")
        .reduce((s, r) => s + realizado(r), 0)
    };
  }

  function atualizarResumo() {
    const t = totais();

    document.getElementById("totalProjetos").textContent =
      dinheiro(t.planejado);

    document.getElementById("concluidosProjetos").textContent =
      dinheiro(t.realizado);

    document.getElementById("andamentoProjetos").textContent =
      registros.filter(r => r.status === "Em andamento").length;

    document.getElementById("planejamentoProjetos").textContent =
      registros.filter(r => r.status === "Pendente").length;
  }

  function escapar(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, c => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[c]);
  }

  function iniciar() {
    atualizarResumo();

    app.innerHTML = `
      <h2>Minhas categorias</h2>
      <p>Escolha uma categoria para organizar seus planos.</p>

      <div class="category-grid">
        ${Object.entries(categorias).map(([id, c]) => `
          <button class="category-button" data-cat="${id}">
            <span class="category-icon">
              ${icone(c.icone, 26)}
            </span>
            ${c.nome}
          </button>
        `).join("")}
      </div>

      <div id="conteudoCategoria"></div>
    `;

    atualizarIcones();

    app.querySelectorAll("[data-cat]").forEach(botao => {
      botao.onclick = () => {
        categoriaAtual = botao.dataset.cat;
        mostrarCategoria();
      };
    });
  }

  function mostrarCategoria() {
    const c = categorias[categoriaAtual];
    const conteudo = document.getElementById("conteudoCategoria");

    const itens = registros
      .map((r, i) => ({ ...r, indice: i }))
      .filter(r => r.categoria === categoriaAtual);

    conteudo.innerHTML = `
      <div class="category-heading">
        <h2>${icone(c.icone, 25)} ${c.nome}</h2>
        <button id="adicionar">
          ${icone("plus", 18)} Adicionar
        </button>
      </div>

      <div class="project-list">
        ${itens.length ? itens.map(r => `
          <article class="project-card">
            <h3>${escapar(r.nome)}</h3>
            <p>${escapar(r.status)}</p>
            <p>Previsto: ${dinheiro(previsto(r))}</p>
            <p>Realizado: ${dinheiro(realizado(r))}</p>
            <button data-detail="${r.indice}">
              ${icone("eye", 17)} Ver detalhes
            </button>
          </article>
        `).join("") : "<p>Nenhum registro nesta categoria.</p>"}
      </div>
    `;

    atualizarIcones();

    document.getElementById("adicionar").onclick = () => formulario();

    conteudo.querySelectorAll("[data-detail]").forEach(botao => {
      botao.onclick = () => detalhes(Number(botao.dataset.detail));
    });
  }

  function formulario(indice = null) {
    registroEditando = indice;

    const c = categorias[categoriaAtual];
    const r = indice !== null ? registros[indice] : {};

    app.innerHTML = `
      <h2>
        ${icone(c.icone, 25)}
        ${indice !== null ? "Editar registro" : "Novo registro"} — ${c.nome}
      </h2>

      <form id="cadastro">
        ${categoriaAtual === "obras"
          ? formularioObra(r)
          : formularioPadrao(c, r)}
        
        <label>Status</label>
        <select name="status">
          ${["Pendente", "Em andamento", "Concluído"].map(s => `
            <option ${r.status === s ? "selected" : ""}>${s}</option>
          `).join("")}
        </select>

        <button type="submit">
          ${icone("save", 18)} Salvar registro
        </button>

        <button type="button" id="voltar">
          ${icone("arrow-left", 18)} Cancelar
        </button>
      </form>
    `;

    atualizarIcones();

    if (categoriaAtual === "obras") {
      document.getElementById("adicionarMaterial").onclick = () =>
        adicionarLinhaMaterial();
    }

    document.getElementById("cadastro").onsubmit = e => {
      e.preventDefault();

      const dados = Object.fromEntries(new FormData(e.target));
      const status = dados.status;

      let registro;

      if (categoriaAtual === "obras") {
        const materiaisLista = [...e.target.querySelectorAll(".material-row")]
          .map(linha => ({
            nome: linha.querySelector('[name="materialNome"]').value,
            unidade: linha.querySelector('[name="materialUnidade"]').value,
            quantidadePrevista: numero(
              linha.querySelector('[name="quantidadePrevista"]').value
            ),
            precoPrevisto: numero(
              linha.querySelector('[name="precoPrevisto"]').value
            ),
            quantidadeComprada: numero(
              linha.querySelector('[name="quantidadeComprada"]').value
            ),
            precoPago: numero(
              linha.querySelector('[name="precoPago"]').value
            )
          }))
          .filter(m => m.nome.trim() !== "");

        registro = {
          ...dados,
          materiaisLista,
          valorMaoObraPrevisto: numero(dados.valorMaoObraPrevisto),
          valorMaoObraPago: numero(dados.valorMaoObraPago),
          valorPrevistoLegado: 0,
          valorPagoLegado: 0
        };
      } else {
        registro = {
          ...dados,
          valorPrevisto: numero(dados.valor),
          valorPago: numero(dados.valorPago)
        };
      }

      registro.categoria = categoriaAtual;
      registro.status = status;

      if (indice !== null) {
        registros[indice] = {
          ...registros[indice],
          ...registro
        };
      } else {
        registros.push(registro);
      }

      salvar();
      iniciar();
      mostrarCategoria();
    };

    document.getElementById("voltar").onclick = () => {
      iniciar();
      mostrarCategoria();
    };
  }

  function formularioPadrao(c, r) {
    return c.campos.map(([id, titulo, tipo]) => {
      const valor = id === "valor"
        ? r.valorPrevisto ?? ""
        : r[id] ?? "";

      return `
        <label>${titulo}</label>
        <input name="${id}"
          type="${tipo || "text"}"
          value="${escapar(valor)}"
          ${tipo === "number" ? 'min="0" step="0.01"' : ""}
          ${id === "nome" ? "required" : ""}>
      `;
    }).join("");
  }

  function formularioObra(r) {
    const materiais = r.materiaisLista || [];

    return `
      <label>Nome da obra ou serviço</label>
      <input name="nome" required value="${escapar(r.nome || "")}">

      <label>Descrição</label>
      <textarea name="descricao">${escapar(r.descricao || "")}</textarea>

      <h3>Materiais necessários</h3>
      <p>Informe os valores previstos e, quando comprar, os valores reais.</p>

      <div id="listaMateriais">
        ${materiais.map(m => linhaMaterial(m)).join("")}
      </div>

      <button type="button" id="adicionarMaterial">
        ${icone("plus", 17)} Adicionar material
      </button>

      <h3>Mão de obra</h3>

      <label>Valor previsto da mão de obra</label>
      <input name="valorMaoObraPrevisto" type="number"
        min="0" step="0.01"
        value="${numero(r.valorMaoObraPrevisto)}">

      <label>Valor efetivamente pago pela mão de obra</label>
      <input name="valorMaoObraPago" type="number"
        min="0" step="0.01"
        value="${numero(r.valorMaoObraPago)}">

      <label>Responsável</label>
      <input name="responsavel" value="${escapar(r.responsavel || "")}">

      <label>Previsão de conclusão</label>
      <input name="dataConclusao" type="date"
        value="${escapar(r.dataConclusao || "")}">
    `;
  }

  function linhaMaterial(m = {}) {
    return `
      <div class="material-row"
        style="border:1px solid var(--border-color, #30394d);
        padding:14px; border-radius:12px; margin:12px 0;">

        <label>Nome do material</label>
        <input name="materialNome" required
          placeholder="Ex.: Tijolos"
          value="${escapar(m.nome || "")}">

        <label>Unidade</label>
        <input name="materialUnidade"
          placeholder="Ex.: unidade, saco, metro"
          value="${escapar(m.unidade || "")}">

        <h4>Planejamento</h4>

        <label>Quantidade prevista</label>
        <input name="quantidadePrevista" type="number"
          min="0" step="0.01"
          value="${m.quantidadePrevista ?? ""}">

        <label>Preço unitário previsto (R$)</label>
        <input name="precoPrevisto" type="number"
          min="0" step="0.01"
          value="${m.precoPrevisto ?? ""}">

        <h4>Compra realizada</h4>

        <label>Quantidade comprada</label>
        <input name="quantidadeComprada" type="number"
          min="0" step="0.01"
          value="${m.quantidadeComprada ?? ""}">

        <label>Preço unitário pago (R$)</label>
        <input name="precoPago" type="number"
          min="0" step="0.01"
          value="${m.precoPago ?? ""}">

        <button type="button" class="removerMaterial">
          ${icone("trash-2", 16)} Remover material
        </button>
      </div>
    `;
  }

  function adicionarLinhaMaterial() {
    const lista = document.getElementById("listaMateriais");
    lista.insertAdjacentHTML("beforeend", linhaMaterial());
    atualizarIcones();

    lista.lastElementChild
      .querySelector(".removerMaterial")
      .onclick = e => e.currentTarget.closest(".material-row").remove();

    atualizarRemocoes();
  }

  function atualizarRemocoes() {
    document.querySelectorAll(".removerMaterial").forEach(botao => {
      botao.onclick = () => {
        botao.closest(".material-row").remove();
      };
    });
  }

  function detalhes(i) {
    const r = registros[i];

    const materiais = r.materiaisLista || [];

    const ehObra = r.categoria === "obras";

    app.innerHTML = `
      <h2>${icone("clipboard-list", 25)} ${escapar(r.nome)}</h2>

      <p><strong>Status:</strong> ${escapar(r.status)}</p>

      ${ehObra ? `
        <h3>Materiais</h3>

        ${materiais.length ? materiais.map(m => {
          const totalPrevisto =
            numero(m.quantidadePrevista) * numero(m.precoPrevisto);

          const totalPago =
            numero(m.quantidadeComprada) * numero(m.precoPago);

          const diferenca = totalPrevisto - totalPago;

          return `
            <article class="project-card">
              <h4>${escapar(m.nome)}</h4>
              <p>Quantidade prevista: ${numero(m.quantidadePrevista)} ${escapar(m.unidade)}</p>
              <p>Preço previsto: ${dinheiro(m.precoPrevisto)} / unidade</p>
              <p>Total previsto: ${dinheiro(totalPrevisto)}</p>

              <hr>

              <p>Quantidade comprada: ${numero(m.quantidadeComprada)} ${escapar(m.unidade)}</p>
              <p>Preço pago: ${dinheiro(m.precoPago)} / unidade</p>
              <p>Total pago: ${dinheiro(totalPago)}</p>

              <p><strong>${diferenca >= 0 ? "Economia" : "Gasto extra"}:
                ${dinheiro(Math.abs(diferenca))}</strong></p>
            </article>
          `;
        }).join("") : "<p>Nenhum material cadastrado.</p>"}

        <p><strong>Total previsto dos materiais:</strong>
          ${dinheiro(totalMateriaisPrevistos(r))}</p>

        <p><strong>Total pago dos materiais:</strong>
          ${dinheiro(totalMateriaisPagos(r))}</p>

        <p><strong>Mão de obra prevista:</strong>
          ${dinheiro(r.valorMaoObraPrevisto)}</p>

        <p><strong>Mão de obra paga:</strong>
          ${dinheiro(r.valorMaoObraPago)}</p>

      ` : ""}

      <hr>

      <h3>Resumo financeiro</h3>
      <p><strong>Total previsto:</strong> ${dinheiro(previsto(r))}</p>
      <p><strong>Total realizado:</strong> ${dinheiro(realizado(r))}</p>

      <button id="editar">
        ${icone("pencil", 18)} Editar registro
      </button>

      <button id="concluir">
        ${icone("check-circle", 18)} Marcar como concluído
      </button>

      <button id="excluir">
        ${icone("trash-2", 18)} Excluir registro
      </button>

      <button id="voltar">
        ${icone("arrow-left", 18)} Voltar
      </button>
    `;

    atualizarIcones();

    document.getElementById("editar").onclick = () => {
      categoriaAtual = r.categoria;
      formulario(i);
    };

    document.getElementById("concluir").onclick = () => {
      const confirmar = confirm(
        "Deseja marcar este registro como concluído?"
      );

      if (!confirmar) return;

      registros[i].status = "Concluído";
      salvar();
      iniciar();
      mostrarCategoria();
    };

    document.getElementById("excluir").onclick = () => {
      if (!confirm("Deseja realmente excluir este registro?")) return;

      registros.splice(i, 1);
      salvar();
      iniciar();
      mostrarCategoria();
    };

    document.getElementById("voltar").onclick = () => {
      iniciar();
      mostrarCategoria();
    };
  }

  // Compatibilidade com obras cadastradas na versão anterior.
  registros.forEach(r => {
    if (r.categoria === "obras" && !r.materiaisLista) {
      r.materiaisLista = [];

      r.valorPrevistoLegado =
        numero(r.orcamento) + numero(r.valorMateriais);

      r.valorPagoLegado = numero(r.valorPago);
      r.valorMaoObraPrevisto = 0;
      r.valorMaoObraPago = 0;
    }
  });

  salvar();
  iniciar();
});
