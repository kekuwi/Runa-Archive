// Function to toggle dark mode
function toggleDarkMode() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme == 'dark') {
        document.querySelector("html").setAttribute("data-theme", "light");
        localStorage.setItem('theme', 'light');
        document.getElementById('theme-toggle').classList.remove('fa-sun');
        document.getElementById('theme-toggle').classList.add('fa-moon');
    } else {
        document.querySelector("html").setAttribute("data-theme", "dark");
        localStorage.setItem('theme', 'dark');
        document.getElementById('theme-toggle').classList.remove('fa-moon');
        document.getElementById('theme-toggle').classList.add('fa-sun');
    }
}

// Use the saved theme, or the device setting on first visit
let currentTheme = localStorage.getItem('theme');
if (currentTheme == null) {
    currentTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    localStorage.setItem('theme', currentTheme);
}
document.querySelector("html").setAttribute("data-theme", currentTheme);
document.getElementById('theme-toggle').classList.add(currentTheme == 'dark' ? 'fa-sun' : 'fa-moon');

// Add event listener to the toggle button
document.getElementById('theme-toggle').closest('button').addEventListener('click', (event) => spreadTheme(event.currentTarget, toggleDarkMode));

