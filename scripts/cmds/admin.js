"use strict";

const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "admin",
    version: "3.0.0",
    author: "MaRuF",
    countDown: 3,
    role: 2,
    shortDescription: "Manage bot administrators",
    longDescription: "Add, remove and list bot administrators",
    category: "owner",
    guide: "{pn} add <uid> | remove <uid> | list (or reply to a user)"
  },

  onStart: async function ({ api, event, args, message }) {
    const { threadID, messageID, messageReply } = event;
    const config = global.GoatBot?.config;
    const adminIDs = config?.adminBot;

    const send = text => api.sendMessage(text, threadID, messageID);
    const action = String(args[0] || "").toLowerCase();

    if (!config || !Array.isArray(adminIDs)) {
      return send("Ꭾʀᴏ | ❌ ʙᴏᴛ ᴀᴅᴍɪɴ ᴄᴏɴꜰɪɢᴜʀᴀᴛɪᴏɴ ɪꜱ ɴᴏᴛ ᴀᴠᴀɪʟᴀʙʟᴇ.");
    }
    if (!action) return message.SyntaxError();

    if (action === "list") {
      if (!adminIDs.length) return send("Ꭾʀᴏ | 👑 ɴᴏ ʙᴏᴛ ᴀᴅᴍɪɴꜱ ꜰᴏᴜɴᴅ.");

      const rows = await Promise.all(adminIDs.map(async (value, index) => {
        const uid = String(value);
        let name = uid;
        try {
          const result = await api.getUserInfo(uid);
          name = result?.[uid]?.name || uid;
        } catch {}
        return `${index + 1}. ${name} — ${uid}`;
      }));
      return send(`Ꭾʀᴏ | 👑 ʙᴏᴛ ᴀᴅᴍɪɴꜱ (${rows.length})\n━━━━━━━━━━━━━━\n${rows.join("\n")}`);
    }

    if (action !== "add" && action !== "remove") return message.SyntaxError();

    const uid = String(args[1] || messageReply?.senderID || "").trim();
    if (!/^\d{5,25}$/.test(uid)) {
      return send("Ꭾʀᴏ | ⚠️ ᴠᴀʟɪᴅ ᴜɪᴅ ᴅᴀᴏ ᅳ ɴᴀ ʜᴏʟᴇ ᴇᴋᴊᴏɴᴋᴇ ʀᴇᴘʟʏ ᴋᴏʀᴏ.");
    }

    const index = adminIDs.findIndex(id => String(id) === uid);
    if (action === "add" && index !== -1) return send(`Ꭾʀᴏ | ⚠️ ᴀʟʀᴇᴀᴅʏ ᴀᴅᴍɪɴ\nᴜɪᴅ: ${uid}`);
    if (action === "remove" && index === -1) return send(`Ꭾʀᴏ | ⚠️ ᴛʜɪꜱ ᴜɪᴅ ɪꜱ ɴᴏᴛ ᴀ ʙᴏᴛ ᴀᴅᴍɪɴ\nᴜɪᴅ: ${uid}`);

    const previous = adminIDs.slice();
    if (action === "add") adminIDs.push(uid);
    else adminIDs.splice(index, 1);

    try {
      const configPath = global.client?.dirConfig;
      if (!configPath) throw new Error("Config path is not configured.");
      await fs.ensureDir(path.dirname(configPath));
      const tempPath = `${configPath}.tmp`;
      await fs.writeFile(tempPath, JSON.stringify(config, null, 2) + "\n", "utf8");
      await fs.move(tempPath, configPath, { overwrite: true });
    }
    catch (error) {
      config.adminBot = previous;
      adminIDs.splice(0, adminIDs.length, ...previous);
      return send(`Ꭾʀᴏ | ❌ ᴄᴏɴꜰɪɢ ꜱᴀᴠᴇ ꜰᴀɪʟᴇᴅ\n${String(error.message || error).slice(0, 250)}`);
    }

    return send(`Ꭾʀᴏ | ✅ ʙᴏᴛ ᴀᴅᴍɪɴ ${action === "add" ? "ᴀᴅᴅᴇᴅ" : "ʀᴇᴍᴏᴠᴇᴅ"}\n━━━━━━━━━━━━━━\nᴜɪᴅ: ${uid}`);
  }
};
