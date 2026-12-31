async function loadList(uri) {
    let response = await fetch(uri);
    if (!response.ok) throw new Error("HTTP " + response.status);
    let list = await response.json();
    return list.data;
}

// extra info per link (what it is, cost, rules). The page still works without it
async function loadDetails() {
    try {
        let response = await fetch("Assets/details.json");
        return response.ok ? await response.json() : {};
    } catch {
        return {};
    }
}

// takes one or more lists
function createList(...uris){
    Promise.all([loadDetails(), ...uris.map(loadList)]).then(function([details, ...lists]) {
        let data = lists.flat();
        let cards = document.createDocumentFragment();
        for (let i of data) {
            let more = details[i.Url] || {};

            //container
            let container = document.createElement("div");
                container.classList.add("card-container");
                container.dataset.tag = (i.Tags);
                container.dataset.search = [i.Title, i.Description, i.Creator, i.Tags, more.about, more.runs].join(" ").toLowerCase();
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

            cards.appendChild(container);
        };
        document.getElementById("list").appendChild(cards);

        //Filter
        createFilter(data);

    }).catch(function(error) {
        console.error('something went wrong with the JSON');
        console.error(error);
        showMessage("Couldn't load the list, sorry. Try refreshing the page.", false);
    })
}

