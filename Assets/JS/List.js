const listFolder = "https://raw.githubusercontent.com/kekuwi/RA-Edit/main/";
const lists = {
    "2D": listFolder + "2D.json",
    "3D": listFolder + "3D.json",
    "Assets": listFolder + "Assets.json",
    "Background": listFolder + "Background.json",
};

// everything is downloaded once and kept, so switching category doesn't load again
const loaded = {};
function getJson(uri) {
    if (!loaded[uri]) {
        loaded[uri] = fetch(uri).then((response) => {
            if (!response.ok) throw new Error("HTTP " + response.status);
            return response.json();
        });
        loaded[uri].catch(() => delete loaded[uri]); // try again next time
    };
    return loaded[uri];
};

// extra info per link (what it is, cost, rules). The page still works without it
let details = {};
const detailsReady = getJson("Assets/details.json").then((more) => details = more).catch(() => {});

// one short line under the group names that need it
const groupNotes = {
    "Tracking": "moves your character when you move",
    "PNG Tubing": "just pictures that react to your mic. easiest way in",
    "Making": "get yourself a character",
    "Hand/keyboard tracking": "shows your hands while you play",
    "Throwing system": "chat bullies you",
};

async function getItems(name) {
    let names = name === "All" ? Object.keys(lists) : [name];
    let [, ...data] = await Promise.all([detailsReady, ...names.map((i) => getJson(lists[i]))]);
    return data.flatMap((list, index) => {
        list.sorted = list.sorted || sortItems(list.data, names[index]);
        return list.sorted;
    });
};

// same tags together. Good first picks on top, outdated and dead ones at the bottom
function sortItems(list, listName) {
    let groups = new Map();
    for (const i of list) {
        if (!groups.has(i.Tags)) groups.set(i.Tags, []);
        groups.get(i.Tags).push(i);
    };
    let place = (i) => {
        let more = details[i.Url] || {};
        return more.dead ? 2 : more.old ? 1 : more.pick ? -1 : 0;
    };
    return [...groups.values()]
        .sort((a, b) => (a.length === 1) - (b.length === 1))
        .flatMap((group) => group.sort((a, b) => place(a) - place(b)))
        .map((i) => ({...i, Group: groups.get(i.Tags).length === 1 ? "Odds and ends" : i.Tags, List: listName}));
};

function buildHeading(text) {
    let heading = document.createElement("h2");
        heading.classList.add("group-name");
        heading.innerText = text;
    if (groupNotes[text]) {
        let note = document.createElement("span");
            note.innerText = groupNotes[text];
            heading.append(" ", note);
    };
    return heading;
};

function searchText(i) {
    let more = details[i.Url] || {};
    return [i.Title, i.Description, i.Creator, i.Tags, more.about, more.runs].join(" ").toLowerCase();
};

// a card is built the first time it's shown, then reused
const builtCards = new Map();
function getCard(i) {
    if (!builtCards.has(i)) builtCards.set(i, buildCard(i));
    return builtCards.get(i);
};

function buildCard(i) {
    let more = details[i.Url] || {};

    //container
    let container = document.createElement("div");
        container.classList.add("card-container");
        container.classList.toggle("card-dead", Boolean(more.dead));

    let link = document.createElement("a");
        link.href = (i.Url);
        link.target = ("_blank");
        link.rel = ("noopener");
        link.classList.add("card-link");
        container.appendChild(link);

    //image container
    let imgContainer = document.createElement("div");
        imgContainer.classList.add("image-container");
        link.appendChild(imgContainer);

    //img image
    let image = document.createElement("img");
        image.setAttribute("loading", "lazy");
        image.setAttribute("decoding", "async");
        image.setAttribute("alt", "");
        image.onerror = () => image.remove(); // dead link, leave the plain box
        image.setAttribute("src", i.Image);
        image.classList.add("card-image");
        imgContainer.appendChild(image);

    //text container
    let cardText = document.createElement("div");
        cardText.classList.add("card-text");
        link.appendChild(cardText);

    //Title
    let name = document.createElement("h3");
        name.innerText = i.Title;
        cardText.appendChild(name);

    //Description
    let description = document.createElement("p");
        description.classList.add("description");
        description.innerText = more.about || (i.Description.startsWith("by ") ? i.Tags : i.Description);
        cardText.appendChild(description);

    //Creator, cost and what it runs on
    let info = document.createElement("p");
        info.classList.add("card-info");
        info.innerText = more.dead
            ? "Link looks dead"
            : [i.Creator && "by " + i.Creator.trim(), more.runs].filter(Boolean).join(", ");
    // the price as a small handwritten note, details are in the popup
    if (more.cost && !more.dead) {
        let cost = document.createElement("span");
            cost.classList.add("card-cost");
            cost.innerText = more.cost.split(",")[0].toLowerCase();
            info.prepend(cost, " ");
    };
        cardText.appendChild(info);

    addDetails(container, link, i, more);

    return container;
};
