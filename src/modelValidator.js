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
