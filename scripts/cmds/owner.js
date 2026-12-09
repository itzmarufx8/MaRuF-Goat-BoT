module.exports = {
  config: {
    name: "owner",
    version: "1.1.0",
    author: "MaRuF",
    role: 0,
    category: "info",
    shortDescription: "Show bot developer information",
    longDescription: "Show public project information",
    guide: { en: "{pn}owner" }
  },

  onStart: async function ({ message }) {
    return message.reply(
      "╭━━━ 👑 BOT DEVELOPER ━━━╮\n" +
      "┃ Developer: MaRuF\n" +
      "┃ Project: MaRuF GoatBot\n" +
      "┃ GitHub: https://github.com/itzmarufx8/MaRuF-Goat-BoT\n" +
      "╰━━━━━━━━━━━━━━━━━━━━━━╯"
    );
  }
};
