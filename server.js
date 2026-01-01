import express from "express";
import fetch from "node-fetch";

const app = express();
app.use(express.json());

const LAMBDA_URL = "https://l7pxzm15q5.execute-api.us-east-1.amazonaws.com";

app.get("/health", (_, res) => {
  res.json({ status: "healthy" });
});

app.all("*", async (req, res) => {
  try {
    const response = await fetch(`${LAMBDA_URL}${req.originalUrl}`, {
      method: req.method,
      headers: { "Content-Type": "application/json" },
      body: ["GET","HEAD"].includes(req.method) ? undefined : JSON.stringify(req.body)
    });

    const data = await response.text();
    res.status(response.status).send(data);
  } catch (err) {
    console.error(err);
    res.status(502).json({ error: "Lambda unreachable" });
  }
});

app.listen(3000, () => {
  console.log("Wrapper running on port 3000");
});
