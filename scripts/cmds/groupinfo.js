module.exports = {
 config: {
 name: "groupinfo",
 aliases: ["gcinfo"],
 version: "1.0",
 author: "—͞𝐏ʀɪᴍᴇ́",
 role: 0,
 category: "group",
 guide: "{pn}"
 },

 onStart: async function ({ api, event }) {
 try {
 const info = await api.getThreadInfo(event.threadID);
 const msg = `━━━━━━━━━━━━━━━━━━━━
💫___GROUP INFO___💫
━━━━━━━━━━━━━━━━━━━━
👑 Name: ${info.threadName || "Unnamed"}
🆔 TID: ${event.threadID}
👥 Members: ${(info.participantIDs || []).length}
🛡️ Admins: ${(info.adminIDs || []).length}
🔒 Approval: ${info.approvalMode ? "On" : "Off"}
💬 Emoji: ${info.emoji || "None"}
━━━━━━━━━━━━━━━━━━━━`;
 return api.sendMessage(msg, event.threadID, event.messageID);
 } catch (e) {
 return api.sendMessage("❌ Group info load failed", event.threadID, event.messageID);
 }
 }
};