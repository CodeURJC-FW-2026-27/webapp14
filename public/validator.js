const form = document.getElementById("formCreator");

const isEdit = form.dataset.edit === "true";
const brand = document.getElementById("brand");
const year = document.getElementById("year");
const country = document.getElementById("country");
const stars = Array.from(form.querySelectorAll('input[name="stars"]'));
const description = document.getElementById("description");
const image = document.getElementById("imageFile");
const currentImage = document.getElementById("currentBrandImage");
const segment = document.getElementById("segment");
const button = document.getElementById("send");
const spinner = document.getElementById("spinner");

function error(id, input, message) {
    const div = document.getElementById(id);
    if (!div) {
        return message === "";
    }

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
    const trimmed = brand.value.trim();
    let message = "";

    if (trimmed === "") {
        message = "Enter a brand name.";
    } else if (trimmed[0] !== trimmed[0].toUpperCase()) {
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
    const message = country.value.trim() === "" ? "Enter a country." : "";
    return error("countryDiv", country, message);
}

function checkStars() {
    const message = form.querySelector('input[name="stars"]:checked') ? "" : "Select a rating.";
    return error("ratingDiv", null, message);
}

function checkDescription() {
    const n = description.value.trim().length;
    const message = n < 10 || n > 150 ? "The description must contain between 10 and 150 characters." : "";
    return error("descriptionDiv", description, message);
}

function checkImage() {
    const file = image.files[0];
    let message = "";

    if (!file) {
        if (!(isEdit && currentImage)) {
            message = "Select an image.";
        }
    } else if (!file.type.startsWith("image/")) {
        message = "The file must be an image.";
    }

    return error("imageDiv", image, message);
}

function checkSegment() {
    const message = segment.value === "" ? "Select a segment." : "";
    return error("segmentDiv", segment, message);
}

async function checkName() {
    const currentName = brand.value.trim();
    const originalName = (brand.dataset.originalName || "").trim();

    if (isEdit && currentName.toLowerCase() === originalName.toLowerCase()) {
        return true;
    }

    const res = await fetch("/validateBrandName?name=" + encodeURIComponent(currentName));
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

async function validate(event, url) {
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

    const formData = new FormData(event.target);
    const res = await fetch(url, {
        method: "POST",
        body: formData,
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
        if (data.redirect) {
            window.location.href = data.redirect;
        }
    }, 3000);
}