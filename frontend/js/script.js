// Archivo script.js

// Dropdown (página de fiesta, si existe)
const dropdownButton = document.querySelector(".dropdown-button");
if (dropdownButton) {
    dropdownButton.addEventListener("click", () => {
        const dropdownContent = document.querySelector(".dropdown-content");
        dropdownContent.style.display =
            dropdownContent.style.display === "block" ? "none" : "block";
    });
}

// Widget flotante de contacto: ocultar / mostrar
const redes = document.querySelector(".redes");
if (redes) {
    const toggle = document.createElement("button");
    toggle.className = "redes-toggle";
    toggle.type = "button";
    toggle.setAttribute("aria-label", "Ocultar contacto");
    toggle.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><path d="M21 11.5a8.38 8.38 0 0 1-8.5 8.5 8.5 8.5 0 0 1-3.8-.9L3 21l1.9-5.7a8.5 8.5 0 1 1 16.1-3.8z"/><path d="M8 10h.01"/><path d="M11 10h.01"/><path d="M14 10h.01"/></svg>`;
    redes.appendChild(toggle);

    toggle.addEventListener("click", () => {
        const oculto = redes.classList.toggle("oculta");
        toggle.innerHTML = oculto
            ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="15" height="15"><path d="M21 11.5a8.38 8.38 0 0 1-8.5 8.5 8.5 8.5 0 0 1-3.8-.9L3 21l1.9-5.7a8.5 8.5 0 1 1 16.1-3.8z"/><path d="M8 10h.01"/><path d="M11 10h.01"/><path d="M14 10h.01"/></svg>`
            : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><path d="M18 6l-12 12"/><path d="M6 6l12 12"/></svg>`;
        toggle.setAttribute("aria-label", oculto ? "Mostrar contacto" : "Ocultar contacto");
    });
}
