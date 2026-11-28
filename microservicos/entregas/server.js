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

app.get("/entregas/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                erro: "ID inválido"
            });
        }

        const entrega = await Entrega.findById(id);

        if (!entrega) {
            return res.status(404).json({
                erro: "Entrega não encontrada"
            });
        }

        res.json(entrega);
    } catch (error) {
        res.status(500).json({
            erro: "Erro ao consultar entrega"
        });
    }
});

app.get("/entregas/pedido/:pedido_id", async (req, res) => {
    try {
        const { pedido_id } = req.params;

        const entrega = await Entrega.findOne({ pedido_id });

        if (!entrega) {
            return res.status(404).json({
                erro: "Entrega não encontrada para este pedido"
            });
        }

        res.json(entrega);
    } catch (error) {
        res.status(500).json({
            erro: "Erro ao consultar entrega por pedido"
        });
    }
});

app.listen(3004, () => {
    console.log("Entregas rodando na porta 3004");
});