module.exports = {
 config: {
 name: "allgroup",
 version: "3.0",
 author: "—͞𝐏ʀɪᴍᴇ́",
 role: 2,
 category: "admin",
 aliases: ["allgc"],
 guide: "{pn} | reply with leave/ban/unban/add <serial>"
 },

 onStart: async function ({ api, event }) {
 const { threadID } = event;
 global.GoatBot.allgcCache = global.GoatBot.allgcCache || {};

 const threads = await api.getThreadList(100, null, ["INBOX"]);
 const groups = threads.filter(t => t.isGroup);

 if (groups.length === 0) {
 return api.sendMessage("╭─❍ 𝐍𝐎 𝐆𝐑𝐎𝐔𝐏 𝐅𝐎𝐔𝐍𝐃 ─❍─╮", threadID);
 }

 let msg = "╭─❍ 𝐀𝐋𝐋 𝐆𝐑𝐎𝐔𝐏𝐒 ─❍─╮\n";
 msg += `│ ✦ 𝐓𝐨𝐭𝐚𝐥: ${groups.length}\n`;
 msg += "├───────────────────\n";

 groups.forEach((g, i) => {
 msg += `│ ${i + 1}. ${g.name || "𝐔𝐧𝐧𝐚𝐦𝐞𝐝 𝐆𝐫𝐨𝐮𝐩"}\n`;
 msg += `│ ❖ 𝐈𝐃: ${g.threadID}\n`;
 msg += "│\n";
 });

 msg += "╰───────────────────╯\n";
 msg += "✧ 𝐑𝐞𝐩𝐥𝐲 𝐓𝐡𝐢𝐬 𝐌𝐬𝐠:\n";
 msg += " ➤ 𝐥𝐞𝐚𝐯𝐞 <𝐧𝐨>\n";
 msg += " ➤ 𝐛𝐚𝐧 <𝐧𝐨>\n";
 msg += " ➤ 𝐮𝐧𝐛𝐚𝐧 <𝐧𝐨>\n";
 msg += " ➤ 𝐚𝐝𝐝 <𝐧𝐨>";

 api.sendMessage(msg, threadID, (err, info) => {
 global.GoatBot.allgcCache[info.messageID] = groups;
 });
 },

 onChat: async function ({ api, event }) {
 const { threadID, messageID, body, messageReply, senderID } = event;
 const adminIDs = (global.GoatBot.config.adminBot || []).map(String);
 if (!adminIDs.includes(String(senderID))) return;
 if (!messageReply || !body) return;

 global.GoatBot.allgcCache = global.GoatBot.allgcCache || {};
 global.GoatBot.bannedGroups = global.GoatBot.bannedGroups || {};

 const cache = global.GoatBot.allgcCache[messageReply.messageID];
 if (!cache) return;

 const args = body.trim().split(/\s+/);
 const action = args[0]?.toLowerCase();
 const serials = args.slice(1).map(n => parseInt(n)).filter(n =>!isNaN(n));

 if (!["leave", "ban", "unban", "add"].includes(action)) return;
 if (serials.length === 0) {
 return api.sendMessage(`╭─❍ 𝐈𝐧𝐯𝐚𝐥𝐢𝐝 𝐔𝐬𝐞\n│ ➤ ${action} 1\n╰───────────────────`, threadID, messageID);
 }

 for (let num of serials) {
 const group = cache[num - 1];
 if (!group) {
 await api.sendMessage(`╭─❍ 𝐒𝐞𝐫𝐢𝐚𝐥 ${num} 𝐍𝐨𝐭 𝐅𝐨𝐮𝐧𝐝`, threadID, messageID);
 continue;
 }

 const gid = group.threadID;
 const gname = group.name || "𝐔𝐧𝐧𝐚𝐦𝐞𝐝";

 if (action === "leave") {
 try {
 await api.removeUserFromGroup(api.getCurrentUserID(), gid);
 await api.sendMessage(`╭─✅ 𝐋𝐄𝐅𝐓 𝐃𝐎𝐍𝐄\n│ ${num}. ${gname}\n│ ❖ ${gid}\n╰───────────────────`, threadID, messageID);
 } catch {
 await api.sendMessage(`╭─❌ 𝐋𝐄𝐅𝐓 𝐅𝐀𝐈𝐋𝐄𝐃\n│ ${num}. ${gname}\n╰───────────────────`, threadID, messageID);
 }
 }

 if (action === "ban") {
 global.GoatBot.bannedGroups[gid] = true;
 await api.sendMessage(`╭─🚫 𝐁𝐀𝐍𝐍𝐄𝐃\n│ ${num}. ${gname}\n│ ❖ ${gid}\n╰───────────────────`, threadID, messageID);
 }

 if (action === "unban") {
 delete global.GoatBot.bannedGroups[gid];
 await api.sendMessage(`╭─✅ 𝐔𝐍𝐁𝐀𝐍𝐍𝐄𝐃\n│ ${num}. ${gname}\n│ ❖ ${gid}\n╰───────────────────`, threadID, messageID);
 }

 if (action === "add") {
 try {
 await api.addUserToGroup(senderID, gid);
 await api.sendMessage(`╭─✅ 𝐀𝐃𝐃𝐄𝐃 𝐘𝐎𝐔\n│ ${num}. ${gname}\n│ ❖ ${gid}\n╰───────────────────`, threadID, messageID);
 } catch {
 await api.sendMessage(`╭─❌ 𝐀𝐃𝐃 𝐅𝐀𝐈𝐋𝐄𝐃\n│ 𝐁𝐨𝐭 𝐍𝐨𝐭 𝐀𝐝𝐦𝐢𝐧 𝐈𝐧 ${gname}\n╰───────────────────`, threadID, messageID);
 }
 }
 }
 }
};