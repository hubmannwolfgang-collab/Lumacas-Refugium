/* =========================================================
   LUMACAS KRÄMERLADEN
   Google-Sheets-Anbindung + Suche
========================================================= */

const SHEET_ID =
    "1AsvviNy7NELHZwp3o9E3q1P0tKh3NSDySjS8fUlHSMU";


/* =========================================================
   KATEGORIEN
========================================================= */

const categories = {

    gemischt: {
        sheet: "Gemischtwaren",
        title: "📦 GEMISCHTWAREN"
    },

    medikamente: {
        sheet: "Medikamente",
        title: "💊 MEDIKAMENTE"
    },

    fahrzeug: {
        sheet: "Autoteile",
        title: "🚗 FAHRZEUGTEILE"
    },

    waffen: {
        sheet: "Waffen + Munition etc.",
        title: "🔫 WAFFENTEILE & MUNITION"
    }

};


/* =========================================================
   ELEMENTE
========================================================= */

const categoryPanel =
    document.getElementById("categoryPanel");

const categoryTitle =
    categoryPanel.querySelector("h2");

const categoryDescription =
    categoryPanel.querySelector(".category-header p");

const offerList =
    categoryPanel.querySelector(".offer-list");

const closeCategory =
    document.getElementById("closeCategory");

const searchInput =
    document.querySelector(".search-hotspot");


/* =========================================================
   CSV PARSER
========================================================= */

function parseCSV(csv) {

    const rows = [];

    let row = [];
    let value = "";
    let insideQuotes = false;

    for (let i = 0; i < csv.length; i++) {

        const char = csv[i];
        const next = csv[i + 1];

        if (char === '"' && insideQuotes && next === '"') {

            value += '"';
            i++;

        }

        else if (char === '"') {

            insideQuotes = !insideQuotes;

        }

        else if (char === "," && !insideQuotes) {

            row.push(value.trim());
            value = "";

        }

        else if (
            (char === "\n" || char === "\r") &&
            !insideQuotes
        ) {

            if (char === "\r" && next === "\n") {
                i++;
            }

            row.push(value.trim());
            value = "";

            if (row.some(cell => cell !== "")) {
                rows.push(row);
            }

            row = [];

        }

        else {

            value += char;

        }

    }

    if (value !== "" || row.length > 0) {

        row.push(value.trim());

        if (row.some(cell => cell !== "")) {
            rows.push(row);
        }

    }

    return rows;
}


/* =========================================================
   EINE KATEGORIE LADEN
========================================================= */

async function loadCategory(categoryKey) {

    const category =
        categories[categoryKey];

    offerList.innerHTML = `
        <div class="loading">
            🐌 Lumaca sucht in ihren Regalen...
        </div>
    `;

    try {

        const url =
            `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(category.sheet)}`;

        const response =
            await fetch(url);

        if (!response.ok) {

            throw new Error(
                `Google Sheet konnte nicht geladen werden (${response.status})`
            );

        }

        const csv =
            await response.text();

        const rows =
            parseCSV(csv);

        displayOffers(rows);

    }

    catch (error) {

        console.error(error);

        offerList.innerHTML = `
            <div class="loading error">

                ⚠️ Lumaca konnte die Angebote
                gerade nicht laden.

                <br><br>

                Bitte später erneut versuchen.

            </div>
        `;
    }
}


/* =========================================================
   ANGEBOTE DARSTELLEN
========================================================= */

function displayOffers(rows) {

    offerList.innerHTML = "";

    if (!rows.length) {

        offerList.innerHTML = `
            <div class="loading">
                📦 Zurzeit sind keine Angebote eingetragen.
            </div>
        `;

        return;
    }

    rows.forEach(row => {

        const item =
            row[0]?.trim();

        const value =
            row[1]?.trim();

        const currency =
            row[2]?.trim();

        if (!item) {
            return;
        }

        const offer =
            document.createElement("article");

        offer.className =
            "offer";

        offer.innerHTML = `

            <div class="offer-name">
                ${escapeHTML(item)}
            </div>

            <div class="offer-trade">

            Tausch gegen

<strong>
    ${escapeHTML(value || "auf Anfrage")}
    ${currency ? escapeHTML(currency) : ""}
</strong>

            </div>

            <div class="offer-info">
                🐌 Bei Lumaca erhältlich
            </div>

        `;

        offerList.appendChild(offer);

    });
}


/* =========================================================
   ALLE KATEGORIEN LADEN
========================================================= */

