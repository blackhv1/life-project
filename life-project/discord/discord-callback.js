import fetch from "node-fetch";

export async function handler(event) {
  const code = event.queryStringParameters.code;

  if (!code) return { statusCode: 400, body: "No code provided" };

  const data = new URLSearchParams();
  data.append("client_id", "1364652026205573132");
  data.append("client_secret", "lj0sdexSBMvYIRaKnqugHM1oRWqSVc06");
  data.append("grant_type", "authorization_code");
  data.append("code", code);
  data.append("redirect_uri", "https://life-m.netlify.app/.netlify/functions/discord-callback");

  const tokenRes = await fetch("https://discord.com/api/oauth2/token", {
    method: "POST",
    body: data,
    headers: { "Content-Type": "application/x-www-form-urlencoded" }
  });
  const tokenData = await tokenRes.json();

  if (!tokenData.access_token) return { statusCode: 400, body: "Failed to get access token" };

  const userRes = await fetch("https://discord.com/api/users/@me", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` }
  });
  const user = await userRes.json();

  return {
    statusCode: 200,
    headers: { "Content-Type": "text/html" },
    body: `
      <div style="color:white;">
        <img src="https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=128" style="border-radius:50%">
        <h2>${user.username}#${user.discriminator}</h2>
      </div>
    `
  };
}
