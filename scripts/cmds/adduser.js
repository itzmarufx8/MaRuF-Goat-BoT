"use strict";

module.exports = {
  config: {
    name: "adduser",
    version: "4.0.0",
    author: "MaRuF",
    countDown: 5,
    role: 1,
    shortDescription: "Add a member by UID",
    longDescription: "Add a Facebook user to the current group",
    category: "group",
    guide: "{pn} <uid>"
  },

  onStart: async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    const uid = String(args[0] || "").trim();

    const reply = text => api.sendMessage(text, threadID, messageID);

    if (!/^\d{5,25}$/.test(uid)) {
      return reply("Ꭾʀᴏ | ⚠️ ᴜꜱᴀɢᴇ: adduser <uid>\nᴘʟᴇᴀꜱᴇ ᴘʀᴏᴠɪᴅᴇ ᴀ ᴠᴀʟɪᴅ ᴜɪᴅ.");
    }

    try {
      const info = await api.getThreadInfo(threadID);
      const botID = String(api.getCurrentUserID());
      const admins = Array.isArray(info?.adminIDs) ? info.adminIDs : [];
      const botIsAdmin = admins.some(item => String(item.id) === botID);

      if (!botIsAdmin) {
        return reply("Ꭾʀᴏ | ❌ ʙᴏᴛ ᴀᴅᴍɪɴ ᴘᴇʀᴍɪꜱꜱɪᴏɴ ɪꜱ ʀᴇQᴜɪʀᴇᴅ.");
      }

      if (admins.some(item => String(item.id) === uid)) {
        // Admins may still be group members; do not treat this as an error.
      }

      await api.addUserToGroup(uid, threadID);
      return reply(`Ꭾʀᴏ | ✅ ᴍᴇᴍʙᴇʀ ᴀᴅᴅᴇᴅ\n━━━━━━━━━━━━━━\nᴜɪᴅ: ${uid}`);
    }
    catch (error) {
      console.error("[adduser]", error);
      const reason = String(error?.message || "Unknown error").slice(0, 250);
      return reply(`Ꭾʀᴏ | ❌ ᴀᴅᴅ ᴍᴇᴍʙᴇʀ ꜰᴀɪʟᴇᴅ\n━━━━━━━━━━━━━━\nᴜɪᴅ: ${uid}\nʀᴇᴀꜱᴏɴ: ${reason}`);
    }
  }
};
