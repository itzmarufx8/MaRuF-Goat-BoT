"use strict";

const fs = require("fs-extra");
const path = require("path");

const restartStatePath = path.join(process.cwd(), "database", "restart.json");

module.exports = {
  config: {
    name: "restart",
    version: "1.1.0",
    author: "MaRuF",
    role: 2,
    category: "owner",
    guide: "{pn}"
  },

  onLoad({ api }) {
    if (!fs.existsSync(restartStatePath)) return;

    let state;
    try {
      state = fs.readJsonSync(restartStatePath);
    } catch (error) {
      global.utils.log.warn("RESTART", "Could not read restart state", error);
      fs.removeSync(restartStatePath);
      return;
    }

    setTimeout(async () => {
      try {
        if (state?.threadID) {
          await api.sendMessage(
            `◈ Restart completed in ${((Date.now() - state.startedAt) / 1000).toFixed(2)}s`,
            state.threadID
          );
        }
      } catch (error) {
        global.utils.log.warn("RESTART", "Could not send restart confirmation", error);
      } finally {
        fs.removeSync(restartStatePath);
      }
    }, 1500);
  },

  onStart({ api, event }) {
    fs.ensureDirSync(path.dirname(restartStatePath));
    fs.writeJsonSync(restartStatePath, {
      threadID: event.threadID,
      startedAt: Date.now()
    });

    api.sendMessage(
      "◈ Restarting the bot...",
      event.threadID,
      () => process.exit(2),
      event.messageID
    );
  }
};
