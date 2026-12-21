const spinner = document.getElementById("spinner");
const addModelContainer = document.getElementById("addModelContainer");

function setSpinner(isLoading) {
  spinner.classList.toggle("d-none", !isLoading);
}

function addButton(typeButton, route, id) {
  const titleButton = document.getElementById("exampleModalLabel");
  const bodyButton = document.getElementById("exampleModalBody");
  const newButton = document.getElementById("newButton");

  if (typeButton === "marcaDelete") {
    titleButton.textContent = "Confirmar eliminación de marca";
    bodyButton.textContent =
      "¿Estás seguro de que quieres eliminar esta marca?";
    newButton.innerHTML = `
      <button type="button" id="confirmButton" class="btn btn-danger"
              onclick="setDelete('${typeButton}', '${route}', '${id}')">Delete Brand</button>`;
  } else {
    titleButton.textContent = "Confirmar eliminación de modelo";
    bodyButton.textContent =
      "¿Estás seguro de que quieres eliminar este modelo?";
    newButton.innerHTML = `
      <button type="button" id="confirmButton" class="btn btn-danger"
              onclick="setDelete('${typeButton}', '${route}', '${id}')">Delete Model</button>`;
  }
}

async function setDelete(typeButton, route, id) {
  const noCars = document.getElementById("noCars");

  setSpinner(true);

  const response = await fetch(route, { method: "POST" });
  setSpinner(false);

  const data = await response.json();

  if (!response.ok || !data.ok) return;

  if (typeButton === "marcaDelete") {
    window.location.href = "/";
    return;
  }
  const carDelete = document.getElementById(`car-${id}`);
  carDelete.remove();
  if (data.modelsCount === 0) {
    noCars.innerHTML = `No hay vehículos registrados para esta marca (${data.modelsCount})`;
  }

  const modalEl = document.getElementById("exampleModal");
  bootstrap.Modal.getInstance(modalEl)?.hide();
}

async function addNewModel(model) {
  if (!model.brandId || !model.modelId) return;
  const response = await fetch("/newModel.html");
  const newModel = await response.text();

  const html = Mustache.render(newModel, model);
  const doc = new DOMParser().parseFromString(html, "text/html");
  const newNode = doc.body.firstElementChild;

  if (newNode) {
    document.getElementById("carContainer").appendChild(newNode);
  }
}
async function checkData(event, id) {
  event.preventDefault();

  const formData = new FormData(event.target);
  const errorMessage = document.getElementById("error");

  if (errorMessage) {
    errorMessage.innerHTML = "";
    errorMessage.classList.add("d-none");
  }

  setSpinner(true);
  const response = await fetch(`/processData/${id}`, {
    method: "POST",
    body: formData,
  });

  const result = await response.json();
  setSpinner(false);
  if (!response.ok || !result.valid) {
    let message = "";

    if (result.messages) {
      for (const field in result.messages) {
        if (result.messages[field].length > 0) {
          message += result.messages[field].join("<br>") + "<br>";
        }
      }
    } else {
      message = result.error || "Error validating data";
    }

    document.getElementById("resultTitle").textContent = "We have found errors";
    document.getElementById("resultMessage").innerHTML = message;
    bootstrap.Modal.getOrCreateInstance(document.getElementById("successModal")).show();
    return;
  }
  await addNewModel(result.model);

  let previewImg = document.getElementById("imagePreviewImg");
  event.target.reset();
  previewImg.removeAttribute("src");
  previewImg.style.display = "none";
  previewCard.style.display = "flex";
  dropHint.style.display = "block";
  deleteB.classList.add("d-none");
  addModelContainer.classList.add("d-none");
  document.getElementById("resultTitle").textContent = "Success";
  document.getElementById("resultMessage").innerHTML = result.message;
  bootstrap.Modal.getOrCreateInstance(document.getElementById("resultModal")).show();
}

function showForm() {
  addModelContainer.classList.toggle("d-none");
}
