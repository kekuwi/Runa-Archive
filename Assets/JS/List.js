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

async function getItems(name) {
    let uris = name === "All" ? Object.values(lists) : [lists[name]];
    let [, ...data] = await Promise.all([detailsReady, ...uris.map(getJson)]);
    return data.flatMap((list) => list.data);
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
            : [i.Creator && "by " + i.Creator.trim(), more.runs].filter(Boolean).join(", ") || i.Tags;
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
