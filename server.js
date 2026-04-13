require("dotenv").config();
const express = require("express");
const https   = require("https");
const path    = require("path");
const app     = express();

const API_KEY  = process.env.NVIDIA_API_KEY;
const API_HOST = "integrate.api.nvidia.com";
const PORT     = process.env.PORT || 3000;

// Serve the index.html so there are no file:// CORS issues at all
app.use(express.static(path.join(__dirname)));
app.use(express.json({ limit: "50mb" }));

// Proxy endpoint for CHAT (Deepseek)
app.post("/api/chat", (req, res) => {
  const body = JSON.stringify(req.body);
  const options = {
    hostname: API_HOST,
    path:     "/v1/chat/completions",
    method:   "POST",
    headers: {
      "Content-Type":  "application/json",
      "Authorization": `Bearer ${API_KEY}`,
      "Content-Length": Buffer.byteLength(body),
    },
  };
  const proxyReq = https.request(options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode, {
      "Content-Type":  proxyRes.headers["content-type"] || "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection":    "keep-alive",
      "Access-Control-Allow-Origin": "*",
    });
    proxyRes.pipe(res);
  });
  proxyReq.on("error", (err) => {
    console.error("Chat Proxy error:", err.message);
    if (!res.headersSent) res.status(502).json({ error: err.message });
  });
  proxyReq.write(body);
  proxyReq.end();
});

// Proxy endpoint for IMAGE GENERATION (Stable Diffusion 3)
const IMAGE_API_KEY = process.env.IMAGE_API_KEY;
app.post("/api/image", (req, res) => {
  const body = JSON.stringify(req.body);
  const options = {
    hostname: "ai.api.nvidia.com",
    path: "/v1/genai/stabilityai/stable-diffusion-3-medium",
    method:   "POST",
    headers: {
      "Content-Type":  "application/json",
      "authorization": `Bearer ${IMAGE_API_KEY}`,
      "Content-Length": Buffer.byteLength(body),
    },
  };

  const proxyReq = https.request(options, (proxyRes) => {
    let responseData = "";
    proxyRes.on("data", chunk => responseData += chunk);
    proxyRes.on("end", () => {
      try {
        res.status(proxyRes.statusCode).json(JSON.parse(responseData));
      } catch (e) {
        res.status(proxyRes.statusCode).send(responseData);
      }
    });
  });

  proxyReq.on("error", (err) => {
    console.error("Image Proxy error:", err.message);
    if (!res.headersSent) res.status(502).json({ error: err.message });
  });
  proxyReq.write(body);
  proxyReq.end();
});

// Proxy endpoint for VISION (Llama-3.2 Vision)
const VISION_API_KEY = process.env.VISION_API_KEY;
app.post("/api/vision", (req, res) => {
  const body = JSON.stringify(req.body);
  const options = {
    hostname: API_HOST,
    path:     "/v1/chat/completions",
    method:   "POST",
    headers: {
      "Content-Type":  "application/json",
      "Authorization": `Bearer ${VISION_API_KEY}`,
      "Content-Length": Buffer.byteLength(body),
    },
  };
  const proxyReq = https.request(options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode, {
      "Content-Type":  proxyRes.headers["content-type"] || "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection":    "keep-alive",
      "Access-Control-Allow-Origin": "*",
    });
    proxyRes.pipe(res);
  });
  proxyReq.on("error", (err) => {
    console.error("Vision Proxy error:", err.message);
    if (!res.headersSent) res.status(502).json({ error: err.message });
  });
  proxyReq.write(body);
  proxyReq.end();
});

app.listen(PORT, () => {
  console.log(`\n  ✦  AndyAI server running at http://localhost:${PORT}\n`);
  console.log(`  Open your browser to: http://localhost:${PORT}\n`);
});
