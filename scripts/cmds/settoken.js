module.exports = {
  config: {
    name: "settoken",
    version: "1.1.0",
    author: "MaRuF",
    countDown: 3,
    role: 2,
    description: { en: "Set a non-secret runtime environment variable." },
    category: "owner",
    guide: { en: "{pn} <KEY> <VALUE> (private chat only)" }
  },

  onStart: async function ({ args, message, event }) {
    if (event.isGroup) {
      return message.reply("For security, use this command only in a private chat.");
    }

    const key = String(args[0] || "").trim();
    const value = args.slice(1).join(" ");

    if (!/^[A-Z_][A-Z0-9_]*$/.test(key) || !value) {
      return message.reply("Usage: settoken KEY VALUE");
    }

    if (/(TOKEN|SECRET|PASSWORD|APPSTATE|COOKIE|API.?KEY)/i.test(key)) {
      return message.reply("Sensitive credentials must be configured in Railway Variables, not sent through Messenger.");
    }

    process.env[key] = value;
    return message.reply("Runtime variable set. This change resets when the bot restarts.");
  }
};
