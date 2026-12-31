async function loadList(uri) {
    let response = await fetch(uri);
    if (!response.ok) throw new Error("HTTP " + response.status);
    let list = await response.json();
    return list.data;
}

// takes one or more lists
function createList(...uris){
    Promise.all(uris.map(loadList)).then(function(lists) {
        let data = lists.flat();
        for (let i of data) {
            //container
            let container = document.createElement("a"); 
                container.href = (i.Url);
                container.target = ("_blank");
                container.rel = ("noopener");
                container.classList.add("card-container", "flex");
                container.dataset.tag = (i.Tags);
                container.dataset.search = [i.Title, i.Description, i.Creator, i.Tags].join(" ").toLowerCase();
        
            //image container
            let imgContainer = document.createElement("div");
                imgContainer.classList.add("image-container");
                container.appendChild(imgContainer)
        
            //img image
            let image = document.createElement("img");
                image.setAttribute("loading", "lazy");
                image.setAttribute("alt", "");
                image.onerror = () => image.remove(); // dead link, leave the plain box
                image.setAttribute("src", i.Image);
                image.classList.add("card-image");
                imgContainer.appendChild(image);
        
            //text container
            let cardText = document.createElement("div");
                cardText.classList.add("card-text");
                container.appendChild(cardText);
        
            //Title
            let name = document.createElement("h3");
                name.innerText = i.Title;
                cardText.appendChild(name);
        
            //Description
            let description = document.createElement("p");
                description.classList.add("description");
                description.innerText = i.Description;
                cardText.appendChild(description);

            //Creator and tag
            let info = document.createElement("p");
                info.classList.add("card-info");
                info.innerText = i.Creator && !i.Description.includes(i.Creator) ? "by " + i.Creator + ", " + i.Tags : i.Tags;
                cardText.appendChild(info);

            document.getElementById("list").appendChild(container);
        };

        //Filter
        createFilter(data);

    }).catch(function(error) {
        console.error('something went wrong with the JSON');
        console.error(error);
        showMessage("Couldn't load the list, sorry. Try refreshing the page.", false);
    })
}

