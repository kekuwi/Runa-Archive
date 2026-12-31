const pageNames = {
    "All": {title: "All", search: "Search everything"},
    "2D": {title: "2D", search: "Search 2D stuff"},
    "3D": {title: "3D", search: "Search 3D stuff"},
    "Assets": {title: "Assets", search: "Search assets"},
    "Background": {title: "Background", search: "Search backgrounds"},
};
const firstCards = 24; // the rest waits behind "show more"

let currentPage = null;
let items = [];
let activeTag = null; // null shows every tag
let showEverything = false;

let searchInput = document.getElementById("search");
let listBox = document.getElementById("list");
let tagMenu = document.getElementById("tags");
let smallScreen = window.matchMedia("(max-width: 800px)");

/* pages */
function nameFromUrl(url) {
    let name = decodeURIComponent(new URL(url, location.href).pathname.split("/").pop()).replace(/\.html$/, "");
    return pageNames[name] ? name : null;
};

function searchFromUrl() {
    return new URLSearchParams(location.search).get("q") || "";
};

// shows a category without leaving the page
async function openPage(name) {
    currentPage = name;
    activeTag = null;
    showEverything = false;
    document.title = "Runa's Archive - " + pageNames[name].title;
    searchInput.placeholder = pageNames[name].search;
    searchInput.setAttribute("aria-label", pageNames[name].search);
    for (const i of document.getElementsByClassName("category-item")) {
        if (nameFromUrl(i.href) === name) i.setAttribute("aria-current", "page");
        else i.removeAttribute("aria-current");
    };

    try {
        let data = await getItems(name);
        if (currentPage !== name) return; // switched again while loading
        items = data;
        listBox.classList.toggle("list-pictures", name === "Assets" || name === "Background");
        createFilter();
        updateList();
        backToTop();
    } catch (error) {
        console.error("something went wrong with the JSON", error);
        if (currentPage !== name) return;
        items = [];
        listBox.replaceChildren();
        tagMenu.classList.add("hide");
        document.getElementById("show-more").classList.add("hide");
        document.getElementById("result-count").innerText = "";
        showMessage("Couldn't load the list, sorry. Try refreshing the page.", false);
    };
};

document.querySelector(".sidebar").addEventListener("click", (event) => {
    let link = event.target.closest(".category-item");
    let name = link && nameFromUrl(link.href);
    if (!name || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (name === currentPage) return;
    history.pushState(null, "", link.href);
    openPage(name);
});

// back and forward buttons
window.addEventListener("popstate", () => {
    let name = nameFromUrl(location.href);
    if (!name) return;
    searchInput.value = searchFromUrl();
    openPage(name);
});

/* filters */
// one row per tag with how many items it has
function createFilter() {
    let count = new Map();
    for (const i of items) {
        count.set(i.Tags, (count.get(i.Tags) || 0) + 1);
    };

    let rows = [[null, items.length], ...count].map(([tag, total]) => {
        let button = document.createElement("button");
            button.type = "button";
            button.classList.add("tag-row");
            button.tag = tag;
        let name = document.createElement("span");
            name.innerText = tag || "Show all";
        let number = document.createElement("span");
            number.classList.add("tag-count");
            number.innerText = total;
            button.append(name, number);
            button.addEventListener("click", () => {
                if (smallScreen.matches) tagMenu.open = false;
                selectTag(tag);
                backToTop();
            });
        return button;
    });
    document.getElementById("tag-list").replaceChildren(...rows);
    tagMenu.classList.toggle("hide", currentPage === "All"); // too many to be useful there
    tagMenu.open = !smallScreen.matches;
    markTag();
};

function markTag() {
    for (const i of document.getElementsByClassName("tag-row")) {
        i.setAttribute("aria-pressed", i.tag === activeTag);
    };
    document.getElementById("tags-title").innerText = activeTag ? "Filter: " + activeTag : "Filter";
};

function selectTag(tag) {
    activeTag = tag;
    showEverything = false;
    markTag();
    updateList();
};

// cards with the group name above each group. Not needed when you already picked one or searched
function addHeadings(visible, grouped) {
    if (!grouped) return visible.map(getCard);
    let last = null;
    return visible.flatMap((i) => {
        let group = currentPage === "All" ? i.List : i.Group;
        if (group === last) return [getCard(i)];
        last = group;
        return [buildHeading(group), getCard(i)];
    });
};

// show items that match both the tag and every searched word
function updateList() {
    let words = searchInput.value.toLowerCase().split(/\s+/).filter(Boolean);
    let found = items.filter((i) => {
        if (activeTag !== null && i.Tags !== activeTag) return false;
        if (!words.length) return true;
        let text = searchText(i);
        return words.every((word) => text.includes(word));
    });
    let visible = showEverything ? found : found.slice(0, firstCards);
    hideTip();
    listBox.replaceChildren(...addHeadings(visible, activeTag === null && !words.length));

    let showMore = document.getElementById("show-more");
        showMore.innerText = "Show " + (found.length - visible.length) + " more";
        showMore.classList.toggle("hide", found.length === visible.length);

    document.getElementById("result-count").innerText = found.length === items.length
        ? items.length + " things in here"
        : "Showing " + found.length + " of " + items.length;
    document.getElementById("list-message").classList.add("hide");
    if (found.length === 0) showMessage("Nothing matches that. Maybe try a shorter word?", true);

    // keep the search when switching category
    for (const i of document.getElementsByClassName("category-item")) {
        let page = i.getAttribute("href").split("?")[0];
        i.setAttribute("href", words.length ? page + "?q=" + encodeURIComponent(searchInput.value.trim()) : page);
    };
};

function showMessage(text, canClear) {
    document.getElementById("list-message-text").innerText = text;
    document.getElementById("clear-filter").classList.toggle("hide", !canClear);
    document.getElementById("list-message").classList.remove("hide");
};

// back to the first result when the list changes while scrolled down
function backToTop() {
    let top = document.querySelector(".main").offsetTop;
    if (window.scrollY > top) window.scrollTo(0, top);
};

document.getElementById("show-more").addEventListener("click", () => {
    let next = listBox.querySelectorAll(".card-container").length;
    showEverything = true;
    updateList();
    listBox.querySelectorAll(".card-link")[next].focus({preventScroll: true});
});

searchInput.addEventListener("input", () => {
    showEverything = false;
    updateList();
    backToTop();
});

document.getElementById("clear-filter").addEventListener("click", () => {
    searchInput.value = "";
    selectTag(null);
    searchInput.focus();
});

// on phones, tapping outside or pressing escape closes the filter
tagMenu.addEventListener("click", (event) => {
    if (event.target === tagMenu) tagMenu.open = false;
});
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && smallScreen.matches) tagMenu.open = false;
});
smallScreen.addEventListener("change", () => tagMenu.open = !smallScreen.matches);

/* start */
searchInput.value = searchFromUrl();
openPage(nameFromUrl(location.href) || "All");
// get the other categories ready while nothing else is going on
window.addEventListener("load", () => {
    if (navigator.connection && navigator.connection.saveData) return;
    setTimeout(() => Object.values(lists).forEach((uri) => getJson(uri).catch(() => {})), 300);
});
