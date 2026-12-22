import fs from "node:fs/promises";
import { ObjectId } from "mongodb";
import { dbCollection } from "./db.js";

const DATA_FOLDER = "./views/data";
const UPLOADS_FOLDER = "./public/uploads";
let data_carBrand = "data_brand.json"; 
let data_cardetail = "data_car.json"; 


async function parseJsonFile(jsonFilePath) {
  let dataString = await fs.readFile(DATA_FOLDER + "/" + jsonFilePath, "utf8");
  return JSON.parse(dataString);
}

export async function cargarJson() {

  await fs.rm(UPLOADS_FOLDER, { recursive: true, force: true });
  await fs.mkdir(UPLOADS_FOLDER, { recursive: true });
  await fs.cp(DATA_FOLDER + "/logos", UPLOADS_FOLDER + "/logos", { recursive: true });
  await fs.cp(DATA_FOLDER + "/img", UPLOADS_FOLDER + "/img", { recursive: true });


  let brands = await parseJsonFile(data_carBrand);
  let cars = await parseJsonFile(data_cardetail);


  await dbCollection.deleteMany({});


  for (let brand of brands) {
    brand.cars = [];
    brand._id = new ObjectId(); 

    for (let car of cars) {
      if (brand.name.toLowerCase() === car.brand.toLowerCase()) {
        car._id = new ObjectId();
        brand.cars.push(car);
      }
    }
  }

  if (Array.isArray(brands) && brands.length > 0) {
    await dbCollection.insertMany(brands);
    console.log("JSON data successfully loaded into the database!");
  }
}
