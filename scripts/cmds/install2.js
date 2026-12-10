"use strict";

const installer = require("./install.js");

module.exports = {
  config: {
    name: "install2",
    version: "2.0.0",
    author: "MaRuF",
    countDown: 3,
    role: 2,
    shortDescription: "Install a command from code or URL",
    longDescription: "Use the shared validated command installer",
    category: "owner",
    guide: "{pn} <URL> or reply to command code"
  },

  onStart: async function (context) {
    return installer.onStart(context);
  },

  onReaction: async function (context) {
    if (typeof installer.onReaction !== "function") return;
    return installer.onReaction(context);
  }
};
