let currentConfig = null;

function showModal(id, model, type) {
  const types = {
    brand: {
      title: "Borrar marca",
      infoUrl: `/detalle?id=${id}&type=brand`,
      deleteUrl: `/detalle/${id}/delete`,
      text: "¿Estás seguro de que quieres borrar esta marca y todos sus modelos?",
      onSuccess: () => {
        window.location.href = "/";
      }
    },
    model: {
      title: "Borrar modelo",
      infoUrl: `/detalle?id=${id}&model=${model}&type=model`,
      deleteUrl: `/detalle/${id}/model/${model}/delete`,
      text: "¿Estás seguro de que quieres borrar este modelo?",
      onSuccess: () => {
        window.location.reload();
      }
    }
  };

  currentConfig = types[type];
  if (!currentConfig) return;

  const modalShow = document.getElementById("exampleModal");
  const title = document.getElementById("exampleModalLabel");
  const modalBody = document.getElementById("modalBody");
  const modalFooter = document.getElementById("modalFooter");

  const dialog = modalShow?.querySelector(".modal-dialog");
  if (dialog) {
    dialog.className = "modal-dialog";
  }

  if (title) {
    title.textContent = currentConfig.title;
  }

  if (modalBody) {
    modalBody.innerHTML = `<p class="mb-0">${currentConfig.text}</p>`;
  }

  if (modalFooter) {
    modalFooter.classList.remove("d-none");
    modalFooter.innerHTML = `
      <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
      <button type="button" class="btn btn-danger" id="modalConfirmBtn" onclick="setDelete()">Delete</button>
    `;
  }

  bootstrap.Modal.getOrCreateInstance(modalShow).show();
}

async function setDelete() {
  if (!currentConfig) return;

  const modalBody = document.getElementById("modalBody");
  const modalInstance = bootstrap.Modal.getOrCreateInstance(document.getElementById("exampleModal"));

  const deleteResponse = await fetch(currentConfig.deleteUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    }
  });

  const result = await deleteResponse.json();

  if (result.deletedOk === false) {
    if (modalBody) {
      modalBody.innerHTML = `<p class="text-danger mb-0">${result.message}</p>`;
    }
    return;
  }

  modalInstance.hide();
  currentConfig.onSuccess(result);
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