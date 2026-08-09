/* =========================================================
   LUMACAS KRÄMERLADEN
   Google-Sheets-Anbindung
========================================================= */


const SHEET_ID =
    "1AsvviNy7NELHZwp3o9E3q1P0tKh3NSDySjS8fUlHSMU";


/* =========================================================
   GOOGLE-SHEET TABS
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
   HTML ELEMENTE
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
   DATEN AUS GOOGLE SHEETS LADEN
========================================================= */

async function loadCategory(categoryKey) {

    const category =
        categories[categoryKey];


    const url =
        `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(category.sheet)}`;


    offerList.innerHTML = `
        <div class="loading">
            🐌 Lumaca sucht in ihren Regalen...
        </div>
    `;


    try {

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
   SICHERE HTML AUSGABE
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
   BUTTONS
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
   KATEGORIE SCHLIESSEN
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
   Suchfunktion bauen wir als Nächstes.
========================================================= */

searchInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {

        event.preventDefault();

        console.log(
            "Suche nach:",
            searchInput.value
        );

    }

});