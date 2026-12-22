import { ObjectId } from "mongodb";
import { dbCollection } from "./db.js";

export async function getEditModelData(brandId, modelId) {

  const cap = (str = "") => str.slice(0, 1).toUpperCase() + str.slice(1);

  const brand = await dbCollection.findOne({ _id: new ObjectId(brandId) });

  const model = (brand.cars || []).find(
    (car) => car._id.toString() === modelId,
  );

  if (!model) {
    return { redirect: `/detalle/${brandId}` };
  }

  return {
    brandId: brand._id.toString(),
    modelId: model._id.toString(),

    ...model,

    [`condition${cap(model.condition)}`]: true,
    [`motor${cap(model.motor)}`]: true,
    [`gearbox${cap(model.gearbox)}`]: true,
  };
}
