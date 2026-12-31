// info popup: a tooltip when hovering with a mouse, a window when pressing the "i" button
let tip = document.createElement("div");
    tip.id = "tip";
    tip.classList.add("details", "hide");
    tip.setAttribute("aria-hidden", "true"); // the window has the same text for screen readers
let infoWindow = document.createElement("dialog");
    infoWindow.id = "info-window";
    infoWindow.classList.add("details");
    document.body.append(tip, infoWindow);
let tipTimer;

const sites = {
    "x.com": "X", "twitter.com": "X", "ko-fi.com": "Ko-fi", "booth.pm": "Booth", "itch.io": "itch.io",
    "drive.google.com": "Google Drive", "store.steampowered.com": "Steam", "github.com": "GitHub",
    "apps.apple.com": "App Store", "boosty.to": "Boosty", "vgen.co": "VGen", "onedrive.live.com": "OneDrive",
};

function siteName(url) {
    let host = new URL(url).hostname.replace("www.", "");
    let known = Object.keys(sites).find((site) => host === site || host.endsWith("." + site));
    return known ? sites[known] : host;
};

function textElement(tag, text, className) {
    let element = document.createElement(tag);
        element.innerText = text;
        if (className) element.classList.add(className);
    return element;
};

function detailsContent(item, more) {
    let content = document.createDocumentFragment();
        content.append(textElement("h3", item.Title.trim()));

    // some descriptions only repeat the creator
    let description = item.Description.trim();
    if (description.startsWith("by ")) description = "No description for this one yet. Open it to see what's inside.";
    content.append(textElement("p", more.about || description, "details-about"));

    let isAsset = "Creator" in item;
    let rows = [
        ["Made by", item.Creator && item.Creator.trim()],
        ["Cost", more.cost],
        ["Works on", more.runs],
        ["Type", item.Tags],
        ["Rules", more.rules || (isAsset && !more.dead && "Not noted here. Check the creator's page before you use it.")],
        ["Opens", siteName(item.Url)],
    ];
    let list = document.createElement("dl");
    for (const [name, value] of rows) {
        if (value) list.append(textElement("dt", name), textElement("dd", value));
    };
    content.append(list);
    if (more.note) content.append(textElement("p", more.note, "details-note"));
    return content;
};

function hideTip() {
    clearTimeout(tipTimer);
    tip.classList.add("hide");
};

// beside the card, on whichever side has room
function placeTip(card) {
    let box = card.getBoundingClientRect();
    let gap = 10;
    let left = box.right + gap;
    if (left + tip.offsetWidth > document.documentElement.clientWidth - gap) left = box.left - tip.offsetWidth - gap;
    let top = Math.min(box.top, window.innerHeight - tip.offsetHeight - gap);
    tip.style.left = Math.max(gap, left) + "px";
    tip.style.top = Math.max(gap, top) + "px";
};

function addDetails(card, link, item, more) {
    let button = textElement("button", "i", "info-button");
        button.type = "button";
        button.setAttribute("aria-label", "More about " + item.Title.trim());
        button.addEventListener("click", () => {
            hideTip();
            let open = textElement("a", "Open on " + siteName(item.Url), "details-open");
                open.href = item.Url;
                open.target = "_blank";
                open.rel = "noopener";
            let close = textElement("button", "Close", "details-close");
                close.type = "button";
                close.addEventListener("click", () => infoWindow.close());
            let actions = document.createElement("div");
                actions.classList.add("details-actions");
                actions.append(open, close);
            infoWindow.setAttribute("aria-label", item.Title.trim());
            infoWindow.replaceChildren(detailsContent(item, more), actions);
            infoWindow.showModal();
        });
        card.appendChild(button);

    card.addEventListener("pointerenter", (event) => {
        if (event.pointerType !== "mouse") return;
        clearTimeout(tipTimer);
        tipTimer = setTimeout(() => {
            tip.replaceChildren(detailsContent(item, more));
            tip.classList.remove("hide");
            placeTip(card);
        }, 250);
    });
    card.addEventListener("pointerleave", hideTip);
};

window.addEventListener("scroll", hideTip, {passive: true});
infoWindow.addEventListener("click", (event) => {
    if (event.target === infoWindow) infoWindow.close(); // tapped outside
});
