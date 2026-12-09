module.exports = {
 config: {
 name: "admin",
 version: "1.0",
 author: "—͞𝐏ʀɪᴍᴇ́",
 role: 2,
 category: "group",
 guide: "{pn} add/remove/list <uid>/reply"
 },

 onStart: async function ({ api, event, args }) {
 const { threadID, messageID } = event;

 if (!args[0]) {
 return api.sendMessage(`━━━━━━━━━━━━━━━━━━━━\n❌ Error Syntax\n━━━━━━━━━━━━━━━━━━━━\nUse: help admin`, threadID, messageID);
 }

 const cmd = args[0].toLowerCase();
 const adminIDs = global.GoatBot.config.adminBot || [];
 const saveConfig = () => require("fs-extra").writeFileSync(global.client.dirConfig, JSON.stringify(global.GoatBot.config, null, 2));

 if (cmd == "list") {
 let msg = `━━━━━━━━━━━━━━━━━━━━\n👑 BOT ADMIN LIST\n━━━━━━━━━━━━━━━━━━━━\n`;
 for (let i = 0; i < adminIDs.length; i++) {
 try {
 const info = await api.getUserInfo(adminIDs[i]);
 msg += `${i + 1}. ${info[adminIDs[i]].name} - ${adminIDs[i]}\n`;
 } catch { msg += `${i + 1}. ${adminIDs[i]}\n`; }
 }
 return api.sendMessage(msg + "━━━━━━━━━━━━━━━━━━━━", threadID, messageID);
 }

 if (cmd == "add") {
 let uid = args[1] || (event.messageReply? event.messageReply.senderID : null);
 if (!uid) return api.sendMessage(`❌ admin add er jonno UID dao ba reply dao\nEx: admin add 1000...`, threadID, messageID);
 uid = uid.replace(/[^0-9]/g, "");
 try {
 const uInfo = await api.getUserInfo(uid);
 const uName = uInfo[uid].name;
 if (adminIDs.map(String).includes(uid)) return api.sendMessage(`⚠️ Already Admin: ${uName}`, threadID, messageID);
 adminIDs.push(uid);
 saveConfig();
 return api.sendMessage(`✅ ADMIN ADDED\n👤 ${uName}\n🆔 ${uid}`, threadID, messageID);
 } catch { return api.sendMessage(`❌ UID Not Found`, threadID, messageID); }
 }

 if (cmd == "remove") {
 let uid = args[1] || (event.messageReply? event.messageReply.senderID : null);
 if (!uid) return api.sendMessage(`❌ admin remove er jonno UID dao ba reply dao\nEx: admin remove 1000...`, threadID, messageID);
 uid = uid.replace(/[^0-9]/g, "");
 try {
 const uInfo = await api.getUserInfo(uid);
 const uName = uInfo[uid].name;
 if (!adminIDs.includes(uid)) return api.sendMessage(`⚠️ Not Admin: ${uName}`, threadID, messageID);
 global.GoatBot.config.adminBot = adminIDs.filter(id => String(id) !== uid);
 saveConfig();
 return api.sendMessage(`❌ ADMIN REMOVED\n👤 ${uName}\n🆔 ${uid}`, threadID, messageID);
 } catch { return api.sendMessage(`❌ UID Not Found`, threadID, messageID); }
 }

 return api.sendMessage(`❌ Error Syntax\nUse: help admin`, threadID, messageID);
 }
};