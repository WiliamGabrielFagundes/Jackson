
function toggleTheme() {
    const body = document.body;
    const button = document.getElementById("theme-toggle");

    body.classList.toggle("dark-mode");

    const dark = body.classList.contains("dark-mode");

    button.innerHTML = dark
        ? "☀️ Modo claro"
        : "🌙 Modo escuro";

    localStorage.setItem("theme", dark ? "dark" : "light");
}

window.addEventListener("DOMContentLoaded", function () {
    const button = document.getElementById("theme-toggle");
    const dark = localStorage.getItem("theme") === "dark";

    document.body.classList.toggle("dark-mode", dark);

    if (button) {
        button.innerHTML = dark
            ? "☀️ Modo claro"
            : "🌙 Modo escuro";
    }
});
