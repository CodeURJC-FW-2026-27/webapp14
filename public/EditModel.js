function setEditButtonState(btn, mode, brandId, modelId) {
  const isSave = mode === "save";
  btn.innerHTML = isSave
    ? `<i class="fas fa-save me-1"></i> Save changes`
    : `<i class="fas fa-edit me-1"></i> Edit`;

  btn.classList.toggle("btn-warning", !isSave);
  btn.classList.toggle("text-dark", !isSave);
  btn.classList.toggle("btn-success", isSave);
  btn.classList.toggle("text-white", isSave);
  btn.onclick = () => (isSave ? updateModel(brandId, modelId) : editModel(brandId, modelId));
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

function collectModelData(card) {
  const data = {};

  for (const campo of card.querySelectorAll(".editable[data-field]")) {
    data[campo.dataset.field] = (campo.textContent || "").replace(/\s+/g, " ").trim();
  }

  for (const select of card.querySelectorAll("select.editable-select[data-field]")) {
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
    select.className = "editable-select form-select form-select-sm d-inline-block w-auto";
    select.dataset.field = el.dataset.field || "";
    select.dataset.options = el.dataset.options || "";

    for (const raw of select.dataset.options.split(",")) {
      const label = raw.trim();
      if (label) {
        select.add(new Option(label, label, false, label.toLowerCase() === current));
      }
    }

    el.replaceWith(select);
  }

  setEditButtonState(editBtn, "save", brandId, modelId);
  card.querySelector(".editable")?.focus();
}

async function updateModel(brandId, modelId) {
  const card = document.getElementById(`car-${modelId}`);
  const editBtn = document.getElementById(`editModelBtn-${modelId}`);
  if (!card || !editBtn) return;

  const updatedData = collectModelData(card);
  const previousBtnHtml = editBtn.innerHTML;

  editBtn.disabled = true;
  editBtn.innerHTML = `<i class="fas fa-spinner fa-spin me-1"></i> Saving...`;

  try {
    const response = await fetch(`/detalle/${brandId}/model/${modelId}/edit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updatedData),
    });

    const rawText = await response.text();
    let data = {};
    if (rawText) {
      try {
        data = JSON.parse(rawText);
      } catch {
        throw new Error(`Respuesta no JSON (${response.status}): ${rawText.slice(0, 120)}`);
      }
    }

    if (!response.ok || data.error) {
      throw new Error(data.error || `Error HTTP ${response.status}`);
    }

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
    alert(err.message || "Error al guardar los cambios.");
    editBtn.innerHTML = previousBtnHtml;
  } finally {
    editBtn.disabled = false;
  }
}