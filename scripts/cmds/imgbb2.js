module.exports = {
 config: {
 name: "imgbb2",
 version: "3.2.0",
 author: "MaRuF",
 countDown: 5,
 role: 0,
 shortDescription: "Reply image to direct link",
 longDescription: "Reply to an image with imgbb2 to get direct link - No API key needed",
 category: "tools",
 guide: "{pn} [reply to image]"
 },

 onStart: async function ({ event, message }) {
 // 1. Check reply exists
 if (!event.messageReply || !event.messageReply.attachments?.[0]) {
 return message.reply("❌ 𝗣𝗹𝗲𝗮𝘀𝗲 𝗿𝗲𝗽𝗹𝘆 𝘁𝗼 𝗮𝗻 𝗶𝗺𝗮𝗴𝗲");
 }

 const axios = require("axios");
 const FormData = require("form-data");
 const attachment = event.messageReply.attachments[0];

 // 2. Check attachment type is photo
 if (attachment.type !== "photo") {
 return message.reply("❌ 𝗣𝗹𝗲𝗮𝘀𝗲 𝗿𝗲𝗽𝗹𝘆 𝘁𝗼 𝗮𝗻 𝗶𝗺𝗮𝗴𝗲 𝗼𝗻𝗹𝘆");
 }

 try {
 // 3. Download image with timeout
 const imgRes = await axios.get(attachment.url, {
 responseType: "arraybuffer",
 timeout: 20000
 });

 const buffer = Buffer.from(imgRes.data);

 // 4. File size check (max 32MB)
 if (buffer.length > 32 * 1024 * 1024) {
 return message.reply("❌ 𝗜𝗺𝗮𝗴𝗲 𝘁𝗼𝗼 𝗹𝗮𝗿𝗴𝗲 (max 32MB)");
 }

 // 5. Auto-detect extension
 const ext = (attachment.url.split(".").pop().split("?")[0] || "jpg").toLowerCase();
 const safeExt = ["jpg", "jpeg", "png", "gif", "webp", "bmp"].includes(ext) ? ext : "jpg";

 // 6. Try to get auth_token with multiple patterns
 let auth_token = null;

 try {
 const home = await axios.get("https://imgbb.com/", {
 headers: {
 "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
 "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
 },
 timeout: 15000
 });

 const html = home.data;
 const patterns = [
 /auth_token"\s*:\s*"([^"]+)"/,
 /PF\.obj\.config\.auth_token\s*=\s*"([^"]+)"/,
 /auth_token\s*=\s*"([^"]+)"/,
 /"auth_token":"([^"]+)"/,
 /authToken":"([^"]+)"/
 ];

 for (const p of patterns) {
 const m = html.match(p);
 if (m) { auth_token = m[1]; break; }
 }
 } catch (e) {
 console.log("Token fetch failed, will use fallback:", e.message);
 }

 // 7. If token found, use website method
 if (auth_token) {
 const form = new FormData();
 form.append("source", buffer, { filename: `img_${Date.now()}.${safeExt}` });
 form.append("type", "file");
 form.append("action", "upload");
 form.append("timestamp", Date.now());
 form.append("auth_token", auth_token);
 form.append("nsfw", "0");

 const res = await axios.post("https://imgbb.com/json", form, {
 headers: { ...form.getHeaders(), "User-Agent": "Mozilla/5.0" },
 timeout: 30000
 });

 if (res.data?.image?.url) {
 return message.reply(`${res.data.image.url}`);
 }
 }

 // 8. Fallback: public API key
 // ⚠️ Note: This is a public key. If it stops working, get your own free key:
 // https://api.imgbb.com/
 const fallbackKey = process.env.IMGBB_API_KEY || "";
 if (!fallbackKey) {
   return message.reply("❌ ImgBB upload fallback is unavailable. Configure IMGBB_API_KEY in your host variables.");
 }

 const form2 = new FormData();
 form2.append("image", buffer.toString("base64"));

 const apiRes = await axios.post(
 `https://api.imgbb.com/1/upload?key=${fallbackKey}`,
 form2,
 {
 headers: form2.getHeaders(),
 timeout: 30000
 }
 );

 if (apiRes.data?.data?.url) {
 return message.reply(`${apiRes.data.data.url}`);
 }

 return message.reply("❌ 𝗨𝗽𝗹𝗼𝗮𝗱 𝗳𝗮𝗶𝗹𝗲𝗱");

 } catch (e) {
 console.error("imgbb2 error:", e.response?.data || e.message);

 // Nice error messages for common cases
 if (e.code === "ECONNABORTED") {
 return message.reply("❌ 𝗧𝗶𝗺𝗲𝗼𝘂𝘁 — 𝗽𝗹𝗲𝗮𝘀𝗲 𝘁𝗿𝘆 𝗮𝗴𝗮𝗶𝗻");
 }
 if (e.response?.status === 413) {
 return message.reply("❌ 𝗜𝗺𝗮𝗴𝗲 𝘁𝗼𝗼 𝗹𝗮𝗿𝗴𝗲 𝗳𝗼𝗿 𝗶𝗺𝗴𝗯𝗯");
 }

 return message.reply(
 `❌ 𝗘𝗿𝗿𝗼𝗿: ${e.response?.data?.error?.message || e.message}`
 );
 }
 }
};