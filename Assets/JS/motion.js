// makes clicks move instead of cut
//   homepage to a list: the photo you clicked shrinks into the menu, the search box slides up
//   list to list: the marker stroke moves to the new category
//   filters: cards slide to their new place
//   light / dark: the new color spreads out from the button
// browsers that can't do this, or have motion turned off, just change normally
(function () {
    const root = document.documentElement;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const canBlend = () => Boolean(document.startViewTransition) && !still.matches;
    if (!("onpagereveal" in window)) root.classList.add("fades");

    const path = (url) => new URL(url, location.href).pathname.replace(/index\.html$|\.html$/, "");
    function onScreen(element) {
        let box = element.getBoundingClientRect();
        return box.width > 0 && box.bottom > 0 && box.top < window.innerHeight;
    };

    /* page to page */
    // the thing on this page that stands for the other page
    function spotFor(other) {
        let links = [...document.querySelectorAll(".category-container a, .start")];
        if (links.length) {
            let link = links.find((i) => path(i.href) === path(other));
            return link && (link.querySelector(".start-button") || link);
        };
        if (path(other) !== path("./")) return null; // list to list only moves the marker
        return document.querySelector(".guide h1") || document.querySelector('.category-item[aria-current="page"]');
    };
    function clearSpot() {
        for (const i of document.querySelectorAll("[data-spot]")) {
            i.style.viewTransitionName = "";
            i.removeAttribute("data-spot");
        };
    };
    function nameSpot(other, transition) {
        clearSpot();
        let spot = spotFor(other);
        if (spot && onScreen(spot)) {
            spot.style.viewTransitionName = "spot";
            spot.setAttribute("data-spot", "");
        };
        transition.finished.then(clearSpot, clearSpot);
    };
    window.addEventListener("pageswap", (event) => {
        if (event.viewTransition && event.activation && event.activation.entry.url) nameSpot(event.activation.entry.url, event.viewTransition);
    });
    window.addEventListener("pagereveal", (event) => {
        let from = window.navigation && navigation.activation && navigation.activation.from;
        if (event.viewTransition && from && from.url) nameSpot(from.url, event.viewTransition);
    });

    /* filters: change() updates the list, cards on screen slide */
    let turn = 0;
    window.slideCards = function (change) {
        if (!canBlend()) return change();
        let mine = ++turn;
        let cards = [...document.getElementsByClassName("card-container")];
        let name = () => cards.forEach((card, index) => {
            card.style.viewTransitionName = !card.classList.contains("hide") && onScreen(card) ? "card-" + index : "";
        });
        name();
        root.classList.add("sliding");
        let transition = document.startViewTransition(() => {
            change();
            name();
        });
        let done = () => {
            if (mine !== turn) return; // a newer click took over
            root.classList.remove("sliding");
            cards.forEach((card) => card.style.viewTransitionName = "");
        };
        transition.finished.then(done, done);
    };

    /* new cards land one after another, like photos dropped on a table */
    window.dropCards = function (cards) {
        if (still.matches) return;
        [...cards].filter(onScreen).forEach((card, index) => {
            card.animate(
                [{opacity: 0, transform: "translateY(1.2rem) rotate(" + (index % 2 ? 4 : -4) + "deg) scale(1.06)"}, {opacity: 1, transform: "none"}],
                {duration: 380, delay: Math.min(index, 14) * 28, easing: "cubic-bezier(0.2, 0.8, 0.3, 1)", fill: "backwards"}
            );
        });
    };

    /* light / dark */
    window.spreadTheme = function (button, change) {
        if (!canBlend()) return change();
        let box = button.getBoundingClientRect();
        let x = box.left + box.width / 2, y = box.top + box.height / 2;
        let far = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
        root.classList.add("spreading");
        let transition = document.startViewTransition(change);
        transition.ready.then(() => {
            root.animate(
                {clipPath: ["circle(0 at " + x + "px " + y + "px)", "circle(" + far + "px at " + x + "px " + y + "px)"]},
                {duration: 600, easing: "cubic-bezier(0.3, 0, 0.1, 1)", fill: "both", pseudoElement: "::view-transition-new(root)"}
            );
        }).catch(() => {});
        let done = () => root.classList.remove("spreading");
        transition.finished.then(done, done);
    };

    /* links to other sites open in a new tab, so here the photo only hops */
    document.addEventListener("click", (event) => {
        let link = event.target.closest(".card-link");
        if (!link || still.matches) return;
        link.querySelector(".image-container").animate(
            [{translate: "0 0"}, {translate: "0 -0.6rem", rotate: "4deg"}, {translate: "0 0"}],
            {duration: 380, easing: "ease-out"}
        );
    });

    /* get the other pages ready so there's nothing to wait for */
    window.addEventListener("load", () => {
        if (navigator.connection && navigator.connection.saveData) return;
        let pages = new Set();
        for (const i of document.links) {
            let url = i.href.split(/[?#]/)[0];
            if (i.origin === location.origin && path(url) !== path(location.href)) pages.add(url);
        };
        if (HTMLScriptElement.supports && HTMLScriptElement.supports("speculationrules")) {
            let rules = document.createElement("script");
                rules.type = "speculationrules";
                rules.textContent = JSON.stringify({prefetch: [{urls: [...pages], eagerness: "immediate"}]});
                document.head.appendChild(rules);
        } else {
            for (const i of pages) fetch(i, {priority: "low"}).catch(() => {});
        };
    });
})();
