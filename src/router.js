import express from "express";
import multer from "multer";
import { ObjectId } from "mongodb";
import * as fPag from "./filtersAndPagination.js";
import * as creator from "./creatorBrands.js";
import * as setters from "./update.js";
import { carsCollection } from "./db.js";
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
  const brandCars = await carsCollection
    .find()
    .sort({ _id: 1 })
    .limit(6)
    .toArray();
  const uniqueCountries = await carsCollection.distinct("country");

  res.render("index", {
    brandCars: paginatedResults,
    pages,
    totalPages,
    hasMultiplePages,
    uniqueCountries,
  });
});

router.get("/MoreBrands", async (req, res) => {
  const skipped = Number.parseInt(req.query.skipped, 10) || 0;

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
    noSegment: true
  });
});

// Detail route
router.get("/detalle/:id", async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) {
    return res.redirect("/");
  }

  const brand = await carsCollection.findOne({
    _id: new ObjectId(req.params.id),
  });

  if (!brand) {
    return res.redirect("/");
  }

  const brandId = brand._id.toString();
  const cars = [];
  const modelCars = Array.isArray(brand.cars) ? brand.cars : [];

  for (const model of modelCars) {
    const modelId = model._id ? model._id.toString() : undefined;
    cars.push({ ...model, brandId, modelId });
  }

  res.render("detalle", {
    ...brand,
    id: brandId,
    modelsCount: cars.length,
    cars,
  });
});

// Route to create a new element/brand
router.post("/createElement", upload.single("bImage"), async (req, res) => {
  const wantsJson =
    req.headers.accept && req.headers.accept.includes("application/json");

  try {
    const validation = await validateBrandData(req.body, req.file);

    if (!errors.valid) {
        return res.json(errors);
    }

    const brand = creator.createBrand(req);
    const result = await carsCollection.insertOne(brand);

    return res.json({
      valid: true,
      redirect: `/detalle/${result.insertedId}`,
    });
  } catch (err) {
    console.error("Error in POST /createElement:", err);

    if (wantsJson) {
      return res.status(500).json({
        valid: false,
        messages: {
          general: [err.message || "Internal server error."],
        },
      });
    }

    return res.status(500).render("errorPage", { error: err });
  }
});

router.get("/validateBrandName", async (req, res) => {
  try {
    const name = (req.query.name || "").trim();

    if (name === "") {
      return res.json({ exists: false });
    }

    const brand = await nameValidator(name);

    return res.json({ exists: Boolean(brand) });
  } catch (err) {
    console.error("Error in GET /validateBrandName:", err);
    return res.status(500).json({ exists: false, error: err.message });
  }
});


router.post("/detalle", upload.single("image"), async (req, res) => {
  const carsCollection = db.collection('cars');
  const brandName = req.query.name;

  const brand = await carsCollection.findOne({ name: brandName });

  if (!brand) {
    return res.render("errorPage", {
      error: "The brand does not exist."
    });
  }
  const validationError = await validateModelData(carsCollection, req.body, brand._id, null, req.file);
  if (validationError) {
    return res.render("errorPage", {
      error: validationError
    });
  }

  const model = creator.createModel(req);

  await carsCollection.updateOne(
    { _id: brand._id },
    { $push: { cars: model } }
  );

  return res.render("success", {
    message: `The model ${model.model} has been added successfully`,
    name: brandName,
    id: brand._id.toString()
  });
});

router.get("/search", async (req, res) => {
  const carsCollection = db.collection("cars");
  const allCars = await carsCollection.find().toArray();

  // Use imports from script.js
  const results = fPag.filterCars(allCars, req.query);

  // Get the params
  const { paginatedResults, pages, hasMultiplePages } = fPag.generatePagination(
    results,
    req.query.page,
  );

  // Build string to keep filters active
  const queryParams = new URLSearchParams(req.query);
  queryParams.delete("page");
  const queryString = queryParams.toString()
    ? `&${queryParams.toString()}`
    : "";

  let errorMessage = null;
  if (results.length === 0) {
    errorMessage =
      "No se encontraron elementos con los requisitos seleccionados.";
  }

  res.render("search", {
    cars: paginatedResults,
    pages,
    hasMultiplePages,
    queryString,
    error: errorMessage,
  });
});

