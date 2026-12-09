module.exports = {
  config: {
    name: "uid",
    version: "1.2",
    author: "MaRuF",
    role: 0,
    category: "utility",
    guide: "{pn} [@mention/reply]"
  },

  onStart: async function ({ api, event }) {
    const { mentions, type, messageReply, senderID, threadID, messageID } = event;
    let uid = senderID;

    if (type === "message_reply" && messageReply?.senderID) {
      uid = messageReply.senderID;
    } else if (mentions && Object.keys(mentions).length > 0) {
      uid = Object.keys(mentions)[0];
    }

    if (!uid) {
      return api.sendMessage("Could not determine the user ID.", threadID, messageID);
    }

    return api.sendMessage(String(uid), threadID, messageID);
  }
};
