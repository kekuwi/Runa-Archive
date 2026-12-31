// small, cheap motion only: short fades, nothing that needs a picture of every card
//   homepage to a list and back: a quick fade (see motion.css)
//   card links: the photo hops, since the page stays open
(function () {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");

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
