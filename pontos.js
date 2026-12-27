
const form = document.getElementById("point-form");

const dateInput = document.getElementById("point-date");
const timeInput = document.getElementById("point-time");
const typeInput = document.getElementById("point-type");
const justificationInput = document.getElementById("point-justification");

const photoInput = document.getElementById("point-photo");
const photoPreview = document.getElementById("photo-preview");
const photoContainer = document.getElementById("photo-preview-container");

const pointsList = document.getElementById("points-list");

const pointIdInput = document.getElementById("point-id");
const formTitle = document.getElementById("form-title");
const saveButton = document.getElementById("save-button");
const cancelEditButton = document.getElementById("cancel-edit");

const filterDate = document.getElementById("filter-date");
const filterType = document.getElementById("filter-type");

let points = JSON.parse(localStorage.getItem("pontos")) || [];

let currentPhoto = "";

// =================================
// ARMAZENAMENTO
// =================================

function saveStorage() {

    localStorage.setItem("pontos", JSON.stringify(points));

}

// =================================
// DATA E HORA
// =================================

function formatDate(date) {

    if (!date) return "";

    const [year, month, day] = date.split("-");

    return `${day}/${month}/${year}`;

}

function formatTime(time) {

    if (!time) return "";

    return time.length === 5 ? time + ":00" : time;

}

function getCurrentDate() {

    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}

function getCurrentTime() {

    const now = new Date();

    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");

    return `${hours}:${minutes}:${seconds}`;

}

// =================================
// FOTO
// =================================

photoInput.addEventListener("change", function () {

    const file = this.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("Selecione um arquivo de imagem válido.");
        this.value = "";
        return;
    }

    if (file.size > 10 * 1024 * 1024) {
        alert("A imagem deve ter no máximo 10 MB.");
        this.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = function (event) {

        const image = new Image();

        image.onload = function () {

            const canvas = document.createElement("canvas");

            const maxSize = 1000;

            let width = image.width;
            let height = image.height;

            if (width > maxSize || height > maxSize) {

                const ratio = Math.min(
                    maxSize / width,
                    maxSize / height
                );

                width = Math.round(width * ratio);
                height = Math.round(height * ratio);

            }

            canvas.width = width;
            canvas.height = height;

            const context = canvas.getContext("2d");

            context.drawImage(image, 0, 0, width, height);

            currentPhoto = canvas.toDataURL("image/jpeg", 0.7);

            photoPreview.src = currentPhoto;

            photoContainer.style.display = "flex";

        };

        image.src = event.target.result;

    };

    reader.readAsDataURL(file);

});

// =================================
// REMOVER FOTO
// =================================

document.getElementById("remove-photo").addEventListener("click", function () {

    currentPhoto = "";

    photoInput.value = "";

    photoPreview.src = "";

    photoContainer.style.display = "none";

});

// =================================
// CADASTRAR E EDITAR
// =================================

form.addEventListener("submit", function (event) {

    event.preventDefault();

    const id = pointIdInput.value;

    const point = {

        id: id ? Number(id) : Date.now(),

        date: dateInput.value,

        time: formatTime(timeInput.value),

        type: typeInput.value,

        justification: justificationInput.value.trim(),

        photo: currentPhoto

    };

    if (id) {

        const index = points.findIndex(p => p.id === Number(id));

        if (index !== -1) {

            points[index] = point;

        }

    } else {

        points.push(point);

    }

    saveStorage();

    renderPoints();

    resetForm();

    alert(id ? "Ponto atualizado com sucesso!" : "Ponto cadastrado com sucesso!");

});

// =================================
// LISTAR PONTOS
// =================================

