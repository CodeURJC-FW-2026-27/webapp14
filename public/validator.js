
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
             return error("nameDiv", brand, message);
        } else if (brand.value.trim()[0] !== brand.value.trim()[0].toUpperCase()) {
            message = "The brand name must start with a capital letter.";
             return error("nameDiv", brand, message);
        }
        return error("nameDiv", brand, "");
       
    }

    function checkYear() {
        let message = "";

        if (year.value === "") {
            message = "Enter a foundation date.";
             return error("yearDiv", year, message);
        } else if (year.value > new Date().toISOString().slice(0, 10)) {
            message = "The date cannot be in the future.";
             return error("yearDiv", year, message);
        }
        return error("yearDiv", year, "");
       
    }

    function checkCountry() {
        let expReg = /^[^0-9]+$/
        if (country.value.trim() === "") {
            let message = "Enter a country";
            return error("countryDiv", country, message);
        }
        if (expReg.test(country.value.trim()) === false) {
            let message = "The country cannot contain numbers";
            return error("countryDiv", country, message);
        }
        return error("countryDiv", country, "");

    }

    function checkStars() {
        let message = form.querySelector('input[name="stars"]:checked') ? "" : "Select a rating.";
        return error("ratingDiv", null, message);
    }

    function checkDescription() {
        let descText = description.value.trim().length;
        if (description.value.trim() === "") {
            let message = "Enter a descripcion";
            return error("descriptionDiv", description, message);
        }
        if (descText > 150 || descText < 10) {
            let message = "The description must contain between 10 and 150 characters"
            return error("descriptionDiv", description, message);
        }
       return error("descriptionDiv", description, "");

    }

    function checkImage() {
        let file = image.files[0];
        let message = "";
        const photo = document.getElementById("imagePreview");

        if (!file) {
            message = "Select an image.";
            return error("imageDiv", image, message);
        } else if (!file.type.startsWith("image/")) {
            message = "The file must be an image.";
            return error("imageDiv", image, message);
        }
        photo.innerHTML = "";
        const img = document.createElement("img");
         let deleteB = document.getElementById("deleteImage");
         deleteB.classList.remove("d-none");
        img.src = URL.createObjectURL(image.files[0]);
        img.classList.add("img-fluid", "rounded");
        img.id = "imagePre";
        img.style.maxHeight = "190px";
        img.style.maxWidth = "100%";
        img.style.objectFit = "contain";

        photo.appendChild(img);
        return error("imageDiv", image, "");
       

    }

    function checkSegment() {
        if (segment.value === "") {
            let message = "Select a segment";
            return error("segmentDiv", segment, message);
        }
        return error("segmentDiv", segment, "");

    }

    async function checkName() {
        const res = await fetch("/validateBrandName?name=" + brand.value.trim());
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

function removeImage() {
    let deleteB = document.getElementById("deleteImage");
    let imageUpload = document.getElementById("imagePre");
        deleteB.classList.add("d-none");
        image.value = "";
        imageUpload.src = "";
   
 }

}
 