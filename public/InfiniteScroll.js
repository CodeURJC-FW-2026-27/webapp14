
const perPage = 6;
let requestsmade = 1;
let isLoading = false;

async function loadMoreBrands(){
    // Stop if a request is already running
  if (isLoading) return;
  isLoading = true;

const skipped = requestsmade * perPage;

const response = await fetch(`/MoreBrands?skipped=${skipped}`);

const newBrands = await response.json();

console.log("Datos recibidos del servidor:", newBrands);

const rendered = newBrands.map(brand => `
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
    `).join('');

const divOfBrands = await document.getElementById("Brand_Container");

divOfBrands.innerHTML += rendered;

requestsmade++;
isLoading = false;

}; 

window.loadMoreBrands = loadMoreBrands;

// makes the page look if its at the end of it
document.querySelectorAll('[data-infinite-scroll]').forEach(el => {
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) window[el.dataset.infiniteScroll]();
  }).observe(el);
});