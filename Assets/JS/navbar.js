// top bar
let navbar = document.createElement("header");
    navbar.classList.add("navbar");

// Theme Toggle
let themeButton = document.createElement("button");
    themeButton.type = ("button");
    themeButton.classList.add("theme-button");
    themeButton.setAttribute("aria-label", "Switch between light and dark");
let themeToggle = document.createElement("i");
    themeToggle.id = ("theme-toggle");
    themeToggle.classList.add("fa-solid");
    themeButton.appendChild(themeToggle);

// title logo
let logoLink = document.createElement("a");
    logoLink.href = ("./");

let logo = document.createElement("img");
    logo.src = ("Assets/favicon/android-chrome-192x192.png");
    logo.alt = ("Runa's Archive Logo");
    logoLink.appendChild(logo);

// links on the right, phones only show the icon
let navLinks = document.createElement("div");
    navLinks.classList.add("nav-links");

function navLink(text, url, icon, className) {
    let link = document.createElement("a");
        link.href = (url);
        link.target = ("_blank");
        link.rel = ("noopener");
        link.classList.add("nav-link", className);
        link.setAttribute("aria-label", text);
    let logo = document.createElement("i");
        logo.classList.add(...icon.split(" "));
        logo.setAttribute("aria-hidden", "true");
    let name = document.createElement("span");
        name.textContent = (text);
        link.append(logo, name);
        navLinks.appendChild(link);
};
navLink("Discord", "https://discord.gg/GdfHVZ6Z33", "fa-brands fa-discord", "nav-discord");
navLink("Support us on Ko-fi", "https://ko-fi.com/kekuwi", "fa-solid fa-mug-hot", "nav-kofi");

// assign everything to the navbar
navbar.append(themeButton, logoLink, navLinks);
document.body.appendChild(navbar);
