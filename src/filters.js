// car filter
export function filterCars(cars, query) {
  const searchText = query.search ? query.search.trim().toLowerCase() : "";
  const fCountry = query["filter-country"];
  const fRating = query["filter-rating"];
  const fSegment = query["filter-segment"];

  let results = [];

  if (searchText !== "") {
    results = cars.filter(
      (car) => typeof car.name === "string" && car.name.toLowerCase().includes(searchText)
    );
  } else {
    results = cars.filter(car => {
      const matchCountry = !fCountry || fCountry === "COUNTRY" || 
          (car.country && car.country.toLowerCase().trim() === fCountry.toLowerCase().trim());

      const matchRating = !fRating || fRating === "RATING" || 
          (car.rating && String(car.rating).trim() === String(fRating).trim());

      const matchSegment = !fSegment || fSegment === "SEGMENT" || 
          (car.segment && car.segment.toLowerCase().trim() === fSegment.toLowerCase().trim());

      return matchCountry && matchRating && matchSegment;
    });
  }

  return results;
}