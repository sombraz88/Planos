
document.addEventListener("DOMContentLoaded", () => {
  const app = document.getElementById("app");

  let projetos = JSON.parse(localStorage.getItem("projetos")) || [];

  const salvar = () => {
    localStorage.setItem("projetos", JSON.stringify(projetos));
  };

  function atualizarIndicadores() {
    document.getElementById("totalProjetos").textContent =
      projetos.length;

    document.getElementById("andamentoProjetos").textContent =
      projetos.filter(p => p.status === "Em andamento").length;

    document.getElementById("planejamentoProjetos").textContent =
      projetos.filter(p => p.status === "Em planejamento").length;

    document.getElementById("concluidosProjetos").textContent =
      projetos.filter(p => p.status === "Concluído").length;
  }

  function renderizarProjetos() {
    atualizarIndicadores();

    app.innerHTML = `
      <div class="section-header">
        <div>
          <h2>Meus projetos</h2>
          <p>Gerencie seus planos e acompanhe suas conquistas.</p>
        </div>
        <button id="novoProjeto">+ Novo projeto</button>
      </div>

      <div class="project-list">
        ${projetos.length === 0
          ? "<p>Nenhum projeto cadastrado. Comece criando seu primeiro projeto.</p>"
          : projetos.map((p, i) => `
            <article class="project-card">
              <h3>${escapar(p.nome)}</h3>
              <p>${escapar(p.categoria)}</p>
              <span>${escapar(p.status)}</span>
              <div class="progress">
                <div style="width:${Number(p.progresso) || 0}%"></div>
              </div>
              <small>${Number(p.progresso) || 0}% concluído</small>
              <div>
                <button onclick="editarProjeto(${i})">✎ Editar</button>
                <button onclick="alterarStatus(${i})">↻ Status</button>
                <button onclick="excluirProjeto(${i})">✕ Excluir</button>
              </div>
            </article>
          `).join("")
        }
      </div>
    `;

    document.getElementById("novoProjeto").onclick = formularioProjeto;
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

  function formularioProjeto() {
    app.innerHTML = `
      <h2>Novo projeto</h2>
      <form id="formProjeto">
        <label>Nome do projeto</label>
        <input name="nome" required placeholder="Ex: Reforma da casa">

        <label>Categoria</label>
        <select name="categoria">
          <option>Residencial</option>
          <option>Pessoal</option>
          <option>Profissional</option>
          <option>Negócios</option>
          <option>Estudos</option>
          <option>Outros</option>
        </select>

        <label>Descrição</label>
        <textarea name="descricao" placeholder="Descreva seu projeto"></textarea>

        <label>Prazo</label>
        <input type="date" name="prazo">

        <label>Prioridade</label>
        <select name="prioridade">
          <option>Baixa</option>
          <option selected>Média</option>
          <option>Alta</option>
        </select>

        <button type="submit">Salvar projeto</button>
        <button type="button" id="cancelar">Cancelar</button>
      </form>
    `;

    document.getElementById("formProjeto").onsubmit = e => {
      e.preventDefault();
      const dados = Object.fromEntries(new FormData(e.target));

      projetos.push({
        ...dados,
        status: "Em planejamento",
        progresso: 0
      });

      salvar();
      renderizarProjetos();
    };

    document.getElementById("cancelar").onclick = renderizarProjetos;
  }

  window.editarProjeto = i => {
    const nome = prompt("Nome do projeto:", projetos[i].nome);

    if (nome && nome.trim()) {
      projetos[i].nome = nome.trim();
      salvar();
      renderizarProjetos();
    }
  };

  window.alterarStatus = i => {
    const estados = [
      "Em planejamento",
      "Em andamento",
      "Concluído"
    ];

    const atual = estados.indexOf(projetos[i].status);
    projetos[i].status = estados[(atual + 1) % estados.length];

    if (projetos[i].status === "Concluído") {
      projetos[i].progresso = 100;
    } else if (projetos[i].progresso === 100) {
      projetos[i].progresso = 0;
    }

    salvar();
    renderizarProjetos();
  };

  window.excluirProjeto = i => {
    if (confirm("Deseja excluir este projeto?")) {
      projetos.splice(i, 1);
      salvar();
      renderizarProjetos();
    }
  };

  renderizarProjetos();
});
