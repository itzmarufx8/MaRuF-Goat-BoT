const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
 config: {
 name: "delete",
 aliases: [],
 version: "1.0.0",
 author: "𝐌𝐚𝐑𝐮𝐅",
 countDown: 0,
 role: 2,
 description: {
 en: "Unload commands and sync intentional deletions to GitHub."
 },
 category: "admin",
 guide: {
 en: "{pn} <command>\n{pn} <command1> <command2> ...\n{pn} sync"
 }
 },

 onStart: async function ({ message, args }) {
 const GoatBot = global.GoatBot;
 const TOKEN = process.env.GITHUB_TOKEN;

 const OWNER = "itzmarufx8";
 const REPO = "MaRuF-Goat-BoT";
 const BRANCH = "main";
 const COMMAND_DIR = "scripts/cmds";

 const deletedFile = path.join(
 process.cwd(),
 "database",
 "deletedCommands.json"
 );

 function loadDeletedCommands() {
 try {
 if (!fs.existsSync(deletedFile)) {
 fs.ensureDirSync(path.dirname(deletedFile));
 fs.writeFileSync(
 deletedFile,
 JSON.stringify([], null, 2)
 );
 return [];
 }

 const data = fs.readJsonSync(deletedFile);

 if (!Array.isArray(data)) {
 return [];
 }

 return [...new Set(
 data
 .map(String)
 .map(name => name.replace(/\.js$/i, "").trim())
 .filter(Boolean)
 )];
 } catch {
 return [];
 }
 }

 function saveDeletedCommands(commands) {
 fs.writeJsonSync(
 deletedFile,
 [...new Set(commands)].sort(),
 { spaces: 2 }
 );
 }

 function normalizeCommand(name) {
 return String(name)
 .trim()
 .replace(/^!+/, "")
 .replace(/\.js$/i, "")
 .toLowerCase();
 }

 function findCommand(name) {
 const normalized = normalizeCommand(name);

 if (!GoatBot || !GoatBot.commands) {
 return null;
 }

 let command = GoatBot.commands.get(normalized);

 if (command) {
 return command;
 }

 if (GoatBot.aliases && GoatBot.aliases.get) {
 const mainName = GoatBot.aliases.get(normalized);

 if (mainName) {
 command = GoatBot.commands.get(mainName);

 if (command) {
 return command;
 }
 }
 }

 for (const [commandName, commandData] of GoatBot.commands) {
 const aliases = commandData?.config?.aliases || [];

 if (
 String(commandName).toLowerCase() === normalized ||
 aliases.some(
 alias =>
 String(alias).toLowerCase() === normalized
 )
 ) {
 return commandData;
 }
 }

 return null;
 }

 function getCommandName(command, fallback) {
 return normalizeCommand(
 command?.config?.name || fallback
 );
 }

 function unloadCommand(name) {
 const normalized = normalizeCommand(name);

 let command = GoatBot.commands.get(normalized);
 let commandName = normalized;

 if (!command && GoatBot.aliases && GoatBot.aliases.get) {
 const mainName = GoatBot.aliases.get(normalized);

 if (mainName) {
 commandName = String(mainName).toLowerCase();
 command = GoatBot.commands.get(mainName);
 }
 }

 if (!command) {
 for (const [key, data] of GoatBot.commands) {
 const aliases = data?.config?.aliases || [];

 if (
 String(key).toLowerCase() === normalized ||
 aliases.some(
 alias =>
 String(alias).toLowerCase() === normalized
 )
 ) {
 command = data;
 commandName = String(key).toLowerCase();
 break;
 }
 }
 }

 if (!command) {
 return {
 success: false,
 name: normalized
 };
 }

 const realName = getCommandName(command, commandName);

 GoatBot.commands.delete(commandName);
 GoatBot.commands.delete(normalized);

 if (GoatBot.aliases && GoatBot.aliases.entries) {
 for (const [alias, target] of GoatBot.aliases.entries()) {
 if (
 String(target).toLowerCase() ===
 String(commandName).toLowerCase()
 ) {
 GoatBot.aliases.delete(alias);
 }

 if (
 String(target).toLowerCase() ===
 String(realName).toLowerCase()
 ) {
 GoatBot.aliases.delete(alias);
 }
 }
 }

 return {
 success: true,
 name: realName
 };
 }

 async function githubRequest(query, variables) {
 const response = await axios.post(
 "https://api.github.com/graphql",
 {
 query,
 variables
 },
 {
 headers: {
 Authorization: `Bearer ${TOKEN}`,
 "Content-Type": "application/json",
 Accept: "application/vnd.github+json",
 "User-Agent": "Prime-Bot"
 },
 timeout: 30000
 }
 );

 if (response.data?.errors?.length) {
 throw new Error(
 response.data.errors
 .map(error => error.message)
 .join(", ")
 );
 }

 return response.data.data;
 }

 async function githubFileExists(filePath) {
 const url =
 `https://api.github.com/repos/${OWNER}/${REPO}/contents/${filePath}`;

 try {
 const response = await axios.get(url, {
 headers: {
 Authorization: `Bearer ${TOKEN}`,
 Accept: "application/vnd.github+json",
 "User-Agent": "Prime-Bot"
 },
 params: {
 ref: BRANCH
 },
 timeout: 30000
 });

 return {
 exists: true,
 sha: response.data.sha
 };
 } catch (error) {
 if (error.response?.status === 404) {
 return {
 exists: false,
 sha: null
 };
 }

 throw error;
 }
 }

 async function syncToGitHub(commands) {
 if (!TOKEN) {
 throw new Error(
 "GITHUB_TOKEN environment variable is missing."
 );
 }

 const filesToDelete = [];

 for (const command of commands) {
 const normalized = normalizeCommand(command);

 if (!normalized) {
 continue;
 }

 const filePath =
 `${COMMAND_DIR}/${normalized}.js`;

 const result = await githubFileExists(filePath);

 if (result.exists) {
 filesToDelete.push(filePath);
 }
 }

 if (filesToDelete.length === 0) {
 return {
 deleted: [],
 skipped: commands
 };
 }

 const headQuery = `
 query(
 $owner: String!,
 $repo: String!,
 $qualifiedName: String!
 ) {
 repository(
 owner: $owner,
 name: $repo
 ) {
 ref(
 qualifiedName: $qualifiedName
 ) {
 target {
 oid
 }
 }
 }
 }
 `;

 const headData = await githubRequest(
 headQuery,
 {
 owner: OWNER,
 repo: REPO,
 qualifiedName: `refs/heads/${BRANCH}`
 }
 );

 const headOid =
 headData?.repository?.ref?.target?.oid;

 if (!headOid) {
 throw new Error(
 `Could not find branch: ${BRANCH}`
 );
 }

 const mutation = `
 mutation(
 $input: CreateCommitOnBranchInput!
 ) {
 createCommitOnBranch(
 input: $input
 ) {
 commit {
 oid
 url
 }
 }
 }
 `;

 const deletions = filesToDelete.map(filePath => ({
 path: filePath
 }));

 const mutationData = await githubRequest(
 mutation,
 {
 input: {
 branch: {
 repositoryNameWithOwner:
 `${OWNER}/${REPO}`,
 branchName: BRANCH
 },
 message: {
 headline:
 "delete: remove commands"
 },
 expectedHeadOid: headOid,
 fileChanges: {
 deletions
 }
 }
 }
 );

 const commit =
 mutationData?.createCommitOnBranch?.commit;

 if (!commit?.oid) {
 throw new Error(
 "GitHub commit was not created."
 );
 }

 return {
 deleted: filesToDelete,
 skipped: commands.filter(command =>
 !filesToDelete.includes(
 `${COMMAND_DIR}/${normalizeCommand(command)}.js`
 )
 ),
 commit
 };
 }

 if (!args.length) {
 return message.reply(
 "❌ Use:\n\n" +
 "!delete <command>\n" +
 "!delete <command1> <command2> ...\n" +
 "!delete sync"
 );
 }

 const action = normalizeCommand(args[0]);

 if (action === "sync" && args.length === 1) {
 const pending = loadDeletedCommands();

 if (!pending.length) {
 return message.reply(
 "ℹ️ No pending command deletion."
 );
 }

 if (!TOKEN) {
 return message.reply(
 "❌ GITHUB_TOKEN missing.\n\n" +
 ".env file e GITHUB_TOKEN set koro."
 );
 }

 try {
 const result = await syncToGitHub(pending);

 if (!result.deleted.length) {
 return message.reply(
 "ℹ️ No matching command files found on GitHub.\n\n" +
 `Pending: ${pending.join(", ")}`
 );
 }

 saveDeletedCommands([]);

 return message.reply(
 "✅ GitHub Sync Successful\n\n" +
 `🗑️ Deleted: ${result.deleted.length}\n` +
 `📦 Commit: 1\n\n` +
 `${result.deleted
 .map(file => `• ${file}`)
 .join("\n")}`
 );
 } catch (error) {
 return message.reply(
 "❌ GitHub Sync Failed\n\n" +
 `${error.message}`
 );
 }
 }

 if (action === "sync" && args.length > 1) {
 return message.reply(
 "❌ Use only:\n\n!delete sync"
 );
 }

 const requested = [
 ...new Set(
 args
 .map(normalizeCommand)
 .filter(Boolean)
 )
 ];

 const pending = loadDeletedCommands();

 const unloaded = [];
 const notFound = [];

 for (const name of requested) {
 const command = findCommand(name);

 if (!command) {
 notFound.push(name);
 continue;
 }

 const result = unloadCommand(name);

 if (result.success) {
 unloaded.push(result.name);
 } else {
 notFound.push(name);
 }
 }

 const updatedPending = [
 ...new Set([
 ...pending,
 ...unloaded
 ])
 ];

 saveDeletedCommands(updatedPending);

 const output = [];

 if (unloaded.length) {
 output.push(
 "✅ Command Unloaded\n\n" +
 unloaded
 .map(name => `• ${name}`)
 .join("\n")
 );
 }

 if (notFound.length) {
 output.push(
 "⚠️ Not Loaded\n\n" +
 notFound
 .map(name => `• ${name}`)
 .join("\n")
 );
 }

 if (unloaded.length) {
 output.push(
 "💾 Pending GitHub Deletion\n\n" +
 "Use !delete sync to remove these files from GitHub."
 );
 }

 if (!output.length) {
 output.push(
 "❌ No valid command found."
 );
 }

 return message.reply(
 output.join("\n\n")
 );
 }
};
