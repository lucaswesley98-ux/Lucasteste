// Backend Mínimo para Stripe - Apenas 1 arquivo, 1 endpoint!
// Hospede este arquivo no Railway, Render ou similar (GRÁTIS)

const express = require("express");
const cors = require("cors");
const stripe = require("stripe")(
  process.env.STRIPE_SECRET_KEY ||
    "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"
);

const app = express();
app.use(cors());
app.use(express.json());

// ÚNICO endpoint necessário para processar pagamentos
app.post("/api/create-payment-intent", async (req, res) => {
  try {
    const { amount, currency = "brl", metadata = {} } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: "Amount é obrigatório e deve ser maior que 0" });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Stripe usa centavos
      currency: currency,
      metadata: metadata,
      payment_method_types: ["card"],
    });

    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (error) {
    console.error("Erro ao criar Payment Intent:", error);
    res.status(500).json({ error: error.message });
  }
});

// Endpoint opcional: Verificar status do pagamento
app.post("/api/confirm-payment", async (req, res) => {
  try {
    const { paymentIntentId } = req.body;

    if (!paymentIntentId) {
      return res.status(400).json({ error: "paymentIntentId é obrigatório" });
    }

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    res.json({
      success: paymentIntent.status === "succeeded",
      status: paymentIntent.status,
      paymentIntent: paymentIntent,
    });
  } catch (error) {
    console.error("Erro ao confirmar pagamento:", error);
    res.status(500).json({ error: error.message });
  }
});

// Health check (opcional)
app.get("/", (req, res) => {
  res.json({ status: "ok", message: "Backend Stripe funcionando!" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Backend Stripe rodando na porta ${PORT}`);
  console.log(`📍 URL: http://localhost:${PORT}`);
});

