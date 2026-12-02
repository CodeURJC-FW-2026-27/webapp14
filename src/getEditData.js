import { ObjectId } from "mongodb";
import { db } from "./db.js";

export async function getEditModelData(brandId, modelId) {
  const carsCollection = db.collection("cars");

  // **It makes all words start  with captital leter**
  const cap = (str = "") => str.slice(0, 1).toUpperCase() + str.slice(1);

  // **We look if the brandId is valid one, if not redirect**
  if (!ObjectId.isValid(brandId)) {
    return { redirect: "/" };
  }

  // **Looks for brand, if not redirect**
  const brand = await carsCollection.findOne({ _id: new ObjectId(brandId) });

  if (!brand) {
    return { redirect: "/" };
  }

  // **Looks and for model in all the aray, if not redirect to detail**
  const model = (brand.cars || []).find(
    (car) => car._id.toString() === modelId,
  );

  if (!model) {
    return { redirect: `/detalle/${brandId}` };
  }

  // **We return all the data that the edit will need to load**
  return {
    // ids
    brandId: brand._id.toString(),
    modelId: model._id.toString(),

    //gives model, plate, km, year, doors, price, etc. automaticaly
    ...model,

    //We give this as "flags" so the form put them atomaticaly
    [`condition${cap(model.condition)}`]: true,
    [`motor${cap(model.motor)}`]: true,
    [`gearbox${cap(model.gearbox)}`]: true,
    hasFinancing: model.financingOptions === "yes",
  };
}
