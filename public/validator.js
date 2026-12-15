const form = document.getElementById("formCreator");

if (form && form.dataset.edit !== "true") {
    const brand = document.getElementById("brand");
    const year = document.getElementById("year");
    const country = document.getElementById("country");
    const stars = Array.from(form.querySelectorAll('input[name="stars"]'));
    const description = document.getElementById("description");
    const image = document.getElementById("imageFile");
    const segment = document.getElementById("segment");
    const button = document.getElementById("send");
    const spinner = document.getElementById("spinner");

    function error(id, input, message) {
        const div = document.getElementById(id);
        div.innerHTML = "";

        if (input && !Array.isArray(input)) {
            input.classList.toggle("isInvalid", message !== "");
        }

        if (message !== "") {
            div.innerHTML = `<p class="text-danger small mt-1">${message}</p>`;
        }

        return message === "";
    }

    function checkBrand() {
        let message = "";

        if (brand.value.trim() === "") {
            message = "Enter a brand name.";
        } else if (brand.value.trim()[0] !== brand.value.trim()[0].toUpperCase()) {
            message = "The brand name must start with a capital letter.";
        }

        return error("nameDiv", brand, message);
    }

    function checkYear() {
        let message = "";

        if (year.value === "") {
            message = "Enter a foundation date.";
        } else if (year.value > new Date().toISOString().slice(0, 10)) {
            message = "The date cannot be in the future.";
        }

        return error("yearDiv", year, message);
    }

    function checkCountry() {
        let message = country.value.trim() === "" ? "Enter a country." : "";
        return error("countryDiv", country, message);
    }

    function checkStars() {
        let message = form.querySelector('input[name="stars"]:checked') ? "" : "Select a rating.";
        return error("ratingDiv", null, message);
    }

    function checkDescription() {
        let n = description.value.trim().length;
        let message = n < 10 || n > 150 ? "The description must contain between 10 and 150 characters." : "";
        return error("descriptionDiv", description, message);
    }

    function checkImage() {
        let file = image.files[0];
        let message = "";

        if (!file) {
            message = "Select an image.";
        } else if (!file.type.startsWith("image/")) {
            message = "The file must be an image.";
        }

        return error("imageDiv", image, message);
    }

    function checkSegment() {
        let message = segment.value === "" ? "Select a segment." : "";
        return error("segmentDiv", segment, message);
    }

    async function checkName() {
        const res = await fetch("/validateBrandName?name=" + encodeURIComponent(brand.value.trim()));
        const data = await res.json();

        if (data.exists) {
            error("nameDiv", brand, "This name already exists.");
            return false;
        }

        return true;
    }

    brand.addEventListener("input", checkBrand);

    brand.addEventListener("blur", async () => {
        if (checkBrand()) {
            await checkName();
        }
    });

    year.addEventListener("change", checkYear);
    country.addEventListener("input", checkCountry);
    stars.forEach(star => star.addEventListener("change", checkStars));
    description.addEventListener("input", checkDescription);
    image.addEventListener("change", checkImage);
    segment.addEventListener("change", checkSegment);

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        let valid = true;

        if (!checkBrand()) valid = false;
        if (!checkYear()) valid = false;
        if (!checkCountry()) valid = false;
        if (!checkStars()) valid = false;
        if (!checkDescription()) valid = false;
        if (!checkImage()) valid = false;
        if (!checkSegment()) valid = false;

        if (!valid) return;

        button.disabled = true;
        spinner.classList.remove("d-none");

        const nameOk = await checkName();

        if (!nameOk) {
            button.disabled = false;
            spinner.classList.add("d-none");
            return;
        }

        const res = await fetch(form.action, {
            method: "POST",
            body: new FormData(form),
            headers: {
                "Accept": "application/json"
            }
        });

        const data = await res.json();

        if (!res.ok || !data.valid) {
            button.disabled = false;
            spinner.classList.add("d-none");

            let message = "";

            for (const field in data.messages) {
                if (data.messages[field].length > 0) {
                    message += data.messages[field].join("<br>") + "<br>";
                }
            }

            document.getElementById("errorMessage").innerHTML = message;

            bootstrap.Modal.getOrCreateInstance(
                document.getElementById("errorModal")
            ).show();

            return;
        }

        setTimeout(() => {
            window.location.href = data.redirect;
        }, 3000);
    });
}