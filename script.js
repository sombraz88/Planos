
document.addEventListener("DOMContentLoaded", () => {
  const app = document.getElementById("app");

  const projetos = [
    {
      nome: "Meu primeiro projeto",
      categoria: "Pessoal",
      status: "Em planejamento",
      progresso: 0
    }
  ];

  function renderizarProjetos() {
    app.innerHTML = `
      <section>
        <h2>Meus projetos</h2>
        <p>Organize seus objetivos e acompanhe seu progresso.</p>

        <div class="project-list">
          ${projetos.map((projeto) => `
            <article class="project-card">
              <h3>${projeto.nome}</h3>
              <p>${projeto.categoria}</p>
              <span>${projeto.status}</span>
              <div class="progress">
                <div style="width: ${projeto.progresso}%"></div>
              </div>
              <small>${projeto.progresso}% concluído</small>
            </article>
          `).join("")}
        </div>
      </section>
    `;
  }

  renderizarProjetos();
});
