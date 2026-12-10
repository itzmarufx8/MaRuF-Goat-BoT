module.exports = {
  config: {
    name: "adduser",
    version: "3.0",
    author: "MaRuF",
    countDown: 5,
    role: 1,
    shortDescription: "Add user by UID",
    longDescription: "Add Facebook user to group",
    category: "group",
    guide: "{pn} <uid>"
  },

  onStart: async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    const uid = args[0]?.trim();

    if (!uid || !/^\d+$/.test(uid)) {
      return api.sendMessage(
        "⚠️ 𝐔𝐬𝐚𝐠𝐞 : adduser <uid>",
        threadID, messageID
      );
    }

    try {
      const info = await api.getThreadInfo(threadID);

      if (!info.adminIDs.some(admin => admin.id == api.getCurrentUserID())) {
        return api.sendMessage(
          "❌ 𝐁𝐨𝐭 𝐀𝐝𝐦𝐢𝐧 𝐏𝐞𝐫𝐦𝐢𝐬𝐬𝐢𝐨𝐧 𝐑𝐞𝐪𝐮𝐢𝐫𝐞𝐝",
          threadID, messageID
        );
      }

      await api.addUserToGroup(uid, threadID);

      return api.sendMessage(
        `╭─『 𝐒𝐔𝐂𝐂𝐄𝐒𝐒 』\n│ 𝐔𝐈𝐃 : ${uid}\n╰────────────`,
        threadID, messageID
      );

    } catch (error) {
      console.error("AddUser Error:", error);

      return api.sendMessage(
        `╭─『 𝐅𝐀𝐈𝐋𝐄𝐃 』\n│ 𝐔𝐈𝐃 : ${uid}\n│ 𝐑𝐞𝐚𝐬𝐨𝐧 : ${error.message || "Unknown error"}\n╰────────────`,
        threadID, messageID
      );
    }
  }
};