const axios = require("axios");

async function requestPrediction(mlServiceUrl, payload) {
  const response = await axios.post(`${mlServiceUrl}/predict`, payload, {
    timeout: 10000
  });

  return response.data;
}

module.exports = { requestPrediction };

