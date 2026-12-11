const axios = require("axios");
const fs = require("fs");
const path = require("path");

module.exports = {
 config: {
 name: "install2",
 version: "3.0",
 author: "MaRuF",
 countDown: 3,
 role: 0,
 shortDescription: "Install from GitHub without restart",
 longDescription: "Install command directly from GitHub to scripts/cmds",
 category: "owner",
 guide: "{pn} Username/repo/path/to/file.js"
 },

 onStart: async function ({ api, event, args }) {
 if (!args[0]) {
 return api.sendMessage(
 "Usage: install2 Username/repo/path/to/file.js\nExample: install2 Username/repo/scripts/cmds/meme.js",
 event.threadID,
 event.messageID
 );
 }

 let input = args.join(" ").trim();

 if (input.includes("github.com")) {
 input = input.replace("https://github.com/", "").replace("http://github.com/", "");
 input = input.replace("/blob/", "/");
 }

 if (input.includes("raw.githubusercontent.com")) {
 input = input.replace("https://raw.githubusercontent.com/", "").replace("http://raw.githubusercontent.com/", "");
 const partsRaw = input.split("/");
 if (partsRaw.length >= 4) {
 input = `${partsRaw[0]}/${partsRaw[1]}/${partsRaw.slice(3).join("/")}`;
 }
 }

 const parts = input.split("/").filter(Boolean);

 if (parts.length < 3) {
 return api.sendMessage("Invalid format. Use: Username/repo/path/to/file.js", event.threadID, event.messageID);
 }

 const username = parts[0];
 const repo = parts[1];
 const filePath = parts.slice(2).join("/");
 const fileName = path.basename(filePath);
 const savePath = path.join(__dirname, fileName);

 for (const branch of ["main", "master"]) {
 const rawUrl = `https://raw.githubusercontent.com/${username}/${repo}/${branch}/${filePath}`;
 try {
 const response = await axios.get(rawUrl, {
 responseType: "text",
 timeout: 15000
 });

 if (!response.data) continue;

 fs.writeFileSync(savePath, response.data, "utf8");

 try {
 delete require.cache[require.resolve(savePath)];
 const newCommand = require(savePath);

 if (global.GoatBot && global.GoatBot.commands) {
 const commandName = newCommand.config?.name || fileName.replace(".js", "");
 global.GoatBot.commands.set(commandName.toLowerCase(), newCommand);
 if (newCommand.config?.aliases) {
 for (const alias of newCommand.config.aliases) {
 global.GoatBot.commands.set(alias.toLowerCase(), newCommand);
 }
 }
 }

 if (global.client && global.client.commands) {
 const commandName = newCommand.config?.name || fileName.replace(".js", "");
 global.client.commands.set(commandName.toLowerCase(), newCommand);
 }
 } catch (error) {
 console.log("Hot reload error:", error.message);
 }

 return api.sendMessage(
 `Successfully installed and loaded: ${fileName}\nPath: scripts/cmds/${fileName}\nSource: ${username}/${repo}/${branch}/${filePath}`,
 event.threadID,
 event.messageID
 );
 } catch (error) {
 continue;
 }
 }

 return api.sendMessage(
 `Failed to install. File not found.\nTried:\nhttps://raw.githubusercontent.com/${username}/${repo}/main/${filePath}\nhttps://raw.githubusercontent.com/${username}/${repo}/master/${filePath}`,
 event.threadID,
 event.messageID
 );
 }
};
