const https = require("https");

const API_KEY = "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";
const body = JSON.stringify({
  "prompt": "A futuristic city",
  "mode": "text-to-image"
});

const options = {
  hostname: 'ai.api.nvidia.com',
  path: '/v1/genai/stabilityai/stable-diffusion-3-medium',
  method: 'POST',
  headers: {
    'accept': 'application/json',
    'content-type': 'application/json',
    'authorization': `Bearer ${API_KEY}`,
    'content-length': Buffer.byteLength(body)
  }
};

const req = https.request(options, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log("Status:", res.statusCode);
    if(data.length > 500) {
      console.log("Response preview:", data.substring(0, 100) + "...");
    } else {
      console.log("Response:", data);
    }
  });
});

req.on('error', console.error);
req.write(body);
req.end();
