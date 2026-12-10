"use strict";

const fs = require("fs");
const os = require("os");
const path = require("path");
const { create } = require("prime-qr");

module.exports = {
  config: {
    name: "qr",
    version: "1.0.0",
    author: "MaRuF",
    countDown: 5,
    role: 0,
    shortDescription: "Generate a QR code image",
    longDescription: "Create a QR code from the supplied text and send it as an image",
    category: "utility",
    guide: "{pn} <text>"
  },

  onStart: async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    const text = args.join(" ").trim();

    const reply = body =>
      api.sendMessage(body, threadID, null, messageID);

    if (!text) {
      return reply(
        "⚠️ ᴜꜱᴀɢᴇ: qr <text>\nᴇxᴀᴍᴘʟᴇ: qr Hello World"
      );
    }

    let tempDir;

    try {
      const qr = create(text, {
        errorCorrection: "M",
        scale: 10,
        margin: 4
      });

      const imageBuffer = qr.toPNG();
      tempDir = await fs.promises.mkdtemp(
        path.join(os.tmpdir(), "goat-qr-")
      );

      const imagePath = path.join(tempDir, "qr.png");
      await fs.promises.writeFile(imagePath, imageBuffer);

      await new Promise((resolve, reject) => {
        api.sendMessage(
          {
            body: "✅ ǫʀ ᴄᴏᴅᴇ ɢᴇɴᴇʀᴀᴛᴇᴅ\n━━━━━━━━━━━━━━━━\n📄 ᴛᴇxᴛ: " +
              (text.length > 120 ? text.slice(0, 117) + "..." : text),
            attachment: fs.createReadStream(imagePath)
          },
          threadID,
          error => error ? reject(error) : resolve(),
          messageID
        );
      });
    }
    catch (error) {
      console.error("[qr]", error);
      const reason = String(error?.message || "Unknown error").slice(0, 220);
      return reply(
        "❌ ǫʀ ɢᴇɴᴇʀᴀᴛɪᴏɴ ꜰᴀɪʟᴇᴅ\n━━━━━━━━━━━━━━━━\n" +
        "⚠️ " + reason
      );
    }
    finally {
      if (tempDir) {
        await fs.promises.rm(tempDir, {
          recursive: true,
          force: true
        }).catch(() => {});
      }
    }
  }
};
