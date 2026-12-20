import { carsCollection } from "./db.js";
import { ObjectId } from "mongodb";
import { validateBrandData } from "./brandValidator.js";
import { validateModelData } from "./modelValidator.js";

export async function setBrandUpdate(brandId, body, file) {
  if (!ObjectId.isValid(brandId)) return { redirect: "/" };

  const currentBrand = await carsCollection.findOne({
    _id: new ObjectId(brandId),
  });
  if (!currentBrand) return { redirect: "/" };

  const validationError = await validateBrandData(body, file, currentBrand);
  if (!validationError.valid) return { error: validationError };

  const updatedBrand = {
    name: (body.bName || "").trim(),
    country: (body.bCountry || "").trim(),
    year: (body.bYear || "").trim().split("-").reverse().join("-"),
    rating: body.stars,
    segment: body.segment,
    description: (body.bDescription || "").trim(),
    img: file ? file.filename : currentBrand.img,
  };

  await carsCollection.updateOne(
    { _id: new ObjectId(brandId) },
    { $set: updatedBrand },
  );

  return {
    message: "The brand has been edited",
    name: updatedBrand.name,
    id: brandId,
  };
}

// Función de actualización renombrada a setUpdate para el modelo (o marca)
export async function setModelUpdate(brandId, modelId, body, file) {
  if (!body || typeof body !== "object") {
    return { error: "No se recibieron datos para actualizar" };
  }
  const brandObjectId = new ObjectId(brandId);
  const modelObjectId = new ObjectId(modelId);

  // 1. Buscar la marca y el modelo actual
  const brand = await carsCollection.findOne({ _id: brandObjectId });
  if (!brand) {
    return { redirect: "/" };
  }

  const currentModel = (brand.cars || []).find(
    (car) => car._id.toString() === modelId,
  );

  // 2. Ejecutar las validaciones centralizadas
  const errors = await validateModelData(
    carsCollection,
    body,
    brandObjectId,
    modelObjectId,
    file,
    currentModel,
  );

  if (!errors.valid) {
    let message = "";

    for (const field in errors.messages) {
      if (errors.messages[field].length > 0) {
        message += errors.messages[field].join(" ") + " ";
      }
    }

    return { error: message };
  }

  // 3. Preparar los datos actualizados
  const newModelName = body.model.trim();

  const updatedModel = {
    "cars.$.model": newModelName,
    "cars.$.plate": body.plate.trim(),
    "cars.$.km": body.km,
    "cars.$.year": body.year,
    "cars.$.doors": body.doors,
    "cars.$.condition": body.condition,
    "cars.$.motor": body.motor,
    "cars.$.gearbox": body.gearbox,
    "cars.$.horsepower": body.horsepower,
    "cars.$.financingOptions": body.financingOptions || "no",
    "cars.$.price": body.price,
    "cars.$.originalPrice": body.originalPrice,
    "cars.$.discount": body.discount,
    "cars.$.image": file
      ? file.filename
      : currentModel
        ? currentModel.image
        : "",
  };
  // 4. Actualizar en la base de datos
  const updateResult = await carsCollection.updateOne(
    {
      _id: brandObjectId,
      "cars._id": modelObjectId,
    },
    {
      $set: updatedModel,
    },
  );
  // 5. Retornar los datos para el render de éxito
  return {
    message: `The model ${brand.name} ${newModelName} has been edited`,
    name: brand.name,
    id: brandId,
  };
}

export async function setBrandDelete(brandId) {
  const brand = await carsCollection.findOne({ _id: new ObjectId(brandId) });

  await carsCollection.deleteOne({ _id: new ObjectId(brandId) });

  return {
    message: `The brand ${brand} has been deleted.`,
    deletedOk: true,
  };
}

export async function modelDelete(brandId, modelId) {
  const brand = await carsCollection.findOne({
    _id: new ObjectId(brandId),
  });

  if (!brand) {
    return { redirect: "/" };
  }

  await carsCollection.updateOne(
    { _id: new ObjectId(brandId) },
    { $pull: { cars: { _id: new ObjectId(modelId) } } },
  );

  return {
    message: `The model ${brand.name} has been deleted`,
    name: brand.name,
    id: brandId,
    modelsCount: brand.cars.length,
  };
}
