const mongoose = require("mongoose");
const express = require("express");
const connectDB = require("./db");

const app = express();

app.use(express.json());

connectDB();

const entregaSchema = new mongoose.Schema({
    pedido_id: {
        type: String,
        required: true
    },
    endereco: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: [
            "PREPARANDO",
            "ENVIADO",
            "EM_TRANSITO",
            "ENTREGUE",
            "CANCELADO"
        ],
        default: "PREPARANDO",
        required: true
    },
    codigo_rastreio: {
        type: String,
        required: true,
        unique: true
    }
});

const Entrega = mongoose.model(
    "Entrega",
    entregaSchema
);

app.get("/entregas", async (req, res) => {
    try {
        const entregas = await Entrega.find();

        res.json(entregas);
    } catch (error) {
        res.status(500).json({
            erro: "Erro ao listar entregas"
        });
    }
});

app.listen(3004, () => {
    console.log("Entregas rodando na porta 3004");
});