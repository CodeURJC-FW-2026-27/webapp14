
function setEditableimage(carId) {
  const editableimage = document.getElementById(`imagecar-${carId}`);
  editableimage.innerHTML += `
   <input type="file" class="form-control" id="imageFile" name="image" accept="image/*">

              <div id="formImagePreviewBox" class="mt-3 p-3 rounded border border-secondary bg-black bg-opacity-25">
                <div class="row g-3">
                  <div class="col-12">
                    <p class="text-white small text-uppercase fw-bold mb-2">
                      New Image
                    </p>

                    <div id="imagePreview" class="d-flex justify-content-center align-items-center bg-dark rounded"
                      style="min-height: 190px;">
                      <img id="imagePreviewImg" class="img-fluid rounded"
                        style="max-height: 190px; object-fit: contain; display: none;" alt="New image preview">

                      <p id="dropHint" class="text-secondary mb-0">
                        Drag an image here
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div id="imageDiv" class="mt-2"></div>

              <div class="d-grid d-md-flex justify-content-md-end mt-2">
                <button type="button" class="btn btn-danger d-none" id="deleteImage">
                  Delete Image
                </button>
              </div>`;

  showImageChange();
}

function finishEditableImage(carId, savedImageUrl = "") {
  const editableimage = document.getElementById(`imagecar-${carId}`);
  if (!editableimage) return;

  const mainImg = editableimage.querySelector("img.card-img-top");
  const fileInput = editableimage.querySelector("#imageFile");
  const file = fileInput && fileInput.files ? fileInput.files[0] : null;

  if (mainImg && savedImageUrl) {
    mainImg.src = savedImageUrl;
  } else if (mainImg && file && file.type.startsWith("image/")) {
    mainImg.src = URL.createObjectURL(file);
    mainImg.alt = file.name;
  }

  if (fileInput) {
    fileInput.remove();
  }

  const box = editableimage.querySelector("#formImagePreviewBox");
  if (box) box.remove();

  const imageDiv = editableimage.querySelector("#imageDiv");
  if (imageDiv) imageDiv.remove();

  const deleteBtn = editableimage.querySelector("#deleteImage");
  if (deleteBtn) {
    deleteBtn.parentElement ? deleteBtn.parentElement.remove() : deleteBtn.remove();
  }
}

function setEditButtonState(btn, mode, brandId, modelId) {
  const isSave = mode === "save";
  btn.innerHTML = isSave
    ? `<i class="fas fa-save me-1"></i> Save changes`
    : `<i class="fas fa-edit me-1"></i> Edit`;

  btn.classList.toggle("btn-warning", !isSave);
  btn.classList.toggle("text-dark", !isSave);
  btn.classList.toggle("btn-success", isSave);
  btn.classList.toggle("text-white", isSave);
  btn.onclick = () =>
    isSave ? updateModel(brandId, modelId) : editModel(brandId, modelId);
}

function toggleTextFields(card, enabled) {
  for (const campo of card.querySelectorAll(".editable")) {
    campo.contentEditable = String(enabled);
    campo.classList.toggle("border", enabled);
    campo.classList.toggle("border-warning", enabled);
    campo.classList.toggle("px-1", enabled);
    campo.classList.toggle("rounded", enabled);
  }
}
card.oninput = null;
function collectModelData(card) {
  const data = {};

  for (const campo of card.querySelectorAll(".editable[data-field]")) {
    data[campo.dataset.field] = (campo.textContent || "")
      .replace(/\s+/g, " ")
      .trim();
  }

  for (const select of card.querySelectorAll(
    "select.editable-select[data-field]",
  )) {
    data[select.dataset.field] = (select.value || "").trim();
  }

  return data;
}

function editModel(brandId, modelId) {
  const card = document.getElementById(`car-${modelId}`);
  const editBtn = document.getElementById(`editModelBtn-${modelId}`);
  if (!card || !editBtn) return;

  toggleTextFields(card, true);

  for (const el of card.querySelectorAll("span.editable-select")) {
    const current = el.textContent.trim().toLowerCase();
    const select = document.createElement("select");
    select.className =
      "editable-select form-select form-select-sm d-inline-block w-auto";
    select.dataset.field = el.dataset.field || "";
    select.dataset.options = el.dataset.options || "";

    for (const raw of select.dataset.options.split(",")) {
      const label = raw.trim();
      if (label) {
        select.add(
          new Option(label, label, false, label.toLowerCase() === current),
        );
      }
    }

    el.replaceWith(select);
  }
  card.oninput = () => validationsCard(card);
  setEditableimage(modelId);
  setEditButtonState(editBtn, "save", brandId, modelId);
  card.querySelector(".editable")?.focus();
}

