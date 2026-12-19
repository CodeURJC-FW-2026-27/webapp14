import { carsCollection } from "./db.js";
import { ObjectId } from "mongodb";

export const nameValidator = async (nameNew, excludeId = null) => {
  const query = { name: { $regex: new RegExp(`^${nameNew}$`, "i") } };

  // Si se pasa un excludeId (en edición), ignoramos la propia marca para que no dé conflicto consigo misma
  if (excludeId) {
    query._id = { $ne: new ObjectId(excludeId) };
  }

  return await carsCollection.findOne(query);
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
      segmentDiv: [],
    },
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
    imageDiv: hasImage,
  };

  for (const field in errors.messages) {
    if (!fields[field]) {
      if (
        !errors.messages[field].includes(
          "There are fields left to complete or an image is missing",
        )
      ) {
        errors.messages[field].push(
          "There are fields left to complete or an image is missing",
        );
      }
      errors.valid = false;
    } else {
      errors.messages[field] = errors.messages[field].filter(
        (message) =>
          message !==
          "There are fields left to complete or an image is missing",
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
      (message) => message !== "This name exists",
    );
  }

  const firstLetter = nameNew.charAt(0);
  if (nameNew && firstLetter !== firstLetter.toUpperCase()) {
    if (
      !errors.messages.nameDiv.includes(
        "The brand name must start with a capital letter",
      )
    ) {
      errors.messages.nameDiv.push(
        "The brand name must start with a capital letter",
      );
    }
    errors.valid = false;
  } else {
    errors.messages.nameDiv = errors.messages.nameDiv.filter(
      (message) => message !== "The brand name must start with a capital letter",
    );
  }

  const descriptionLength = (bDescription || "").trim().length;
  if (descriptionLength < 10 || descriptionLength > 150) {
    if (
      !errors.messages.descriptionDiv.includes(
        "The description must contain at least 10 characters and fewer than 151",
      )
    ) {
      errors.messages.descriptionDiv.push(
        "The description must contain at least 10 characters and fewer than 151",
      );
    }
    errors.valid = false;
  } else {
    errors.messages.descriptionDiv = errors.messages.descriptionDiv.filter(
      (message) =>
        message !==
        "The description must contain at least 10 characters and fewer than 151",
    );
  }

  const date = new Date(bYear);
  const today = new Date();

  if (!bYear || isNaN(date.getTime()) || date > today) {
    errors.messages.yearDiv.push("Enter a valid date.");
    errors.valid = false;
  }

  return errors;
};

export const validateModelData = async (
  carsCollection,
  body,
  brandObjectId,
  modelObjectId = null,
  file = null,
  currentModel = null,
) => {
  // **We take all the data so its easier to work with**
  const {
    model,
    plate,
    km,
    year,
    doors,
    condition,
    motor,
    gearbox,
    horsepower,
    price,
    originalPrice,
    discount,
  } = body;

  // **We look if the user has uploaded a new image if not it keep the old one**
  const hasImage = file || (currentModel && currentModel.image);

  // **We look if any parameter is undefined, if is then message**
  if (
    !model ||
    !plate ||
    !km ||
    !year ||
    !doors ||
    !condition ||
    !motor ||
    !gearbox ||
    !horsepower ||
    !price ||
    !originalPrice ||
    !discount ||
    !hasImage
  ) {
    return "There are fields left to complete or an image is missing";
  }

  // **We look if the plate is the correct length**
  if (plate.trim().length !== 7) {
    return "The license plate must have 7 characters.";
  }

  // **We look if the year is the correct length**
  if (String(year).trim().length !== 4) {
    return "The year must have 4 digits.";
  }

  // **We take the first letter and see if  its capital letter**
  const firstLetter = model.trim().charAt(0);

  if (firstLetter !== firstLetter.toUpperCase()) {
    return "The model name must start with a capital letter.";
  }

  // **We look is the brand exists in the db, if not message**
  const brand = await carsCollection.findOne({ _id: brandObjectId });

  if (!brand) {
    return "The brand does not exist.";
  }

 //**It takes out spaces and takes away capital leters from model ,car plate and id of model**
  const normalizedModel = model.trim().toLowerCase();
  const normalizedPlate = plate.trim().toLowerCase();
  const currentId = modelObjectId?.toString();

  // Gets the brand's cars (or []) and skips the current car when checking duplicates
  const isOtherCar = (car) => !currentId || car._id.toString() !== currentId;
  const cars = brand.cars ?? [];

  // We  check is there is other car  with the same model (name)
  if (
    cars.some(
      (car) => isOtherCar(car) && car.model.toLowerCase() === normalizedModel,
    )
  ) {
    return "This model already exists.";
  }

  // We  check is there is other car with the same car plate
  if (
    cars.some(
      (car) => isOtherCar(car) && car.plate.toLowerCase() === normalizedPlate,
    )
  ) {
    return "Another model already uses this license plate.";
  }

  // if all is correct then we give back null
  return null;
};
