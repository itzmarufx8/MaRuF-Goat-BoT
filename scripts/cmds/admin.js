const fs = require("fs-extra");

module.exports = {
  config: {
    name: "admin",
    version: "2.0",
    author: "MaRuF",
    role: 2,
    category: "group",
    guide: "{pn} add/remove/list <uid>/reply"
  },

  onStart: async function ({ api, event, args, message }) {
    const { threadID, messageID, messageReply } = event;
    const config = global.GoatBot.config;
    const adminIDs = Array.isArray(config.adminBot) ? config.adminBot : [];
    const cmd = args[0]?.toLowerCase();

    const send = text => api.sendMessage(text, threadID, messageID);

    if (!cmd)
      return message.SyntaxError();

    const getUID = () => {
      const uid = args[1] || messageReply?.senderID;
      return uid && /^\\d+$/.test(String(uid)) ? String(uid) : null;
    };

    const getName = async uid => {
      try {
        const info = await api.getUserInfo(uid);
        return info?.[uid]?.name || uid;
      } catch {
        return uid;
      }
    };

    const saveConfig = () => {
      config.adminBot = adminIDs;
      fs.writeFileSync(
        global.client.dirConfig,
        JSON.stringify(config, null, 2)
      );
    };

    if (cmd === "list") {
      if (!adminIDs.length)
        return send("👑 Ꭺᴅᴍɪɴ Ꮮɪꜱᴛ\n\nᏁᴏ Ꭺᴅᴍɪɴꜱ ꜰᴏᴜɴᴅ.");

      const users = await Promise.all(
        adminIDs.map(async (id, index) => {
          const uid = String(id);
          return `${index + 1}. ${await getName(uid)} · ${uid}`;
        })
      );

      return send(`👑 Ꭺᴅᴍɪɴ Ꮮɪꜱᴛ\n\n${users.join("\n")}`);
    }

    if (cmd === "add" || cmd === "remove") {
      const uid = getUID();

      if (!uid)
        return send("⚠️ Ꮪᴜᴘᴘʟʏ ᴀ ᴠᴀʟɪᴅ Ꮜɪᴅ ᴏʀ ʀᴇᴘʟʏ ᴛᴏ ᴀ ᴜꜱᴇʀ.");

      const index = adminIDs.findIndex(id => String(id) === uid);
      const name = await getName(uid);

      if (cmd === "add") {
        if (index !== -1)
          return send(`⚠️ Ꭺʟʀᴇᴀᴅʏ Ꭺᴅᴍɪɴ\n✦ Ꮑᴀᴍᴇ: ${name}\n✦ Ꮜɪᴅ: ${uid}`);

        adminIDs.push(uid);
        try {
          saveConfig();
        } catch (error) {
          adminIDs.pop();
          return send(`❌ Ꮯᴏɴꜰɪɢ ꜱᴀᴠᴇ ꜰᴀɪʟᴇᴅ: ${error.message}`);
        }

        return send(`✅ Ꭺᴅᴍɪɴ Ꭺᴅᴅᴇᴅ\n✦ Ꮑᴀᴍᴇ: ${name}\n✦ Ꮜɪᴅ: ${uid}`);
      }

      if (index === -1)
        return send(`⚠️ Ꮑᴏᴛ Ꭺɴ Ꭺᴅᴍɪɴ\n✦ Ꮑᴀᴍᴇ: ${name}\n✦ Ꮜɪᴅ: ${uid}`);

      const removed = adminIDs.splice(index, 1)[0];
      try {
        saveConfig();
      } catch (error) {
        adminIDs.splice(index, 0, removed);
        return send(`❌ Ꮯᴏɴꜰɪɢ ꜱᴀᴠᴇ ꜰᴀɪʟᴇᴅ: ${error.message}`);
      }

      return send(`✅ Ꭺᴅᴍɪɴ Ꭱᴇᴍᴏᴠᴇᴅ\n✦ Ꮑᴀᴍᴇ: ${name}\n✦ Ꮜɪᴅ: ${uid}`);
    }

    return message.SyntaxError();
  }
};
