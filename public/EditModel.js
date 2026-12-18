function editModel(brandId, modelId) {
  const card = document.getElementById(`car-${modelId}`);
  const editBtn = document.getElementById(`editModelBtn-${modelId}`);
  if (!card || !editBtn) return;

  // Make regular editable text elements editable inline
  const camposEditables = card.getElementsByClassName("editable");
  for (const campo of camposEditables) {
    campo.contentEditable = "true";
    campo.classList.add("border", "border-warning", "px-1", "rounded");
  }

  // Replace .editable-select elements with <select> dropdowns
  for (const element of [...card.getElementsByClassName("editable-select")]) {
    const current = element.textContent.trim().toLowerCase();
    const select = document.createElement("select");
    select.className =
      "editable-select form-select form-select-sm d-inline-block w-auto";
    select.dataset.field = element.dataset.field;
    select.dataset.options = element.dataset.options || "";

    // Add each comma-separated option and keep the current value selected
    for (const raw of element.dataset.options.split(",")) {
      const label = raw.trim();
      if (!label) continue;
      select.add(
        new Option(label, label, false, label.toLowerCase() === current),
      );
    }
    console.log(select);
    element.replaceWith(select);
  }

  // Switch button to Save mode
  editBtn.innerHTML = `<i class="fas fa-save me-1"></i> Save changes`;
  editBtn.classList.replace("btn-warning", "btn-success");
  editBtn.classList.replace("text-dark", "text-white");
  editBtn.setAttribute("onclick", `updateModel('${brandId}', '${modelId}')`);

  camposEditables[0]?.focus();
}

function getEditableValue(node) {
  if (
    node.tagName === "SELECT" ||
    node.tagName === "INPUT" ||
    node.tagName === "TEXTAREA"
  ) {
    return (node.value || "").trim();
  }
  return (node.textContent || "").replace(/\s+/g, " ").trim();
}

async function updateModel(brandId, modelId) {
  const card = document.getElementById(`car-${modelId}`);
  const editBtn = document.getElementById(`editModelBtn-${modelId}`);
  if (!card || !editBtn) return;

  const camposEditables = card.getElementsByClassName("editable");
  const selectsEditables = card.getElementsByClassName("editable-select");
  const updatedData = {};

  // Recoger valores de elementos editables regulares
  for (const campo of camposEditables) {
    if (!campo.dataset.field) continue;
    updatedData[campo.dataset.field] = getEditableValue(campo);
  }

  // Recoger valores de los <select>
  for (const selectItem of selectsEditables) {
    if (!selectItem.dataset.field) continue;
    updatedData[selectItem.dataset.field] = getEditableValue(selectItem);
  }

  const previousBtnHtml = editBtn.innerHTML;
  editBtn.disabled = true;
  editBtn.innerHTML = `<i class="fas fa-spinner fa-spin me-1"></i> Saving...`;

  try {
    const response = await fetch(`/detalle/${brandId}/model/${modelId}/edit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updatedData),
    });

    const rawText = await response.text();
    let data = {};
    try {
      data = rawText ? JSON.parse(rawText) : {};
    } catch {
      throw new Error(
        `Respuesta no JSON (${response.status}): ${rawText.slice(0, 120)}`,
      );
    }

    if (!response.ok || data.error) {
      alert(data.error || `Error HTTP ${response.status}`);
      editBtn.innerHTML = previousBtnHtml;
      return;
    }

    // Desactivar edición inline en campos regulares
    for (const campo of camposEditables) {
      campo.contentEditable = "false";
      campo.classList.remove("border", "border-warning", "px-1", "rounded");
    }

    // Convertir <select> de vuelta a <span>
    for (const selectItem of [...selectsEditables]) {
      if (selectItem.tagName !== "SELECT") continue;

      const span = document.createElement("span");
      span.className = "editable-select";
      span.dataset.field = selectItem.dataset.field;
      span.dataset.options = selectItem.dataset.options || "";
      span.textContent = selectItem.value;
      selectItem.replaceWith(span);
    }

    // Restaurar botón a modo Edit
    editBtn.innerHTML = `<i class="fas fa-edit me-1"></i> Edit`;
    editBtn.classList.replace("btn-success", "btn-warning");
    editBtn.classList.replace("text-white", "text-dark");
    editBtn.setAttribute("onclick", `editModel('${brandId}', '${modelId}')`);
  } catch (err) {
    console.error("Error al guardar:", err);
    alert("Error al guardar los cambios.");
    editBtn.innerHTML = previousBtnHtml;
  } finally {
    editBtn.disabled = false;
  }
}
