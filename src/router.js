import express from "express";
import multer from "multer";
import { ObjectId } from "mongodb";
import * as fPag from "./filtersAndPagination.js";
import * as creator from "./creatorBrands.js";
import * as setters from "./update.js";
import { db } from "./db.js";
import { cargarJson } from "./load_data.js";
import { validateBrandData, nameValidator } from "./brandValidator.js";
import { validateModelData } from "./modelValidator.js";
import { getEditModelData } from "./getEditData.js";

const router = express.Router();
export default router;

// Data loading on setup
await cargarJson();

// Configured to save uploaded images
// Configured to save brand and model images
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Brand logos
    if (file.fieldname === "bImage") {
      cb(null, "./public/uploads/logos/");
    }

    // Model images
    if (file.fieldname === "image") {
      cb(null, "./public/uploads/img/");
    }
  },

  // Keep the original filename and extension
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  },
});

// This declaration must appear only once
const upload = multer({ storage: storage });

// Home route: Displays the brands

router.get("/", async (req, res) => {
  const carsCollection = db.collection("cars");

  const brandCars = await carsCollection
    .find()
    .sort({ _id: 1 })
    .limit(6)
    .toArray();
  const uniqueCountries = await db.collection("cars").distinct("country");

  res.render("index", {
    brandCars: brandCars,
    uniqueCountries,
  });
});

router.get("/MoreBrands", async (req, res) => {
  const carsCollection = db.collection("cars");
  const skipped = parseInt(req.query.skipped);

  const newBrandCars = await carsCollection
    .find()
    .sort({ _id: 1 })
    .skip(skipped)
    .limit(6)
    .toArray();

  res.json(newBrandCars);
});

router.get("/createElement", (req, res) => {
  res.render("createElement", {
    pageTitle: "Creator of brands",
    mainTitle: "BRAND CREATOR",
    subtitle: "Create any brand.",
    formTitle: "Create your brand here",
    formAction: "/createElement",
    cancelUrl: "/",
    submitText: "CREATE",
    isEdit: false,
    noSegment: true,
  });
});

// Detail route
router.get("/detalle/:id", async (req, res) => {
  const carsCollection = db.collection("cars");
  const brand = await carsCollection.findOne({
    _id: new ObjectId(req.params.id),
  });

  if (!brand) {
    return res.redirect("/");
  }

  const Cars = (brand.cars || []).map((car) => ({
    ...car,
    brandId: brand._id.toString(),
    modelId: car._id.toString(),
  }));

  res.render("detalle", {
    ...brand, // it takes all of the parameters of brand
    id: brand._id.toString(),
    modelsCount: Cars.length,
    Cars,
  });
});

router.get("/api/detalle/:id", async (req, res) => {
  const carsCollection = db.collection("cars");
  const brand = await carsCollection.findOne({
    _id: new ObjectId(req.params.id),
  });

  const cars = (brand.cars || []).map((car) => ({
    ...car,
    brandId: brand._id.toString(),
    modelId: car._id.toString(),
  }));

  res.json({
    ...brand, // it takes all of the parameters of brand
    id: brand._id.toString(),
    modelsCount: cars.length,
    cars,
  });
});

// Route to create a new element/brand
router.post("/createElement", upload.single("bImage"), async (req, res) => {
    const cars = db.collection("cars");
    const errors = await validateBrandData(req.body, req.file);

    if (!errors.valid) {
        return res.json(errors);
    }
  const CarsCollection = db.collection("cars");
  // it validates the data
  const validationError = await validateBrandData(req.body, req.file);
  if (validationError) {
    return res.render("errorPage", { error: validationError });
  }

  // 2. it sends it to the database
  const brand = creator.createBrand(req);
  console.log(brand);
  const result = await CarsCollection.insertOne(brand);

    const brand = creator.createBrand(req);
    const result = await cars.insertOne(brand);

    res.json({
        valid: true,
        redirect: `/detalle/${result.insertedId}`
    });
});

router.get("/validateBrandName", async (req, res) => {
    const name = (req.query.name || "").trim();

    if (name === "") {
        return res.json({ exists: false });
    }

    const brand = await nameValidator(name);

    res.json({ exists: Boolean(brand) });
});

router.post("/detalle", upload.single("image"), async (req, res) => {
  const carsCollection = db.collection("cars");
  const brand = await carsCollection.findOne({ name: req.query.name });

  if (!brand) {
    return res.json({ errorMessage: "No se encuentra ninguna marca" });
  }

  const validationError = await validateModelData(
    carsCollection,
    req.body,
    brand._id,
    null,
    req.file,
  );
  if (validationError) {
    return res.json({ error: validationError });
  }

  const model = creator.createModel(req);
  await carsCollection.updateOne(
    { _id: brand._id },
    { $push: { cars: model } },
  );

  res.json({
    successMessage: `The model ${model.model} has been added successfully`,
    name: brand.name,
    id: brand._id.toString(),
  });
});

