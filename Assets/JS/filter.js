let activeTag = null; // null shows every tag
const firstCards = 24; // the rest waits behind "show more"
let showEverything = false;
let searchInput = document.getElementById("search");
    searchInput.value = new URLSearchParams(location.search).get("q") || ""; // search carried from another page
let tagMenu = document.getElementById("tags"); // the "Everything" page doesn't have one
let smallScreen = window.matchMedia("(max-width: 800px)");

// sidebar list, one row per tag with how many items it has
function createFilter(data) {
    if (tagMenu) {
        let count = new Map();
        for (const i of data) {
            count.set(i.Tags, (count.get(i.Tags) || 0) + 1);
        };

        for (const [tag, total] of [[null, data.length], ...count]) {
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
                    slideCards(() => {
                        selectTag(tag);
                        backToTop();
                    });
                });
                document.getElementById("tag-list").appendChild(button);
        };
        tagMenu.open = !smallScreen.matches;
    };

    selectTag(null);
};

function selectTag(tag) {
    activeTag = tag;
    showEverything = false;
    for (const i of document.getElementsByClassName("tag-row")) {
        i.setAttribute("aria-pressed", i.tag === tag);
    };
    if (tagMenu) document.getElementById("tags-title").innerText = tag ? "Filter: " + tag : "Filter";
    updateList();
};

// show cards that match both the tag and every searched word
function updateList() {
    let words = searchInput.value.toLowerCase().split(/\s+/).filter(Boolean);
    let allCard = document.getElementsByClassName("card-container");
    let shown = 0;

    for (const i of allCard) {
        let match = (activeTag === null || i.dataset.tag === activeTag)
            && words.every((word) => i.dataset.search.includes(word));
        if (match) shown++;
        i.classList.toggle("hide", !match || (shown > firstCards && !showEverything));
    };

    let showMore = document.getElementById("show-more");
        showMore.innerText = "Show " + (shown - firstCards) + " more";
        showMore.classList.toggle("hide", showEverything || shown <= firstCards);

    document.getElementById("result-count").innerText = shown === allCard.length
        ? shown + " things in here"
        : "Showing " + shown + " of " + allCard.length;
    document.getElementById("list-message").classList.add("hide");
    if (shown === 0) showMessage("Nothing matches that. Maybe try a shorter word?", true);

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
    let next = document.querySelectorAll(".card-container:not(.hide)").length;
    showEverything = true;
    updateList();
    let cards = [...document.querySelectorAll(".card-container:not(.hide)")].slice(next);
    dropCards(cards);
    cards[0].querySelector(".card-link").focus({preventScroll: true});
});

searchInput.addEventListener("input", () => {
    showEverything = false;
    updateList();
    backToTop();
});

if (tagMenu) {
    // on phones, tapping outside or pressing escape closes the filter
    tagMenu.addEventListener("click", (event) => {
        if (event.target === tagMenu) tagMenu.open = false;
    });
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && smallScreen.matches) tagMenu.open = false;
    });
    smallScreen.addEventListener("change", () => tagMenu.open = !smallScreen.matches);
};
document.getElementById("clear-filter").addEventListener("click", () => {
    slideCards(() => {
        searchInput.value = "";
        selectTag(null);
    });
    searchInput.focus();
});
