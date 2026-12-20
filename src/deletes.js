import { carsCollection } from "./db.js";
import { ObjectId } from "mongodb";

export async function setBrandDelete(brandId) {
  const brand = await carsCollection.findOne({ _id: new ObjectId(brandId)});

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