router.post("/detalle/:id/edit", upload.single("bImage"), async (req, res) => {
  const id = req.params.id;
  const wantsJson =
    req.headers.accept && req.headers.accept.includes("application/json");

  try {
    const result = await setters.setBrandUpdate(id, req.body, req.file);

    if (result?.redirect) {
      return wantsJson
        ? res.json({ valid: true, redirect: result.redirect })
        : res.redirect(result.redirect);
    }

    if (result?.error) {
      return wantsJson
        ? res.status(400).json({
            valid: false,
            messages: result.error.messages || {},
          })
        : res.json({ result });
    }

    const redirectUrl = `/detalle/${id}`;
    return wantsJson
      ? res.json({ valid: true, redirect: redirectUrl })
      : res.render("detalle", { result });
  } catch (err) {
    console.error("Error in POST /detalle/:id/edit:", err);
    return wantsJson
      ? res.status(500).json({
          valid: false,
          messages: {
            general: [err.message || "Internal server error."],
          },
        })
      : res.status(500).render("errorPage", { error: err });
  }
});

router.get("/detalle/:id/edit", async (req, res) => {
  const { id } = req.params;

  if (!ObjectId.isValid(id)) {
    return res.redirect("/");
  }

  const brand = await carsCollection.findOne({ _id: new ObjectId(id) });
  if (!brand) {
    return res.redirect("/");
  }

  res.render("createElement", {
    pageTitle: "Edit brand",
    mainTitle: "BRAND EDITOR",
    subtitle: "Edit brand details.",
    formTitle: "Edit your brand here",
    formAction: `/detalle/${id}/edit`,
    cancelUrl: `/detalle/${id}`,
    submitText: "SAVE CHANGES",
    isEdit: true,

    name: brand.name,
    year: brand.year,
    country: brand.country,
    description: brand.description,
    img: brand.img,
    rate1: brand.rating === "1",
    rate2: brand.rating === "2",
    rate3: brand.rating === "3",
    rate4: brand.rating === "4",
    rate5: brand.rating === "5",
    noSegment: !brand.segment,
    isLowCost: brand.segment === "lowCost",
    isMidRange: brand.segment === "midRange",
    isLuxury: brand.segment === "luxury",
  });
});

// Update model
router.post(
  "/detalle/:brandId/model/:modelId/edit",
  upload.single("image"),
  async (req, res) => {
    try {
      const { brandId, modelId } = req.params;
      const actualData = await getEditModelData(brandId, modelId);

      if (actualData?.redirect) {
        return res.status(404).json({ error: "Modelo o marca no encontrados" });
      }

      console.log("req.body:", req.body);
      const mergedBody = {
        ...actualData,
        ...req.body,
      };
      console.log("mergedBody:", mergedBody);

      const result = await setters.setModelUpdate(
        brandId,
        modelId,
        mergedBody,
        req.file,
      );

      if (!result || result.error) {
        return res
          .status(400)
          .json({ error: result?.error || "Error al editar" });
      }

      return res.json({ successMessage: "Editado correctamente" });
    } catch (err) {
      console.error(err);
      return res
        .status(500)
        .json({ error: err.message || "Error interno del servidor" });
    }
  },
);

router.post("/detalle/:id/delete", async (req, res) => {
  const result = await setters.setBrandDelete(req.params.id);
  if (result.deletedOk === true)
    return res.json({
      ok: true,
      message: result.message,
      deletedOk: result.deletedOk,
    });
});

// Delete model
router.post("/detalle/:brandId/model/:modelId/delete", async (req, res) => {
  const result = await setters.modelDelete(req.params.brandId, req.params.modelId);

  return res.json({
    ok: true,
    message: result.message,
    name: result.name,
    id: result.id,
    modelsCount: result.modelsCount - 1,
  });
});

router.post("/processData/:id", upload.single("image"), async (req, res) => {
  const id = req.params.id;

  if (!id)
    return res.status(400).json({ ok: false, error: "ID de marca no válido." });

  const brand = await carsCollection.findOne({ _id: new ObjectId(id) });
  if (!brand)
    return res
      .status(404)
      .json({ ok: false, error: "No se encuentra ninguna marca." });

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
});