const spinner = document.getElementById("spinner");
const perPage = 6;
let requestsmade = 1;
let isLoading = false;

function setSpinner(isLoading) {
  spinner.classList.toggle("d-none", !isLoading);
}

async function loadMoreBrands() {

  setSpinner(true);

  const skipped = requestsmade * perPage;

  const response = await fetch(`/MoreBrands?skipped=${skipped}`);

  const newBrands = await response.json();

  const divOfBrands = await document.getElementById("Brand_Container");

  for (const brand of newBrands) {
    divOfBrands.innerHTML += `
      <div class="col-12 col-sm-6 col-lg-4">
        <div class="card h-100 text-center border-0 shadow-sm py-4">
          <div class="card-body">
            <img
              src="/uploads/logos/${brand.img}"
              alt="${brand.name}"
              width="48"
              height="48"
              class="mb-3"
            />
            <h3 class="h5">${brand.name}</h3>
            <a class="btn btn-primary mt-2" href="/detalle/${brand._id}">See Vehicles</a>
          </div>
        </div>
      </div>
    `;
  }

  requestsmade++;
  setSpinner(false);
}

window.loadMoreBrands = loadMoreBrands;

// makes the page look if its at the end of it
document.querySelectorAll("[data-infinite-scroll]").forEach((el) => {
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) window[el.dataset.infiniteScroll]();
  }).observe(el);
});
