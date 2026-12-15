const spinner = document.getElementById("spinner");
const addModelContainer = document.getElementById("addModelContainer");


function setSpinner(isLoading){
  spinner.classList.toggle("d-none", !isLoading);
};

function renderCars(cars = []) {
  const carContainer = document.getElementById("carContainer");
  carContainer.innerHTML = "";

  if (cars.length === 0) {
    carContainer.innerHTML = `<h2 class="text-white-500 text-center w-20 p-5 rounded-sm">No se encontraron modelos</h2>`;
    return;
  }

  for (const car of cars) {
    carContainer.innerHTML += `
    <div class="col-12 col-md-6 col-lg-4" id="car-${car.modelId}">
      <div class="card bg-dark text-white border-secondary h-100 shadow-sm">
        <img src="/uploads/img/${car.image}" class="card-img-top"
             alt="${car.model}" style="height: 200px; object-fit: cover" />
        <div class="card-body">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <h4 class="h5 card-title mb-0">${car.model}</h4>
            <span class="badge bg-info text-dark">${car.year}</span>
          </div>
          <p class="text-white-50 small mb-2">
            Plate: <strong>${car.plate}</strong>
          </p>
          <div class="mb-3">
            <h1 class="h5 text-white mb-0" style="font-size: x-large">
              <strong>${car.price}</strong>
            </h1>
            <span class="discount">${car.originalPrice}</span>
            <span class="small bg-warning badge">-${car.discount}%</span>
          </div>
          <div class="mb-3">
            <span class="badge bg-info">${car.condition}</span>
            <span class="badge bg-primary">Financing options: ${car.financingOptions}</span>
          </div>
          <ul class="list-unstyled small text-white-50 mb-0">
            <li class="mb-1"><i class="fas fa-tachometer-alt me-2 text-white"></i><strong>Km:</strong> ${car.km}</li>
            <li class="mb-1"><i class="fas fa-bolt me-2 text-white"></i><strong>Horsepower:</strong> ${car.horsepower}</li>
            <li class="mb-1"><i class="fas fa-gas-pump me-2 text-white"></i><strong>Motor:</strong> ${car.motor}</li>
            <li class="mb-1"><i class="fas fa-cog me-2 text-white"></i><strong>Gearbox:</strong> ${car.gearbox}</li>
            <li class="mb-1"><i class="fas fa-door-closed me-2 text-white"></i><strong>Doors:</strong> ${car.doors}</li>
          </ul>
        </div>
        <div class="card-footer border-secondary bg-transparent d-flex justify-content-between">
          <button type="button" data-bs-toggle="modal" data-bs-target="#exampleModal"
                  onclick="addButton('modelDelete', '/detalle/${car.brandId}/model/${car.modelId}/delete', '${car.modelId}')"
                  class="btn btn-sm btn-outline-danger">
            <i class="fas fa-trash"></i>
          </button>
          <a href="/detalle/${car.brandId}/model/${car.modelId}/edit"
             class="btn btn-sm btn-warning text-dark fw-bold">
            <i class="fas fa-edit me-1"></i> Edit
          </a>
        </div>
      </div>
    </div>`;
  }
}

async function loadBrand() {
  const brandId = window.location.pathname.split("/")[2];
  const response = await fetch(`/api/detalle/${brandId}`);
  if (!response.ok) {
    window.location.href = "/";
    return;
  }
  const brand = await response.json();
  renderCars(brand.cars);
}

function addButton(typeButton, route, id) {
  const titleButton = document.getElementById("exampleModalLabel");
  const bodyButton = document.getElementById("exampleModalBody");
  const newButton = document.getElementById("newButton");

  if (typeButton === "marcaDelete") {
    titleButton.textContent = "Confirmar eliminación de marca";
    bodyButton.textContent = "¿Estás seguro de que quieres eliminar esta marca?";
    newButton.innerHTML = `
      <button type="button" id="confirmButton" class="btn btn-danger"
              onclick="setDelete('${typeButton}', '${route}', '${id}')">Delete Brand</button>`;
  } else {
    titleButton.textContent = "Confirmar eliminación de modelo";
    bodyButton.textContent = "¿Estás seguro de que quieres eliminar este modelo?";
    newButton.innerHTML = `
      <button type="button" id="confirmButton" class="btn btn-danger"
              onclick="setDelete('${typeButton}', '${route}', '${id}')">Delete Model</button>`;
  }
}

