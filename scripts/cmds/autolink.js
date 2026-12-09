const fs = require("fs");
const path = require("path");
const os = require("os");
const axios = require("axios");

const API_BASE = "https://eryxenx.agi.bd/api/alldl";
const activeThreads = new Set();
const lastProcessedAt = new Map();

module.exports = {
 config: {
 name: "autolink",
 version: "4.0.0",
 author: "EryXenX»»𝗠𝗮𝗥𝘂𝗙",
 countDown: 5,
 role: 0,
 shortDescription: "Auto-download & send videos silently",
 category: "media",
 },

 onStart: async function () {},

 onChat: async function ({ api, event }) {
 const threadID = event.threadID;
 const now = Date.now();
 if (activeThreads.has(threadID)) return;
 if (now - (lastProcessedAt.get(threadID) || 0) < 10000) return;
 const messageID = event.messageID;
 const message = event.body || "";

 try {
 const linkMatches = message.match(/(https?:\/\/[^\s]+)/g);
 if (!linkMatches || linkMatches.length === 0) return;

 const uniqueLinks = [...new Set(linkMatches)];
 const supportedLinks = uniqueLinks.filter(detectPlatform).slice(0, 2);
 if (supportedLinks.length === 0) return;

 activeThreads.add(threadID);
 lastProcessedAt.set(threadID, now);
 if (lastProcessedAt.size > 2000) {
 for (const [id, time] of lastProcessedAt) {
 if (now - time > 60 * 60 * 1000) lastProcessedAt.delete(id);
 }
 }

 try { api.setMessageReaction("🎗️", messageID, () => {}, true); } catch {}

 let successCount = 0;
 let failCount = 0;

 for (const url of supportedLinks) {
 const filePath = path.join(
 os.tmpdir(),
 `autolink_${Date.now()}_${Math.floor(Math.random() * 1e6)}.mp4`
 );

 try {
 const response = await axios.get(API_BASE, {
 params: { url },
 responseType: "stream",
 timeout: 150000,
 headers: { "User-Agent": "Mozilla/5.0" },
 maxContentLength: 25 * 1024 * 1024,
 maxBodyLength: 25 * 1024 * 1024
 });

 const contentType = String(response.headers["content-type"] || "").toLowerCase();
 if (contentType.includes("json") || contentType.includes("text/") || contentType.includes("html")) {
 try { response.data.destroy(); } catch {}
 failCount++;
 continue;
 }

 await new Promise((resolve, reject) => {
 const writer = fs.createWriteStream(filePath);
 response.data.pipe(writer);
 writer.on("finish", resolve);
 writer.on("error", reject);
 response.data.on("error", reject);
 });

 if (!fs.existsSync(filePath)) { failCount++; continue; }

 const stats = fs.statSync(filePath);
 const fileSizeInMB = stats.size / (1024 * 1024);

 if (fileSizeInMB < 0.01 || fileSizeInMB > 25) {
 try { fs.unlinkSync(filePath); } catch {}
 failCount++;
 continue;
 }

 const title = extractTitleFromHeaders(response.headers) || "Video File";
 const platform = detectPlatform(url) || "media";

 // 🎨 আপনার চাওয়া style
 const styledBody =
`𝗩𝗶𝗱𝗲𝗼 𝗗𝗼𝘄𝗻𝗹𝗼𝗮𝗱𝗲𝗱 ⎯⎯ )🎉🌷
━━━━━━━━━━━━━━━━━━━━━━━
🎬 𝗧𝗶𝘁𝗹𝗲 : ${truncate(title, 40)}
📦 𝗦𝗶𝘇𝗲 : ${fileSizeInMB.toFixed(2)} MB
🌐 𝗣𝗹𝗮𝘁𝗳𝗼𝗿𝗺 : ${platform.toUpperCase()}
👑 𝗢𝘄𝗻𝗲𝗿 : ⎯⎯( 𝗠𝗮𝗥𝘂𝗙 🎀🌷
━━━━━━━━━━━━━━━━━━━━━━━`;

 await api.sendMessage(
 {
 body: styledBody,
 attachment: fs.createReadStream(filePath)
 },
 threadID,
 () => { try { fs.unlinkSync(filePath); } catch {} }
 );

 successCount++;
 } catch (err) {
 try { if (fs.existsSync(filePath)) fs.unlinkSync(filePath); } catch {}
 failCount++;
 }
 }

 const finalReaction =
 successCount > 0 && failCount === 0 ? "🌷" :
 successCount > 0 ? "⚠️" : "❌";

 try { api.setMessageReaction(finalReaction, messageID, () => {}, true); } catch {}
 } catch (err) {
 try { api.setMessageReaction("❌", messageID, () => {}, true); } catch {}
 } finally {
 activeThreads.delete(threadID);
 }
 }
};

function detectPlatform(url) {
 if (/instagram\.com/i.test(url)) return "instagram";
 if (/tiktok\.com/i.test(url)) return "tiktok";
 if (/facebook\.com|fb\.watch/i.test(url)) return "facebook";
 if (/youtube\.com|youtu\.be/i.test(url)) return "youtube";
 return null;
}

function extractTitleFromHeaders(headers) {
 const disposition = headers["content-disposition"];
 if (!disposition) return null;
 const match = disposition.match(/filename="(.+?)\.mp4"/);
 return match ? match[1].replace(/_/g, " ") : null;
}

function truncate(str, n) {
 return str.length > n ? str.slice(0, n - 1) + "…" : str;
}