function renderPoints() {

    pointsList.innerHTML = "";

    const selectedDate = filterDate.value;
    const selectedType = filterType.value;

    const filteredPoints = points
        .filter(point => {

            const matchesDate = !selectedDate || point.date === selectedDate;

            const matchesType = !selectedType || point.type === selectedType;

            return matchesDate && matchesType;

        })
        .sort((a, b) => {

            const dateA = `${a.date}T${a.time}`;
            const dateB = `${b.date}T${b.time}`;

            return dateB.localeCompare(dateA);

        });

    if (filteredPoints.length === 0) {

        pointsList.innerHTML = `
            <p class="empty-message">
                Nenhum ponto encontrado.
            </p>
        `;

        return;

    }

    filteredPoints.forEach(point => {

        const card = document.createElement("article");

        card.className = "point-card";

        const title = document.createElement("h3");
        title.textContent = "📌 " + point.type;

        const info = document.createElement("div");
        info.className = "point-info";

        const date = document.createElement("span");
        date.textContent = "📅 Data: " + formatDate(point.date);

        const time = document.createElement("span");
        time.textContent = "🕒 Horário: " + point.time;

        info.append(date, time);

        card.append(title, info);

        if (point.photo) {

            const image = document.createElement("img");

            image.src = point.photo;
            image.alt = "Foto do registro de ponto";
            image.className = "point-photo";

            card.appendChild(image);

        }

        if (point.justification) {

            const justification = document.createElement("p");

            justification.className = "point-justification";

            justification.textContent =
                "📝 Justificativa: " + point.justification;

            card.appendChild(justification);

        }

        const actions = document.createElement("div");

        actions.className = "point-actions";

        const editButton = document.createElement("button");

        editButton.textContent = "✏️ Editar";

        editButton.addEventListener("click", function () {

            editPoint(point.id);

        });

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "🗑️ Excluir";
        deleteButton.className = "delete-button";

        deleteButton.addEventListener("click", function () {

            deletePoint(point.id);

        });

        actions.append(editButton, deleteButton);

        card.appendChild(actions);

        pointsList.appendChild(card);

    });

}

// =================================
// EDITAR PONTO
// =================================

function editPoint(id) {

    const point = points.find(p => p.id === id);

    if (!point) return;

    pointIdInput.value = point.id;

    dateInput.value = point.date;

    timeInput.value = point.time;

    typeInput.value = point.type;

    justificationInput.value = point.justification || "";

    currentPhoto = point.photo || "";

    if (currentPhoto) {

        photoPreview.src = currentPhoto;

        photoContainer.style.display = "flex";

    } else {

        photoContainer.style.display = "none";

        photoPreview.src = "";

    }

    photoInput.value = "";

    formTitle.textContent = "✏️ Editar Registro de Ponto";

    saveButton.textContent = "💾 Atualizar ponto";

    cancelEditButton.hidden = false;

    window.scrollTo({

        top: 0,

        behavior: "smooth"

    });

}

// =================================
// EXCLUIR PONTO
// =================================

function deletePoint(id) {

    const confirmation = confirm(
        "Tem certeza que deseja excluir este registro?"
    );

    if (!confirmation) return;

    points = points.filter(p => p.id !== id);

    saveStorage();

    renderPoints();

    if (Number(pointIdInput.value) === id) {

        resetForm();

    }

}

// =================================
// CANCELAR EDIÇÃO
// =================================

cancelEditButton.addEventListener("click", resetForm);

function resetForm() {

    form.reset();

    pointIdInput.value = "";

    currentPhoto = "";

    photoPreview.src = "";

    photoContainer.style.display = "none";

    formTitle.textContent = "📝 Novo Registro de Ponto";

    saveButton.textContent = "💾 Salvar ponto";

    cancelEditButton.hidden = true;

    setCurrentDateTime();

}

// =================================
// DATA E HORA AUTOMÁTICAS
// =================================

function setCurrentDateTime() {

    dateInput.value = getCurrentDate();

    timeInput.value = getCurrentTime();

}

// =================================
// FILTROS
// =================================

filterDate.addEventListener("change", renderPoints);

filterType.addEventListener("change", renderPoints);

document.getElementById("clear-filters").addEventListener("click", function () {

    filterDate.value = "";

    filterType.value = "";

    renderPoints();

});

// =================================
// INICIALIZAÇÃO
// =================================

setCurrentDateTime();

renderPoints();