async function updateModel(brandId, modelId) {
  const card = document.getElementById(`car-${modelId}`);
  const editBtn = document.getElementById(`editModelBtn-${modelId}`);
  if (!card || !editBtn) return;

  const updatedData = collectModelData(card);
  for (const div of card.querySelectorAll(".field-error")) {
    div.remove();
  }

  const errorsFound = checkModelData(updatedData);
  let hasErrors = false;

  for (const field in errorsFound) {
    showFieldError(card, field, errorsFound[field]);
    hasErrors = true;
  }

  const fileInput = card.querySelector("#imageFile");
  const selectedFile = fileInput?.files?.[0];

  if (selectedFile && !selectedFile.type.startsWith("image/")) {
    showFieldError(card, "model", "The selected file must be an image.");
    hasErrors = true;
  }

  if (hasErrors) {
    return;
  }

  const previousBtnHtml = editBtn.innerHTML;

  editBtn.disabled = true;
  editBtn.innerHTML = `<i class="fas fa-spinner fa-spin me-1"></i> Saving...`;

  try {
    const formData = new FormData();

    for (const key in updatedData) {
      formData.append(key, updatedData[key]);
    }

    if (selectedFile) {
      formData.append("image", selectedFile);
    }

    const response = await fetch(`/detalle/${brandId}/model/${modelId}/edit`, {
      method: "POST",
      body: formData,
    });

    const rawText = await response.text();
    let data = {};
    if (rawText) {
      try {
        data = JSON.parse(rawText);
      } catch {
        throw new Error(
          `Respuesta no JSON (${response.status}): ${rawText.slice(0, 120)}`,
        );
      }
    }

    if (!response.ok || data.error) {
      throw new Error(data.error || `Error HTTP ${response.status}`);
    }

    finishEditableImage(modelId, data.imageUrl || "");

    toggleTextFields(card, false);

    for (const select of card.querySelectorAll("select.editable-select")) {
      const span = document.createElement("span");
      span.className = "editable-select";
      span.dataset.field = select.dataset.field || "";
      span.dataset.options = select.dataset.options || "";
      span.textContent = select.value;
      select.replaceWith(span);
    }

    setEditButtonState(editBtn, "edit", brandId, modelId);
  } catch (err) {
    console.error("Error al guardar:", err);
    document.getElementById("resultTitle").textContent = "We have found errors";
    document.getElementById("resultMessage").innerHTML =
      err.message || "Error saving changes.";
    bootstrap.Modal.getOrCreateInstance(
      document.getElementById("successModal"),
    ).show();
    editBtn.innerHTML = previousBtnHtml;
  } finally {
    editBtn.disabled = false;
  }
}

function checkModelData(data) {
  const errors = {};
  const integerReg = /^[0-9]+$/;
  const decimalReg = /^[0-9]+(\.[0-9]+)?$/;

  if (data.model === "") {
    errors.model = "Enter a model name";
  } else if (data.model[0] !== data.model[0].toUpperCase()) {
    errors.model = "The model name must start with a capital letter";
  }

  if (data.plate === "") {
    errors.plate = "Enter a license plate";
  } else if (data.plate.length !== 7) {
    errors.plate = "The license plate must have 7 characters";
  }

  if (data.km === "") {
    errors.km = "Enter the kilometers";
  } else if (!integerReg.test(data.km)) {
    errors.km = "Enter a valid number for kilometers";
  }

  if (data.year === "") {
    errors.year = "Enter the year";
  } else if (!integerReg.test(data.year) || data.year.length !== 4) {
    errors.year = "The year must have 4 digits";
  }

  if (data.doors === "") {
    errors.doors = "Enter the number of doors";
  } else if (!integerReg.test(data.doors)) {
    errors.doors = "Enter a valid number of doors";
  }

  if (data.condition === "") {
    errors.condition = "Choose the car condition";
  }

  if (data.motor === "") {
    errors.motor = "Choose an engine";
  }

  if (data.gearbox === "") {
    errors.gearbox = "Choose an gearbox";
  }

  if (data.horsepower === "") {
    errors.horsepower = "Enter the horsepower";
  } else if (!integerReg.test(data.horsepower)) {
    errors.horsepower = "Enter a valid number for horsepower";
  }

  if (data.price === "") {
    errors.price = "Enter the price";
  } else if (!decimalReg.test(data.price)) {
    errors.price = "Enter a valid number for the price";
  }

  if (data.originalPrice === "") {
    errors.originalPrice = "Enter the original price";
  } else if (!decimalReg.test(data.originalPrice)) {
    errors.originalPrice = "Enter a valid number for the original price";
  }

  if (data.discount === "") {
    errors.discount = "Enter the discount";
  } else if (!decimalReg.test(data.discount)) {
    errors.discount = "Enter a valid number for the discount";
  }

  return errors;
}

function validationsCard(card) {
  for (const div of card.querySelectorAll(".field-error")) {
    div.remove();
  }

  const errorsFound = checkModelData(collectModelData(card));

  for (const field in errorsFound) {
    showFieldError(card, field, errorsFound[field]);
  }
}
function showFieldError(card, field, message) {
  const input = card.querySelector(`[data-field="${field}"]`);
  let parent = input.parentElement;

  if (field === "discount") {
    parent = parent.parentElement;
  }

  const div = document.createElement("div");
  div.className = "field-error text-danger small w-100";
  div.textContent = message;

  parent.appendChild(div);
}
