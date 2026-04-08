const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// Estado atual
let status = "OK";
let countOk = 0;
let countNok = 0;

// 🔥 Clientes esperando (long polling)
let waitingClients = [];

// ==========================
// 📥 RECEBE UPDATE REAL
// ==========================
app.post("/update", (req, res) => {
  const { newStatus } = req.body;

  if (newStatus === "OK") {
    status = "OK";
    countOk++;
  } else if (newStatus === "NOK") {
    status = "NOK";
    countNok++;
  }

  console.log("Status:", status);

  // 🔥 AVISA TODOS OS CLIENTES ESPERANDO
  waitingClients.forEach(client => {
    client.json({
      status,
      countOk,
      countNok
    });
  });

  // limpa lista
  waitingClients = [];

  res.json({ status, countOk, countNok });
});

// ==========================
// ⏳ LONG POLLING
// ==========================
app.get("/esperar-update", (req, res) => {
  waitingClients.push(res);

  // ⚠️ segurança: evita travar pra sempre
  req.on("close", () => {
    waitingClients = waitingClients.filter(c => c !== res);
  });
});

// ==========================
// 🚀 START
// ==========================
app.listen(3000, () => {
  console.log("Servidor rodando em http://localhost:3000");
});