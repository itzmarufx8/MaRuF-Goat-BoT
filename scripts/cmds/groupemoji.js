module.exports = {
 config: {
 name: "groupemoji",
 version: "1.0",
 author: "—͞𝐏ʀɪᴍᴇ́",
 countDown: 5,
 role: 1,
 shortDescription: "Change group emoji",
 longDescription: "Change group main emoji",
 category: "group",
 guide: "{pn} <emoji>",
 aliases: ["emoji"]
 },

 onStart: async function ({ api, event, args }) {
 const { threadID, messageID } = event;
 const emoji = args[0];

 if (!emoji) {
 return api.sendMessage("Use: groupemoji <emoji>\nExample: groupemoji 😀", threadID, messageID);
 }

 try {
 await api.changeThreadEmoji(emoji, threadID);
 return api.sendMessage(`Group emoji changed to ${emoji}`, threadID, messageID);
 } catch (e) {
 return api.sendMessage(`Failed to change emoji: ${e.message}`, threadID, messageID);
 }
 }
};