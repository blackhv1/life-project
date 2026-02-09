const fetch = require("node-fetch");

exports.handler = async (event) => {
  try {
    const code = event.queryStringParameters.code;

    const data = new URLSearchParams({
      client_id: "1364652026205573132",
      client_secret: "lj0sdexSBMvYIRaKnqugHM1oRWqSVc06",
      grant_type: "authorization_code",
      code: code,
      redirect_uri: "https://life-m.netlify.app/.netlify/functions/discord-callback",
      scope: "identify email"
    });

    const tokenResponse = await fetch("https://discord.com/api/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: data
    });

    const token = await tokenResponse.json();

    const userResponse = await fetch("https://discord.com/api/users/@me", {
      headers: {
        Authorization: `Bearer ${token.access_token}`
      }
    });

    const user = await userResponse.json();

    return {
      statusCode: 200,
      body: JSON.stringify(user),
    };

  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Auth failed", details: err.message }),
    };
  }
};
