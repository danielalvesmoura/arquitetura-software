const express = require("express");

const app = express();

app.use(express.json());

app.listen(3004, () => {
    console.log("Entregas rodando na porta 3004");
});