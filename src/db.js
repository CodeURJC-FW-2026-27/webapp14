import { MongoClient } from 'mongodb';

const client = new MongoClient('mongodb://localhost:27017');
await client.connect();

export const db = client.db('brands'); 
export const dbCollection = db.collection("brandCars");

// This makes we dont repeat the code for setting de port of the database