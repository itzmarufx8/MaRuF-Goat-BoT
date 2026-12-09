module.exports = {
  config: {
    name: "profilepicture",
    aliases: ["pp"],
    version: "1.0",
    author: "—͞𝐏ʀɪᴍᴇ́",
    role: 0,
    category: "media",
    guide: "{pn} [@mention/reply/uid/link]"
  },

  onStart: async function ({ api, event, args, usersData }) {
    let uid = event.senderID;

    if (event.type == "message_reply") {
      uid = event.messageReply.senderID;
    } else if (Object.keys(event.mentions || {}).length > 0) {
      uid = Object.keys(event.mentions || {})[0];
    } else if (args[0]) {
      if (args[0].includes("facebook.com")) {
        uid = await api.getUID(args[0]);
      } else if (!isNaN(args[0])) {
        uid = args[0];
      }
    }

    try {
      const info = await api.getUserInfo(uid);
      const name = info[uid]?.name || "Unknown";
      const url = await usersData.getAvatarUrl(uid);
      const stream = await global.utils.getStreamFromURL(url);

      const stylish = `💫 𝗣𝗥𝗢𝗙𝗜𝗟𝗘 𝗣𝗜𝗖𝗧𝗨𝗥𝗘 ✨
🧸 𝗡𝗮𝗺𝗲 : ${name}`;

      return api.sendMessage({
        body: stylish,
        attachment: stream
      }, event.threadID, event.messageID);

    } catch (e) {
      return api.sendMessage(`😕__বেবি....! এর তহহহ প্রোফাইল পিকচার পাইলাম না গোহহহহ -!😒🥲`, event.threadID, event.messageID);
    }
  }
};