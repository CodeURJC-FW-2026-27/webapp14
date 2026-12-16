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
  console.log(data);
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
  if (!response.ok || !result.ok) {
    if (errorMessage) {
      errorMessage.innerHTML = result.error || "Error al validar los datos";
      errorMessage.classList.remove("d-none");
    }
    return;
  }
  await addNewModel(result.model);
  event.target.reset();
  addModelContainer.classList.add("d-none");
}


function showForm() {
  addModelContainer.classList.toggle("d-none");
}

function editModel(brandId, modelId) {
  const card = document.getElementById(`car-${modelId}`);
  const editBtn = document.getElementById(`editModelBtn-${modelId}`);
  if (!card || !editBtn) return;

  const camposEditables = card.getElementsByClassName("editable");

  for (const campo of camposEditables) {
    campo.contentEditable = "true";
    campo.classList.add("border", "border-warning", "px-1", "rounded");
  }

  editBtn.innerHTML = `<i class="fas fa-save me-1"></i> Save changes`;
  editBtn.classList.replace("btn-warning", "btn-success");
  editBtn.classList.replace("text-dark", "text-white");
  editBtn.setAttribute("onclick", `updateModel('${brandId}', '${modelId}')`);

  if (camposEditables[0]) {
    camposEditables[0].focus();
  }
}

async function updateModel(brandId, modelId) {
  const card = document.getElementById(`car-${modelId}`);
  const editBtn = document.getElementById(`editModelBtn-${modelId}`);
  if (!card || !editBtn) return;

  const camposEditables = card.getElementsByClassName("editable");
  const payload = {};

  for (const campo of camposEditables) {
    const key = campo.dataset.field;
    if (key) {
      payload[key] = campo.textContent.trim();
    }
  }

  editBtn.disabled = true;
  editBtn.innerHTML = `<i class="fas fa-spinner fa-spin me-1"></i> Saving...`;

  try {
    const response = await fetch(`/detalle/${brandId}/model/${modelId}/edit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok || data.error) {
      alert(data.error || `Error HTTP ${response.status}`);
      editBtn.innerHTML = `<i class="fas fa-save me-1"></i> Save changes`;
      return;
    }

    for (const campo of camposEditables) {
      campo.contentEditable = "false";
      campo.classList.remove("border", "border-warning", "px-1", "rounded");
    }

    editBtn.innerHTML = `<i class="fas fa-edit me-1"></i> Edit`;
    editBtn.classList.replace("btn-success", "btn-warning");
    editBtn.classList.replace("text-white", "text-dark");
    editBtn.setAttribute("onclick", `editModel('${brandId}', '${modelId}')`);
  } catch (err) {
    console.error("Error al guardar:", err);
    alert("Error al guardar los cambios.");
    editBtn.innerHTML = `<i class="fas fa-save me-1"></i> Save changes`;
  } finally {
    editBtn.disabled = false;
  }
}