async function setDelete(typeButton, route, id) {
  console.log("Hola");
  document.getElementById(`car-${id}`)?.remove();

  const carContainer = document.getElementById("carContainer");
  if (!carContainer.querySelector("[id^='car-']")) {
    carContainer.innerHTML = `<h2 class="text-white-500 text-center w-20 p-5 rounded-sm">No se encontraron modelos</h2>`;
  }
  setSpinner(true);
  const response = await fetch(route, { method: "POST" });
  const data = await response.json();

  if (!response.ok) {
    console.error(data.error || "No se pudo eliminar");
    return;
  }

  if (typeButton === "marcaDelete") {
    window.location.href = "/";
    return;
  }
  setSpinner(false);
  document.getElementById(`car-${id}`)?.remove();

  const modalEl = document.getElementById("exampleModal");
  bootstrap.Modal.getInstance(modalEl)?.hide();
}

function addModel() {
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

  const brandId = window.location.pathname.split("/")[2];
  const formData = new FormData(event.target);
  const errorBox = document.getElementById("formErrorAlert");

  if (errorBox) {
    errorBox.classList.add("d-none");
    errorBox.textContent = "";
  }

  setSpinner(true);

  try {
    const response = await fetch(`/processData?brandId=${encodeURIComponent(brandId)}`, {
      method: "POST",
      body: formData,
    });

    const result = await response.json();

    if (!response.ok || !result.ok) {
      if (errorBox) {
        errorBox.textContent = result.error || "Error al validar los datos";
        errorBox.classList.remove("d-none");
      }
      return;
    }

    document.getElementById("addModelContainer").innerHTML = "";
    await loadBrand();
  } catch (err) {
    if (errorBox) {
      errorBox.textContent = err.message || "No se pudo conectar con el servidor";
      errorBox.classList.remove("d-none");
    }
  } finally {
    setSpinner(false);
  }
}
function showForm() {
  const addModelContainer = document.getElementById("addModelContainer");
  addModelContainer.innerHTML = `
<div class="position-fixed top-0 start-0 w-100 h-100 d-flex overflow-auto p-3"
     style="background: rgba(0, 0, 0, 0.6); z-index: 1050;">
  <div class="card bg-dark border-secondary text-white m-auto p-4 w-100 shadow-lg"
       style="max-width: 1100px;">
    <h2 class="text-white text-center mb-4">Model Creation Section</h2>
    <div id="formErrorAlert" class="alert alert-danger d-none" role="alert"></div>

    <form onsubmit="checkData(event)" id="formCreator" enctype="multipart/form-data">
      <div class="row g-3">
        <div class="col-12 col-md-6">
          <div class="mb-3">
            <label for="inputModel" class="form-label text-white">Model Name</label>
            <input type="text" name="model" class="form-control" id="inputModel" placeholder="Name of model" />
          </div>
        </div>
        <div class="col-12 col-md-6">
          <div class="mb-3">
            <label for="inputPlate" class="form-label text-white">Plate</label>
            <input type="text" minlength="7" maxlength="7" name="plate" class="form-control" id="inputPlate"
              placeholder="Plate" />
          </div>
        </div>
      </div>

      <div class="row g-3">
        <div class="col-12 col-md-3">
          <div class="mb-3">
            <label for="inputKm" class="form-label text-white">Kilometers</label>
            <input type="number" name="km" class="form-control" id="inputKm" placeholder="Km" />
          </div>
        </div>
        <div class="col-12 col-md-3">
          <div class="mb-3">
            <label for="inputYear" class="form-label text-white">Year</label>
            <input type="number" min="1800" max="2026" step="1" name="year" class="form-control" id="inputYear"
              placeholder="Year of model" />
          </div>
        </div>
        <div class="col-12 col-md-3">
          <div class="mb-3">
            <label for="inputDoors" class="form-label text-white">Doors</label>
            <input type="number" name="doors" class="form-control" id="inputDoors" placeholder="Number of doors" />
          </div>
        </div>
        <div class="col-12 col-md-3">
          <div class="mb-3">
            <label for="selectCondition" class="form-label text-white">Condition</label>
            <select class="form-select" id="selectCondition" name="condition">
              <option selected disabled>Car's condition</option>
              <option value="poor">In poor condition</option>
              <option value="preowned">Pre-owned</option>
              <option value="new">New</option>
            </select>
          </div>
        </div>
      </div>

      <div class="row g-3">
        <div class="col-12 col-md-3">
          <div class="mb-3">
            <label for="selectMotor" class="form-label text-white">Engine Type</label>
            <select class="form-select" id="selectMotor" name="motor">
              <option selected disabled>Engine type</option>
              <option value="diesel">Diesel</option>
              <option value="petrol">Gasoline</option>
              <option value="hybrid">Hybrid</option>
              <option value="electric">Electric</option>
            </select>
          </div>
        </div>
        <div class="col-12 col-md-3">
          <div class="mb-3">
            <label for="selectGearbox" class="form-label text-white">Gearbox</label>
            <select class="form-select" id="selectGearbox" name="gearbox">
              <option selected disabled>Gearbox</option>
              <option value="manual">Manual</option>
              <option value="automatic">Automatic</option>
            </select>
          </div>
        </div>
        <div class="col-12 col-md-3">
          <div class="mb-3">
            <label for="inputHorsepower" class="form-label text-white">Horsepower</label>
            <input type="number" name="horsepower" class="form-control" id="inputHorsepower" placeholder="Horsepower" />
          </div>
        </div>
        <div class="col-12 col-md-3 d-flex align-items-center">
          <div class="form-check mt-3">
            <input class="form-check-input" type="checkbox" value="yes" id="checkFinancing" name="financingOptions" />
            <label class="form-check-label text-white" for="checkFinancing">
              Financing available
            </label>
          </div>
        </div>
      </div>

      <div class="row g-3">
        <div class="col-12 col-md-3">
          <div class="mb-3">
            <label for="inputPrice" class="form-label text-white">Price</label>
            <input type="text" name="price" class="form-control" id="inputPrice" placeholder="Price" />
          </div>
        </div>
        <div class="col-12 col-md-3">
          <div class="mb-3">
            <label for="inputOriginalPrice" class="form-label text-white">Original Price</label>
            <input type="text" name="originalPrice" class="form-control" id="inputOriginalPrice"
              placeholder="Original Price" />
          </div>
        </div>
        <div class="col-12 col-md-3">
          <div class="mb-3">
            <label for="inputDiscount" class="form-label text-white">Discount</label>
            <input type="text" name="discount" class="form-control" id="inputDiscount" placeholder="Discount" />
          </div>
        </div>
        <div class="col-12 col-md-3">
          <div class="mb-3">
            <label for="inputImage" class="form-label text-white">Vehicle Image</label>
            <input type="file" name="image" class="form-control" id="inputImage" />
          </div>
        </div>
      </div>

      <div class="d-flex justify-content-center gap-3 mt-4">
        <button type="button" class="btn btn-secondary" id="cancel"
                onclick="document.getElementById('addModelContainer').innerHTML = ''">
          CANCEL
        </button>
        <button type="submit" class="btn btn-primary">
          CREATE
        </button>
      </div>
    </form>
  </div>
</div>`;
}

document.addEventListener("DOMContentLoaded", loadBrand);