async function loadAllCategories() {

    const results = [];

    for (const key of Object.keys(categories)) {

        const category =
            categories[key];

        try {

            const url =
                `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(category.sheet)}`;

            const response =
                await fetch(url);

            if (!response.ok) {
                continue;
            }

            const csv =
                await response.text();

            const rows =
                parseCSV(csv);

            rows.forEach(row => {

                const item =
                    row[0]?.trim();

                const value =
                    row[1]?.trim();

                    const currency =
                    row[2]?.trim();

                if (!item) {
                    return;
                }

                results.push({

                    category: key,

                    categoryTitle:
                        category.title,

                    item: item,

                    value:
    value || "auf Anfrage",

currency:
    currency || ""

                });

            });

        }

        catch (error) {

            console.error(
                `Fehler beim Laden von ${category.sheet}:`,
                error
            );

        }

    }

    return results;
}


/* =========================================================
   SUCHERGEBNISSE DARSTELLEN
========================================================= */

function displaySearchResults(results, searchTerm) {

    offerList.innerHTML = "";

    categoryTitle.textContent =
        "🔍 SUCHERGEBNISSE";

    categoryDescription.textContent =
        `Ergebnisse für „${searchTerm}“`;


    if (!results.length) {

        offerList.innerHTML = `

            <div class="loading">

                🔎 Keine passenden Angebote gefunden.

                <br><br>

                Lumaca hat wirklich gründlich gesucht. 🐌

            </div>

        `;

        return;
    }


    results.forEach(result => {

        const offer =
            document.createElement("article");

        offer.className =
            "offer";

        offer.innerHTML = `

            <div class="offer-info">

                ${result.categoryTitle}

            </div>

            <div class="offer-name">

                ${escapeHTML(result.item)}

            </div>

            <div class="offer-trade">

                Tausch gegen

<strong>

    ${escapeHTML(result.value)}
    ${result.currency
        ? escapeHTML(result.currency)
        : ""}

</strong>

            </div>

            <div class="offer-info">

                🐌 Bei Lumaca erhältlich

            </div>

        `;

        offerList.appendChild(offer);

    });

}


/* =========================================================
   SUCHFUNKTION
========================================================= */

async function searchAllCategories(searchTerm) {

    const term =
        searchTerm.trim().toLowerCase();

    if (!term) {
        return;
    }

    categoryPanel.classList.add("open");

    offerList.innerHTML = `

        <div class="loading">

            🔍 Lumaca durchsucht alle Regale...

        </div>

    `;

    const results =
        await loadAllCategories();

    const filtered =
        results.filter(result => {

            return (

                result.item
                    .toLowerCase()
                    .includes(term)

                ||

                result.value
                    .toLowerCase()
                    .includes(term)

            );

        });

    displaySearchResults(
        filtered,
        searchTerm
    );
}


/* =========================================================
   SICHERE HTML-AUSGABE
========================================================= */

function escapeHTML(text) {

    const div =
        document.createElement("div");

    div.textContent =
        text;

    return div.innerHTML;

}


/* =========================================================
   KATEGORIE ÖFFNEN
========================================================= */

function openCategory(categoryKey) {

    const category =
        categories[categoryKey];

    categoryTitle.textContent =
        category.title;

    categoryDescription.textContent =
        "Lumacas aktuelle Tauschangebote";

    categoryPanel.classList.add("open");

    loadCategory(categoryKey);
}


/* =========================================================
   KATEGORIE-BUTTONS
========================================================= */

document
    .querySelector(".hotspot-gemischt")
    .addEventListener("click", () => {

        openCategory("gemischt");

    });


document
    .querySelector(".hotspot-medikamente")
    .addEventListener("click", () => {

        openCategory("medikamente");

    });


document
    .querySelector(".hotspot-fahrzeug")
    .addEventListener("click", () => {

        openCategory("fahrzeug");

    });


document
    .querySelector(".hotspot-waffen")
    .addEventListener("click", () => {

        openCategory("waffen");

    });


/* =========================================================
   SCHLIESSEN
========================================================= */

closeCategory.addEventListener("click", () => {

    categoryPanel.classList.remove("open");

});


/* =========================================================
   ESC = SCHLIESSEN
========================================================= */

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

        categoryPanel.classList.remove("open");

    }

});


/* =========================================================
   SUCHFELD
========================================================= */

searchInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {

        event.preventDefault();

        searchAllCategories(
            searchInput.value
        );

    }

});