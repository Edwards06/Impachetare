const express = require("express");
const redis = require("redis");
const path = require("path");
const client = redis.createClient({
  url: "redis://redis:6379"
});
client.on("error", (err) => {
  console.log("Eroare Redis:", err.message);
});
client.connect();
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const links = {};

function genereazaCod() {
  const caractere = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let cod = "";
  for (let i = 0; i < 6; i++) {
    const indexRandom = Math.floor(Math.random() * caractere.length);
    cod = cod + caractere[indexRandom];
  }
  return cod;
}
app.post("/shorten", async (req, res) => {
  const url = req.body.url;
  const cod = genereazaCod();
  await client.set(cod, url);
  res.json({ cod: cod, link_scurt: "http://localhost:3000/" + cod });
});
app.get("/:cod", async (req, res) => {
  const cod = req.params.cod;
  const urlLung = await client.get(cod);
  if (!urlLung) {
    res.status(404).json({ eroare: "codul nu există" });
    return;
  }

  res.redirect(urlLung);
});

app.listen(3000, () => {
  console.log("Serverul rulează pe portul 3000");
});
