function addButton(typeButton, route) {
  const titleButton = document.getElementById("exampleModalLabel");
  const bodyButton = document.getElementById("exampleModalBody");
  const newButton = document.getElementById("newButton");

  if (typeButton === "marcaDelete") {
    titleButton.textContent = "Confirmar eliminación de marca";
    bodyButton.textContent = "¿Estás seguro de que quieres eliminar esta marca?";
    newButton.innerHTML = `
    <button type="button" id="confirmButton" class="btn btn-danger"
            onclick="setDelete('${route}')">Delete Brand</button>
  `;
  } else if (typeButton === "marcaEdit") {
    titleButton.textContent = "Confirmar edición";
    bodyButton.textContent = "¿Estás seguro de que quieres editarlo?";
  } else if (typeButton === "modelDelete") {
    titleButton.textContent = "Confirmar eliminación de modelo";
    newButton.innerHTML = `
    <button type="button" id="confirmButton" class="btn btn-danger"
            onclick="setDelete('${route}')">Delete Model</button>
  `;
    bodyButton.textContent = "¿Estás seguro de que quieres eliminar este modelo?";
  }else if (typeButton === "modelEdit") {
    titleButton.textContent = "Confirmar edición de modelo";
    bodyButton.textContent = "¿Estás seguro de que quieres editar este modelo?";
  }  
}

async function setDelete(route) {
  try {
    const response = await fetch(route, { method: "POST" });
    const info = await response.json();

      window.location.href = "/";
      alert(info.message);
  } catch (error) {
    console.error("No se pudo completar la acción:", error);
  }
}

function showForm() {
  const modalEl = document.getElementById("exampleModal");
  const label = document.getElementById("exampleModalLabel");
  const modalBody = document.getElementById("modalBody");
  const modalFooter = document.getElementById("modalFooter");
  const tpl = document.getElementById("addModelTemplate");

  if (!modalEl || !label || !modalBody || !tpl) return;

  const dialog = modalEl.querySelector(".modal-dialog");
  if (dialog) {
    dialog.className = "modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable";
  }

  label.textContent = "Model creation section";

  modalBody.innerHTML = "";
  modalBody.appendChild(tpl.content.cloneNode(true));

  if (modalFooter) {
    modalFooter.innerHTML = "";
    modalFooter.classList.add("d-none");
  }

  bootstrap.Modal.getOrCreateInstance(modalEl).show();
}

async function checkData(event) {
  event.preventDefault();

  const formData = new FormData(event.target);

  const response = await fetch("/processData", {
    method: "POST",
    body: formData
  });

  const result = await response.json();

  console.log(result.message);
}