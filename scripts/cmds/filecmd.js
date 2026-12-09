const fs = require("fs");
const path = require("path");

module.exports = {
 config: {
 name: "filecmd",
 aliases: ["file"],
 version: "1.0",
 author: "—͞𝐏ʀɪᴍᴇ́",
 role: 2,
 category: "system",
 guide: "{pn} <fileName>"
 },

 onStart: async function ({ args, message }) {
 if (!args[0]) {
 return message.reply("𝙋𝙡𝙚𝙖𝙨𝙚 𝙥𝙧𝙤𝙫𝙞𝙙𝙚 𝙛𝙞𝙡𝙚 𝙣𝙖𝙢𝙚!\n𝙀𝙭𝙖𝙢𝙥𝙡𝙚: 𝙛𝙞𝙡𝙚 𝙛𝙤𝙧𝙠");
 }

 const requestedName = path.basename(String(args[0]).trim());
 const fileName = requestedName.endsWith(".js") ? requestedName : `${requestedName}.js`;
 const filePath = path.resolve(__dirname, fileName);
 if (path.dirname(filePath) !== path.resolve(__dirname)) {
   return message.reply("Invalid file name.");
 }

 if (!fs.existsSync(filePath)) {
 return message.reply(`𝙁𝙞𝙡𝙚 𝙣𝙤𝙩 𝙛𝙤𝙪𝙣𝙙: ${args[0]}`);
 }

 const code = fs.readFileSync(filePath, "utf8");
 return message.reply(`𝙁𝙞𝙡𝙚: ${fileName}\n\n${code}`);
 }
};