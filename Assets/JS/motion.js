// small, cheap motion only: short fades, nothing that needs a picture of every card
//   page to page: a quick fade, and the marker stroke moves to the new category (see motion.css)
//   filters: the list fades in once
//   card links: the photo hops, since the page stays open
(function () {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");

    window.fadeList = function () {
        if (still.matches) return;
        document.getElementById("list").animate([{opacity: 0.2}, {opacity: 1}], {duration: 130, easing: "ease-out"});
    };

    document.addEventListener("click", (event) => {
        let link = event.target.closest(".card-link");
        if (!link || still.matches) return;
        link.querySelector(".image-container").animate([{translate: "0 0"}, {translate: "0 -0.4rem"}, {translate: "0 0"}], {duration: 220, easing: "ease-out"});
    });

    // fetch a page when its link is pointed at, not all of them up front
    if (HTMLScriptElement.supports && HTMLScriptElement.supports("speculationrules")) {
        let rules = document.createElement("script");
            rules.type = "speculationrules";
            rules.textContent = JSON.stringify({prefetch: [{where: {href_matches: "./*"}, eagerness: "moderate"}]});
            document.head.appendChild(rules);
    };
})();
