function showForm() {
  const container = document.getElementById("showForm");
  const modalElement = document.getElementById("modelCreationModal");
  const modalInstance = bootstrap.Modal.getOrCreateInstance(modalElement);

  modalElement.addEventListener("hidden.bs.modal", () => {
    modalInstance.dispose();
    if (container) {
      container.innerHTML = "";
    }
  }, { once: true });

  modalInstance.show();
}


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


async function checkData(event) {
  event.preventDefault();

  const formData = new FormData(event.target);

  const response = await fetch("/processData", {
    method: "POST",
    body: formData
  });

  const info = await response.json();

  if (info.errorMessage)
    showErrorModal(info.message);
  else
    console.log("hola mundo");
}