import { carsCollection } from "./db.js";
import { ObjectId } from "mongodb";

export const nameValidator = async (nameNew, excludeId = null) => {
    const query = { name: { $regex: new RegExp(`^${nameNew}$`, "i") } };

    // Si se pasa un excludeId (en edición), ignoramos la propia marca para que no de conflicto consigo misma
    if (excludeId) {
        query._id = { $ne: new ObjectId(excludeId) };
    }
    
    return await CarsCollection.findOne(query);
};


export const validateBrandData = async (body, file, currentBrand = null) => {
    const { bName, bCountry, bYear, segment, stars, bDescription } = body;
    const errors = {
        valid: true,
        messages: {
            nameDiv: [],
            yearDiv: [],
            countryDiv: [],
            ratingDiv: [],
            descriptionDiv: [],
            imageDiv: [],
            segmentDiv: []
        }
    };
    // Si es edición, la imagen es válida si se sube una nueva O si ya existe una previa en la base de datos
    const hasImage = file || (currentBrand && currentBrand.img);

    const fields = {
        nameDiv: bName,
        countryDiv: bCountry,
        yearDiv: bYear,
        segmentDiv: segment,
        ratingDiv: stars,
        descriptionDiv: bDescription,
        imageDiv: hasImage
    };






    for (const field in errors.messages) {
        if (!fields[field]) {
            if (!errors.messages[field].includes("There are fields left to complete or an image is missing")) {
                errors.messages[field].push("There are fields left to complete or an image is missing");
            }
            errors.valid = false;
        } else {
            errors.messages[field] = errors.messages[field].filter(
                message => message !== "There are fields left to complete or an image is missing"
            );
        }

    }



    const nameNew = (bName || "").trim();
    const excludeId = currentBrand ? currentBrand._id : null;

    const nameExists = await nameValidator(nameNew, excludeId);
    if (nameExists) {
        if (!errors.messages.nameDiv.includes("This name exists")) {
            errors.messages.nameDiv.push("This name exists");

        }

        errors.valid = false;
    } else {
        errors.messages.nameDiv = errors.messages.nameDiv.filter(
            message => message !== "This name exists");
    }

    const firstLetter = nameNew.charAt(0);
    if (firstLetter !== firstLetter.toUpperCase()) {
        if (!errors.messages.nameDiv.includes("The brand name must start with a capital letter")) {
            errors.messages.nameDiv.push("The brand name must start with a capital letter")
        }

        errors.valid = false;

    } else {
        errors.messages.nameDiv = errors.messages.nameDiv.filter(
            message => message !== "The brand name must start with a capital letter");
    }

    const descriptionLength = bDescription.trim().length;
    if (descriptionLength < 10 || descriptionLength > 150) {
        if (!errors.messages.descriptionDiv.includes("The description must contain at least 10 characters and fewer than 151")) {
            errors.messages.descriptionDiv.push("The description must contain at least 10 characters and fewer than 151");
        }
        errors.valid = false;
    } else {
        errors.messages.descriptionDiv = errors.messages.descriptionDiv.filter(
            message => message !== "The description must contain at least 10 characters and fewer than 151");
    }

    const date = new Date(bYear);
    const today = new Date();

    if (!bYear || isNaN(date.getTime()) || date > today) {
        errors.messages.yearDiv.push("Enter a valid date.");
        errors.valid = false;
    }
    return errors;
};