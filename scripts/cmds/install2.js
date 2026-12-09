"use strict";

const installer = require("./install.js");

module.exports = {
  config: {
    ...installer.config,
    name: "install2",
    aliases: ["installfromgithub"],
    role: 2,
    shortDescription: "Install a command from a URL or reply",
    longDescription: "Admin-only alias for the validated command installer",
    guide: "{pn} <URL> or reply to command code"
  },

  onStart: async function (context) {
    return installer.onStart(context);
  }
};
