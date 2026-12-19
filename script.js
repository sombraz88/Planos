
document.addEventListener("DOMContentLoaded", () => {
  const app = document.getElementById("app");

  let projetos = JSON.parse(localStorage.getItem("projetos")) || [];

  function salvar() {
    localStorage.setItem("projetos", JSON.stringify(projetos));
  }

  function renderizarProjetos() {
    app.innerHTML = `
      <section class="dashboard">
        <div class="section-header">
          <div>
            <h2>Meus projetos</h2>
            <p>Transforme planos em realizações.</p>
          </div>
          <button id="novoProjeto">+ Novo projeto</button>
        </div>

        <div class="project-list">
          ${projetos.length === 0
            ? "<p>Nenhum projeto cadastrado ainda.</p>"
            : projetos.map((p, i) => `
              <article class="project-card">
                <h3>${p.nome}</h3>
                <p>${p.categoria}</p>
                <span>${p.status}</span>
                <div class="progress">
                  <div style="width:${p.progresso}%"></div>
                </div>
                <small>${p.progresso}% concluído</small>
                <button onclick="editarProjeto(${i})">Editar</button>
                <button onclick="excluirProjeto(${i})">Excluir</button>
              </article>
            `).join("")
          }
        </div>
      </section>
    `;

    document.getElementById("novoProjeto").onclick = formularioProjeto;
  }

  function formularioProjeto() {
    app.innerHTML = `
      <section>
        <h2>Novo projeto</h2>

        <form id="formProjeto">
          <label>Nome do projeto</label>
          <input name="nome" required placeholder="Ex: Reforma da casa">

          <label>Categoria</label>
          <select name="categoria">
            <option>Pessoal</option>
            <option>Residencial</option>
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
      </section>
    `;

    document.getElementById("formProjeto").onsubmit = (e) => {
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

  window.editarProjeto = (i) => {
    const novoNome = prompt("Nome do projeto:", projetos[i].nome);
    if (novoNome && novoNome.trim()) {
      projetos[i].nome = novoNome.trim();
      salvar();
      renderizarProjetos();
    }
  };

  window.excluirProjeto = (i) => {
    if (confirm("Deseja excluir este projeto?")) {
      projetos.splice(i, 1);
      salvar();
      renderizarProjetos();
    }
  };

  renderizarProjetos();
});

