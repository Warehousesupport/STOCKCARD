const params = new URLSearchParams(window.location.search);
const binParam = params.get("bin");

const loading = document.getElementById("loading");
const stockCard = document.getElementById("stockCard");
const errorBox = document.getElementById("error");

const binElement = document.getElementById("bin");
const lastUpdateElement = document.getElementById("lastUpdate");
const materialList = document.getElementById("materialList");

async function loadStockCard() {

    try {

        // 1. Validasi parameter BIN
        if (!binParam || !binParam.trim()) {
            throw new Error("Parameter BIN tidak ditemukan di URL.");
        }

        // 2. Pastikan elemen HTML tersedia
        if (!loading || !stockCard || !errorBox ||
            !binElement || !materialList) {
            throw new Error("Elemen HTML Stock Card tidak lengkap.");
        }

        // 3. Baca data.json tanpa membuat objek URL
        const dataUrl = "./data.json?t=" + Date.now();

        const response = await fetch(dataUrl, {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error(
                `Gagal membaca data.json. HTTP ${response.status}`
            );
        }

        // 4. Baca JSON
        let data;

        try {
            data = await response.json();
        } catch (jsonError) {
            throw new Error("Format data.json tidak valid: " +
                jsonError.message);
        }

        // 5. Validasi struktur database
        if (!data || typeof data.bins !== "object" ||
            data.bins === null || Array.isArray(data.bins)) {
            throw new Error("Properti bins tidak valid.");
        }

        // 6. Cari BIN
        const binKey = String(binParam).trim();
        const binData = data.bins[binKey];

        if (!binData) {
            throw new Error(
                `BIN ${binKey} tidak ditemukan dalam database.`
            );
        }

        if (!Array.isArray(binData.materials)) {
            throw new Error(
                `Materials BIN ${binKey} tidak valid.`
            );
        }

        // 7. Tampilkan informasi BIN
        binElement.textContent = binKey;

        if (lastUpdateElement) {
            lastUpdateElement.textContent =
                binData.lastUpdate || data.generated || "-";
        }

        // 8. Tampilkan material
        const fragment = document.createDocumentFragment();

        binData.materials.forEach((item, index) => {

            const row = document.createElement("tr");

            const values = [
                index + 1,
                item.category,
                item.material,
                item.description,
                item.qty,
                item.uom
            ];

            values.forEach(value => {

                const cell = document.createElement("td");

                cell.textContent =
                    value === null || value === undefined
                        ? ""
                        : String(value);

                row.appendChild(cell);
            });

            fragment.appendChild(row);
        });

        materialList.replaceChildren(fragment);

        // 9. Tampilkan Stock Card
        loading.style.display = "none";
        errorBox.style.display = "none";
        stockCard.style.display = "block";

        console.log("Stock Card berhasil dibaca:", binKey);

    } catch (err) {

        console.error("Stock Card error:", err);

        showError(
            "Gagal membaca data Stock Card: " + err.message
        );
    }
}

function showError(message) {

    if (loading) {
        loading.style.display = "none";
    }

    if (stockCard) {
        stockCard.style.display = "none";
    }

    if (errorBox) {

        const paragraph = errorBox.querySelector("p");

        if (paragraph) {
            paragraph.textContent = message;
        } else {
            errorBox.textContent = message;
        }

        errorBox.style.display = "block";
    }
}

loadStockCard();
