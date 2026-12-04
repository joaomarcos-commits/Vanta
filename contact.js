document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#contactForm");
  const feedback = document.querySelector("#formFeedback");
  if (!form) return;
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const name = String(data.get("name")).trim();
    feedback.textContent = `Obrigado, ${name}. Esta é uma demonstração front-end: nenhuma mensagem foi enviada a um servidor.`;
    feedback.classList.add("success");
    form.reset();
  });
});