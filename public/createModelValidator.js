const form = document.getElementById("formCreator");

let model = document.getElementById("inputModel");
let plate = document.getElementById("inputPlate");
let km = document.getElementById("inputKm");
let year = document.getElementById("inputYear");
let doors = document.getElementById("inputDoors");
let condition = document.getElementById("selectCondition");
let engine = document.getElementById("selectMotor");
let gearbox = document.getElementById("selectGearbox");
let horsePower = document.getElementById("inputHorsepower");
let price = document.getElementById("inputPrice");
let origPrice = document.getElementById("inputOriginalPrice");
let discount = document.getElementById("inputDiscount");
let image = document.getElementById("imageFile");

function error(id, input, message) {
    const div = document.getElementById(id);
    if (!div) return message === "";
    div.innerHTML = "";

    if (input && !Array.isArray(input)) {
        input.classList.toggle("isInvalid", message !== "");
    }

    if (message !== "") {
        div.innerHTML = `<p class="text-danger small mt-1">${message}</p>`;
    }

    return message === "";
}

function isNumeric(val) {
    if (String(val).trim() === "") return false;
    return !Number.isNaN(Number(val)) && Number.isFinite(Number(val));
}

function isStrictNumber(val, { allowDecimal = true, allowNegative = false } = {}) {
    const str = String(val).trim();
    if (str === "" || !isNumeric(str)) return false;
    const regex = allowDecimal
        ? (allowNegative ? /^-?\d+(\.\d+)?$/ : /^\d+(\.\d+)?$/)
        : (allowNegative ? /^-?\d+$/ : /^\d+$/);
    return regex.test(str);
}

function checkModel() {
    let message = "";

    if (model.value.trim() === "") {
        message = "Enter a model name.";
        return error("modelDiv", model, message);
    } else if (model.value.trim()[0] !== model.value.trim()[0].toUpperCase()) {
        message = "The model name must start with a capital letter.";
        return error("modelDiv", model, message);
    }

    return error("modelDiv", model, "");
}

function checkPlate() {
    let message = "";

    if (plate.value.trim() === "") {
        message = "Enter a license plate.";
        return error("plateDiv", plate, message);
    } else if (plate.value.trim().length !== 7) {
        message = "The license plate must have 7 characters.";
        return error("plateDiv", plate, message);
    }

    return error("plateDiv", plate, "");
}

function checkKm() {
    let message = "";

    if (km.value.trim() === "") {
        message = "Enter the kilometers.";
        return error("kmDiv", km, message);
    } else if (!isStrictNumber(km.value, { allowDecimal: false, allowNegative: false })) {
        message = "Enter a valid number for kilometers.";
        return error("kmDiv", km, message);
    }

    return error("kmDiv", km, "");
}

function checkYear() {
    let message = "";

    if (year.value === "") {
        message = "Enter the year.";
        return error("yearDiv", year, message);
    } else if (!isStrictNumber(year.value, { allowDecimal: false, allowNegative: false }) || year.value.length !== 4) {
        message = "The year must have 4 digits.";
        return error("yearDiv", year, message);
    }

    return error("yearDiv", year, "");
}

function checkDoors() {
    let message = "";

    if (doors.value === "") {
        message = "Enter the number of doors.";
        return error("doorsDiv", doors, message);
    } else if (!isStrictNumber(doors.value, { allowDecimal: false, allowNegative: false })) {
        message = "Enter a valid number of doors.";
        return error("doorsDiv", doors, message);
    }

    return error("doorsDiv", doors, "");
}

function checkCondition() {
    let message = "";

    if (condition.selectedIndex === 0) {
        message = "Select the vehicle condition.";
        return error("conditionDiv", condition, message);
    }

    return error("conditionDiv", condition, "");
}

function checkEngine() {
    let message = "";

    if (engine.selectedIndex === 0) {
        message = "Select an engine type.";
        return error("engineDiv", engine, message);
    }

    return error("engineDiv", engine, "");
}

function checkGearbox() {
    let message = "";

    if (gearbox.selectedIndex === 0) {
        message = "Select a gearbox.";
        return error("gearboxDiv", gearbox, message);
    }

    return error("gearboxDiv", gearbox, "");
}

function checkHorsePower() {
    let message = "";

    if (horsePower.value === "") {
        message = "Enter the horsepower.";
        return error("horsePowerDiv", horsePower, message);
    } else if (!isStrictNumber(horsePower.value, { allowDecimal: false, allowNegative: false })) {
        message = "Enter a valid number for horsepower.";
        return error("horsePowerDiv", horsePower, message);
    }

    return error("horsePowerDiv", horsePower, "");
}

function checkPrice() {
    let message = "";

    if (price.value.trim() === "") {
        message = "Enter the price.";
        return error("priceDiv", price, message);
    } else if (!isStrictNumber(price.value, { allowDecimal: true, allowNegative: false })) {
        message = "Enter a valid number for the price.";
        return error("priceDiv", price, message);
    }

    return error("priceDiv", price, "");
}

function checkOrigPrice() {
    let message = "";

    if (origPrice.value.trim() === "") {
        message = "Enter the original price.";
        return error("origPriceDiv", origPrice, message);
    } else if (!isStrictNumber(origPrice.value, { allowDecimal: true, allowNegative: false })) {
        message = "Enter a valid number for the original price.";
        return error("origPriceDiv", origPrice, message);
    }

    return error("origPriceDiv", origPrice, "");
}

function checkDiscount() {
    let message = "";

    if (discount.value.trim() === "") {
        message = "Enter the discount.";
        return error("discountDiv", discount, message);
    } else if (!isStrictNumber(discount.value, { allowDecimal: true, allowNegative: false })) {
        message = "Enter a valid number for the discount.";
        return error("discountDiv", discount, message);
    }

    return error("discountDiv", discount, "");
}

function checkImage() {
    let file = image?.files?.[0];
    let message = "";

    if (!file) {
        message = "Select an image.";
    } else if (!file.type.startsWith("image/")) {
        message = "The file must be an image.";
    }

    return error("imageDiv", image, message);
}

function checkForm() {
    let valid = true;

    if (!checkModel()) valid = false;
    if (!checkPlate()) valid = false;
    if (!checkKm()) valid = false;
    if (!checkYear()) valid = false;
    if (!checkDoors()) valid = false;
    if (!checkCondition()) valid = false;
    if (!checkEngine()) valid = false;
    if (!checkGearbox()) valid = false;
    if (!checkHorsePower()) valid = false;
    if (!checkPrice()) valid = false;
    if (!checkOrigPrice()) valid = false;
    if (!checkDiscount()) valid = false;
    if (!checkImage()) valid = false;

    return valid;
}

if (form && form.dataset.edit !== "true") {
    form.addEventListener("submit", (event) => {
        if (!checkForm()) {
            event.preventDefault();
            event.stopImmediatePropagation();
        }
    }, true);
}