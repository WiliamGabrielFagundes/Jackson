function toggleTheme() {
    const body = document.body;
    const button = document.getElementById("theme-toggle");

    body.classList.toggle("dark-mode");

    if (body.classList.contains("dark-mode")) {
        button.innerHTML = "☀️ Modo claro";
        localStorage.setItem("theme", "dark");
    } else {
        button.innerHTML = "🌙 Modo escuro";
        localStorage.setItem("theme", "light");
    }
}

// Carregar tema salvo
window.addEventListener("DOMContentLoaded", function() {
    const savedTheme = localStorage.getItem("theme");
    const button = document.getElementById("theme-toggle");

    if (savedTheme === "dark") {
        document.body.classList.add("dark-mode");
        button.innerHTML = "☀️ Modo claro";
    }
});