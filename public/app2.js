const perPage = 6;

let requestsmade = 0;

async function loadMoreBrands(){
const from = (requestsmade + 1) * perPage;
const to = from + perPage;

const response = await fetch(`/?from=${from}&to=${to}`);




}; 