export const validateModelData = async (
  carsCollection,
  body,
  brandObjectId,
  modelObjectId = null,
  file = null,
  currentModel = null,
) => {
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

  const errors = {
    valid: true,
    messages: {
      modelDiv: [],
      plateDiv: [],
      kmDiv: [],
      yearDiv: [],
      doorsDiv: [],
      conditionDiv: [],
      engineDiv: [],
      gearboxDiv: [],
      horsePowerDiv: [],
      priceDiv: [],
      origPriceDiv: [],
      discountDiv: [],
      imageDiv: [],
    },
  };

  const hasImage = file || (currentModel && currentModel.image);

  const fields = {
    modelDiv: model,
    plateDiv: plate,
    kmDiv: km,
    yearDiv: year,
    doorsDiv: doors,
    conditionDiv: condition,
    engineDiv: motor,
    gearboxDiv: gearbox,
    horsePowerDiv: horsepower,
    priceDiv: price,
    origPriceDiv: originalPrice,
    discountDiv: discount,
    imageDiv: hasImage,
  };

  for (const field in errors.messages) {
    if (!fields[field] || String(fields[field]).trim() === "") {
      errors.messages[field].push(
        "There are fields left to complete or an image is missing",
      );
      errors.valid = false;
    }
  }

  const modelText = String(model || "").trim();
  const plateText = String(plate || "").trim();
  const yearText = String(year || "").trim();

  if (modelText !== "") {
    const firstLetter = modelText.charAt(0);

    if (firstLetter !== firstLetter.toUpperCase()) {
      errors.messages.modelDiv.push("The model name must start with a capital letter");
      errors.valid = false;
    }
  }

  if (plateText !== "" && plateText.length !== 7) {
    errors.messages.plateDiv.push("The license plate must have 7 characters");
    errors.valid = false;
  }

  if (yearText !== "" && yearText.length !== 4) {
    errors.messages.yearDiv.push("The year must have 4 digits");
    errors.valid = false;
  }

  if (file && !file.mimetype.startsWith("image/")) {
    errors.messages.imageDiv.push("The file must be an image");
    errors.valid = false;
  }

  const brand = await carsCollection.findOne({ _id: brandObjectId });

  if (!brand) {
    errors.messages.modelDiv.push("The brand does not exist");
    errors.valid = false;
    return errors;
  }

  const normalizedModel = modelText.toLowerCase();
  const normalizedPlate = plateText.toLowerCase();
  const currentId = modelObjectId?.toString();

  const isOtherCar = (car) => !currentId || car._id.toString() !== currentId;
  const cars = brand.cars ?? [];

  if (
    normalizedModel !== "" &&
    cars.some(
      (car) => isOtherCar(car) && car.model.toLowerCase() === normalizedModel,
    )
  ) {
    errors.messages.modelDiv.push("This model already exists");
    errors.valid = false;
  }

  if (
    normalizedPlate !== "" &&
    cars.some(
      (car) => isOtherCar(car) && car.plate.toLowerCase() === normalizedPlate,
    )
  ) {
    errors.messages.plateDiv.push("This plate exists");
    errors.valid = false;
  }

  return errors;
};