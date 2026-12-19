
document.addEventListener("DOMContentLoaded", () => {
  const app = document.getElementById("app");

  const categorias = {
    obras: {
      nome: "Obras e Serviços",
      icone: "hard-hat",
      campos: [
        ["nome", "Nome da obra ou serviço"],
        ["descricao", "Descrição"],
        ["materiais", "Materiais necessários"],
        ["valorMateriais", "Valor dos materiais", "number"],
        ["responsavel", "Quem vai fazer"],
        ["orcamento", "Valor do orçamento", "number"],
        ["dataConclusao", "Previsão de conclusão", "date"],
        ["valorPago", "Valor efetivamente pago", "number"]
      ]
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

  const dinheiro = valor =>
    Number(valor || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });

  // Ícones Lucide
  function icone(nome, tamanho = 22) {
    return `
      <i
        data-lucide="${nome}"
        width="${tamanho}"
        height="${tamanho}"
        aria-hidden="true"
      ></i>
    `;
  }

  function atualizarIcones() {
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  function salvar() {
    localStorage.setItem(
      "planejamento_v2",
      JSON.stringify(registros)
    );
  }

  function totais() {
    const planejado = registros
      .filter(r => r.status !== "Concluído")
      .reduce((s, r) => s + Number(r.valorPrevisto || 0), 0);

    const realizado = registros
      .filter(r => r.status === "Concluído")
      .reduce((s, r) => s + Number(r.valorPago || 0), 0);

    return { planejado, realizado };
  }

  function atualizarResumo() {
    const t = totais();

    document.getElementById("totalProjetos").textContent =
      dinheiro(t.planejado);

    document.getElementById("andamentoProjetos").textContent =
      registros.filter(r => r.status === "Em andamento").length;

    document.getElementById("planejamentoProjetos").textContent =
      registros.filter(r => r.status === "Pendente").length;

    document.getElementById("concluidosProjetos").textContent =
      dinheiro(t.realizado);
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
        <h2>
          ${icone(c.icone, 25)}
          ${c.nome}
        </h2>
        <button id="adicionar">
          ${icone("plus", 18)}
          Adicionar
        </button>
      </div>

      <div class="project-list">
        ${itens.length ? itens.map(r => `
          <article class="project-card">
            <h3>${escapar(r.nome)}</h3>
            <p>${escapar(r.status)}</p>
            <p>Previsto: ${dinheiro(r.valorPrevisto)}</p>
            ${r.status === "Concluído"
              ? `<p>Pago: ${dinheiro(r.valorPago)}</p>`
              : ""}
            <button data-detail="${r.indice}">
              ${icone("eye", 17)}
              Ver detalhes
            </button>
          </article>
        `).join("") : "<p>Nenhum registro nesta categoria.</p>"}
      </div>
    `;

    atualizarIcones();

    document.getElementById("adicionar").onclick = formulario;

    conteudo.querySelectorAll("[data-detail]").forEach(botao => {
      botao.onclick = () => detalhes(Number(botao.dataset.detail));
    });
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

  function formulario() {
    const c = categorias[categoriaAtual];

    app.innerHTML = `
      <h2>
        ${icone(c.icone, 25)}
        Novo registro — ${c.nome}
      </h2>

      <form id="cadastro">
        ${c.campos.map(([id, titulo, tipo]) => `
          <label>${titulo}</label>
          <input
            name="${id}"
            type="${tipo || "text"}"
            ${tipo === "number" ? 'min="0" step="0.01"' : ""}
            ${id === "nome" ? "required" : ""}
          >
        `).join("")}

        <label>Status</label>
        <select name="status">
          <option>Pendente</option>
          <option>Em andamento</option>
          <option>Concluído</option>
        </select>

        <button type="submit">
          ${icone("save", 18)}
          Salvar registro
        </button>

        <button type="button" id="voltar">
          ${icone("arrow-left", 18)}
          Cancelar
        </button>
      </form>
    `;

    atualizarIcones();

    document.getElementById("cadastro").onsubmit = e => {
      e.preventDefault();

      const dados = Object.fromEntries(new FormData(e.target));

      const previsto = categoriaAtual === "obras"
        ? Number(dados.orcamento || 0) + Number(dados.valorMateriais || 0)
        : Number(dados.valor || 0);

      registros.push({
        ...dados,
        categoria: categoriaAtual,
        valorPrevisto: previsto,
        valorPago: Number(dados.valorPago || 0),
        status: dados.status
      });

      salvar();
      iniciar();
      mostrarCategoria();
    };

    document.getElementById("voltar").onclick = () => {
      iniciar();
      mostrarCategoria();
    };
  }

  function detalhes(i) {
    const r = registros[i];

    app.innerHTML = `
      <h2>
        ${icone("clipboard-list", 25)}
        ${escapar(r.nome)}
      </h2>

      <p><strong>Status:</strong> ${escapar(r.status)}</p>
      <p><strong>Valor previsto:</strong> ${dinheiro(r.valorPrevisto)}</p>
      <p><strong>Valor pago:</strong> ${dinheiro(r.valorPago)}</p>

      ${Object.entries(r).map(([chave, valor]) => `
        ${!["nome", "categoria", "status", "valorPrevisto",
        "valorPago"].includes(chave)
          ? `<p><strong>${escapar(chave)}:</strong> ${escapar(valor)}</p>`
          : ""}
      `).join("")}

      <button id="concluir">
        ${icone("check-circle", 18)}
        Marcar como concluído
      </button>

      <button id="voltar">
        ${icone("arrow-left", 18)}
        Voltar
      </button>
    `;

    atualizarIcones();

    document.getElementById("concluir").onclick = () => {
      const pago = prompt(
        "Informe o valor efetivamente pago:",
        r.valorPago
      );

      if (
        pago === null ||
        pago.trim() === "" ||
        !Number.isFinite(Number(pago)) ||
        Number(pago) < 0
      ) return;

      registros[i].valorPago = Number(pago);
      registros[i].status = "Concluído";

      salvar();
      iniciar();
      mostrarCategoria();
    };

    document.getElementById("voltar").onclick = () => {
      iniciar();
      mostrarCategoria();
    };
  }

  iniciar();
});
