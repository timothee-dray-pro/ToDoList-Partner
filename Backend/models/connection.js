const mongoose = require("mongoose");

const connectionString = process.env.CONNECTION_STRING;

mongoose
  .connect(connectionString, {
    connectTimeoutMS: 10000,
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 10000,
    maxPoolSize: 10, // garde des connexions ouvertes en pool
    minPoolSize: 2, // garde au moins 2 connexions actives en permanence
  })
  .then(() => console.log("Database connected"))
  .catch((error) => console.error(error));