router.get("/search", async (req, res) => {
  const allCars = await db.collection("cars").find().toArray();
  const results = fPag.filterCars(allCars, req.query);

  const queryParams = new URLSearchParams(req.query);
  queryParams.delete("page");
  const extraQuery = queryParams.toString();

  res.render("search", {
    cars: results,
    queryString: extraQuery ? `&${extraQuery}` : "",
    error: results.length
      ? null
      : "No se encontraron elementos con los requisitos seleccionados.",
  });
});

router.get("/detalle/:id/edit", async (req, res) => {
  const { id } = req.params;
  const brand = await db.collection("cars").findOne({ _id: new ObjectId(id) });

  const viewData = {
    pageTitle: "Brand Editor",
    mainTitle: "BRAND EDITOR",
    subtitle: "Edit your brand.",
    formTitle: "Edit your brand here",
    formAction: `/detalle/${id}/edit`,
    cancelUrl: `/detalle/${id}`,
    submitText: "EDIT",
    isEdit: true,
    name: brand.name,
    year: brand.year.split("-").reverse().join("-"),
    country: brand.country,
    description: brand.description,
    img: brand.img,
    isLowCost: brand.segment === "lowCost",
    isMidRange: brand.segment === "midRange",
    isLuxury: brand.segment === "luxury",
  };

  if (brand.rating) {
    viewData[`rate${brand.rating}`] = true;
  }

  res.render("createElement", viewData);
});

// Update brand
router.post("/detalle/:id/edit", upload.single("bImage"), async (req, res) => {
  const result = await setters.setBrandUpdate(
    req.params.id,
    req.body,
    req.file,
  );
  if (result.redirect) return res.redirect(result.redirect);
  if (result.error) return res.render("errorPage", { error: result.error });

  return res.json({ successMessage: "Editado correctamente" });
});

//Edit model page

router.get("/detalle/:brandId/model/:modelId/edit", async (req, res) => {
  const result = await getEditModelData(req.params.brandId, req.params.modelId);

  if (result.redirect) {
    return res.redirect(result.redirect);
  }

  res.render("formEditorModel", result);
});
//Update model
router.post(
  "/detalle/:brandId/model/:modelId/edit",
  upload.single("image"),
  async (req, res) => {
    const result = await setters.setModelUpdate(
      req.params.brandId,
      req.params.modelId,
      req.body,
      req.file,
    );

    if (result.redirect) return res.redirect(result.redirect);
    if (result.error) return res.render("errorPage", { error: result.error });

    return res.json({ successMessage: "Editado correctamente" });
  },
);

router.post("/detalle/:id/delete", async (req, res) => {
  const result = await setters.setBrandDelete(req.params.id);
  if (result.deletedOk === true)
    return res.json({ message: result.message, deletedOk: result.deletedOk });
});

// Delete model
router.post("/detalle/:brandId/model/:modelId/delete", async (req, res) => {
  const result = await setters.modelDelete(
    req.params.brandId,
    req.params.modelId,
  );

  return res.json({
    message: result.message,
    name: result.name,
    id: result.id,
  });  
  
});

router.post("/upload_image", upload.single("bImage"), (req, res) => {
 let response = { valid: false, message: "" };


 if (req.file) {
 filename = req.file.filename;
 response.valid = true;
 response.message = `The image ${filename} has been uploaded`;
 } else {
 response.message = "File not found!";
 }
 res.json(response);
});
router.post("/processData", upload.single("image"), async (req, res) => {
  try {
    const carsCollection = db.collection("cars");
    const brandId = req.query.brandId || req.body.brandId;

    if (!brandId || !ObjectId.isValid(brandId)) {
      return res.status(400).json({
        ok: false,
        error: "ID de marca no válido.",
      });
    }

    const brand = await carsCollection.findOne({ _id: new ObjectId(brandId) });
    if (!brand) {
      return res.status(404).json({
        ok: false,
        error: "No se encuentra ninguna marca.",
      });
    }

    const validationError = await validateModelData(
      carsCollection,
      req.body,
      brand._id,
      null,
      req.file,
    );

    if (validationError) {
      return res.status(400).json({
        ok: false,
        error: validationError,
      });
    }

    const model = creator.createModel(req);

    await carsCollection.updateOne(
      { _id: brand._id },
      { $push: { cars: model } },
    );

    return res.json({
      ok: true,
      message: `The model ${model.model} has been added successfully`,
      model: {
        ...model,
        brandId: brand._id.toString(),
        modelId: model._id ? model._id.toString() : undefined,
      },
    });
  } catch (err) {
    console.error("Error en /processData:", err);
    return res.status(500).json({
      ok: false,
      error: err.message || "Error interno del servidor.",
    });
  }
});

