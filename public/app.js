let triggerButton = null;
let currentDeleteAction = null;

async function showModal(id, model, type) {
  const routes = {
    brand: {
      info: `/detalle?id=${id}`,
      action: `/detalle/${id}/delete`
    },
    model: {
      info: `/detalle?id=${id}&model=${model}`,
      action: `/detalle/${id}/model/${model}/delete`
    }
  };

  const route = routes[type];
  if (!route) {
    console.error(`Tipo de borrado desconocido: ${type}`);
    return;
  }

  currentDeleteAction = route.action;

  const response = await fetch(route.info);
  const data = await response.json();

  document.getElementById("modalBody").innerHTML = `<p>${data.message}</p>`;
  bootstrap.Modal.getOrCreateInstance(document.getElementById("exampleModal")).show();
}

document.addEventListener("DOMContentLoaded", () => {
  const exampleModal = document.getElementById("exampleModal");
  if (exampleModal) {
    exampleModal.addEventListener("hide.bs.modal", () => {
      if (triggerButton) triggerButton.focus();
      else document.activeElement?.blur();
    });
  }
});

function showErrorModal(message) {
  const errorBody = document.getElementById("errorModalBody");
  if (errorBody) {
    errorBody.textContent = message || "Ha ocurrido un error.";
  }

  const modalElement = document.getElementById("errorModal");
  if (modalElement) {
    bootstrap.Modal.getOrCreateInstance(modalElement).show();
  }
}

  document.getElementById("errorModalText").textContent = message;

  const modalElement = document.getElementById("errorModal");
  const modalInstance = bootstrap.Modal.getOrCreateInstance(modalElement);

  modalElement.addEventListener("hidden.bs.modal", () => {
    modalInstance.dispose();
    errorContainer.innerHTML = "";
  }, { once: true });

  modalInstance.show();
}

function showDeletedModal(message) {
  const modalBody = document.getElementById("deletedModalBody");
  if (modalBody) {
    modalBody.textContent = message || "Borrado completado correctamente.";
  }

  const deletedModalEl = document.getElementById("deletedModal");
  if (deletedModalEl) {
    bootstrap.Modal.getOrCreateInstance(deletedModalEl).show();
  }
}



async function setDelete(event) {
  event.preventDefault();

  if (!currentDeleteAction) return;

  const confirmModalEl = document.getElementById("exampleModal");
  const confirmModal = bootstrap.Modal.getInstance(confirmModalEl);
  if (confirmModal) {
    confirmModal.hide();
  }

  const form = new FormData(event.target);

  const response = await fetch(currentDeleteAction, {
    method: "POST",
    body: new URLSearchParams(form)
  });

  const info = await response.json();
  
    showDeletedModal(info.message);
}