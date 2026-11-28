const express = require("express");
const connectDB = require("./db");

const app = express();

app.use(express.json());

connectDB();

app.listen(3004, () => {
    console.log("Entregas rodando na porta 3004");
});