const express = require("express");
const cors = require("cors");
const { RtcTokenBuilder, RtcRole } = require("agora-token");

const app = express();
app.use(cors());

const PORT = process.env.PORT || 3000;
const APP_ID = process.env.AGORA_APP_ID;
const APP_CERTIFICATE = process.env.AGORA_APP_CERTIFICATE;

app.get("/", (req, res) => {
  res.json({ status: "ok", service: "agora-token-server" });
});

app.get("/token", (req, res) => {
  const channelName = String(req.query.channel || "").trim();
  if (!channelName) {
    return res.status(400).json({ error: "channel is required" });
  }
  if (!APP_ID || !APP_CERTIFICATE) {
    return res.status(500).json({ error: "Missing Agora environment variables" });
  }

  const uid = Number(req.query.uid || 0);
  const role = req.query.role === "subscriber" ? RtcRole.SUBSCRIBER : RtcRole.PUBLISHER;
  const expireSeconds = Number(req.query.expire || 3600);
  const currentTime = Math.floor(Date.now() / 1000);
  const privilegeExpiredTs = currentTime + expireSeconds;

  const token = RtcTokenBuilder.buildTokenWithUid(
    APP_ID,
    APP_CERTIFICATE,
    channelName,
    uid,
    role,
    expireSeconds,
    privilegeExpiredTs
  );

  return res.json({ token, uid, channel: channelName });
});

app.listen(PORT, () => {
  console.log(`Agora token server running on port ${PORT}`);
});
