const crypto = require("crypto");
const axios = require("axios");
const mongoose = require("mongoose");
const express = require("express");
const connectDB = require("./db");

const app = express();

const PEDIDOS_URL = process.env.PEDIDOS_URL || "http://localhost:3002";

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

async function consultarPedido(pedido_id) {
    const resposta = await axios.get(
        `${PEDIDOS_URL}/pedidos/${pedido_id}`,
        {
            timeout: 3000
        }
    );

    return resposta.data;
}

function gerarCodigoRastreio() {
    return crypto.randomBytes(8).toString("hex").toUpperCase();
}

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

app.post("/entregas", async (req, res) => {
    const { pedido_id, endereco } = req.body || {};

    if (
        typeof pedido_id !== "string" ||
        !mongoose.isValidObjectId(pedido_id) ||
        typeof endereco !== "string" ||
        !endereco.trim()
    ) {
        return res.status(400).json({
            erro: "pedido_id válido e endereco são obrigatórios"
        });
    }

    try {
        await consultarPedido(pedido_id);
    } catch (erro) {
        if (erro.response?.status === 404) {
            return res.status(400).json({
                erro: "Pedido não encontrado"
            });
        }

        return res.status(503).json({
            erro: "Serviço de Pedidos indisponível"
        });
    }

    try {
        const entrega = await Entrega.create({
            pedido_id,
            endereco: endereco.trim(),
            status: "PREPARANDO",
            codigo_rastreio: gerarCodigoRastreio()
        });

        res.status(201).json(entrega);
    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            erro: "Erro ao criar entrega"
        });
    }
});

app.put("/entregas/:id/status", async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body || {};

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                erro: "ID inválido"
            });
        }

        const statusValidos =
            entregaSchema.path("status").enumValues;

        if (!statusValidos.includes(status)) {
            return res.status(400).json({
                erro: "Status inválido"
            });
        }

        const entrega = await Entrega.findByIdAndUpdate(
            id,
            { status },
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!entrega) {
            return res.status(404).json({
                erro: "Entrega não encontrada"
            });
        }

        res.json(entrega);
    } catch (error) {
        res.status(500).json({
            erro: "Erro ao atualizar status da entrega"
        });
    }
});

app.listen(3004, () => {
    console.log("Entregas rodando na porta 3004");
});