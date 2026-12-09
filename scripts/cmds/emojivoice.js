const axios = require("axios");

const fs = require("fs-extra");

const path = require("path");

const cooldowns = new Map();

const activeGroups = new Set();


module.exports = {

  config: {

    name: "emojivoice",

    aliases: ["ev"],

    version: "8.0.0",

    author: "𝐌𝐚𝐑𝐮𝐅",

    countDown: 5,

    role: 0,

    shortDescription: "Sends a cute girl's voice when an emoji is used 😍",

    longDescription: "One emoji triggers multiple voices, sent randomly 😘",

    category: "system",

    guide: { en: "{pn} on/off" }

  },


  onStart: async function ({ event, args, message, role }) {

    const threadID = String(event.threadID);

    const action = (args[0] || "").toLowerCase();

    if ((action === "on" || action === "off") && role < 1) {
      return message.reply("Only group admins can change Emoji Voice settings.");
    }


    if (action === "on") {

      if (activeGroups.has(threadID)) {

        return message.reply("⚠️ Emoji Voice is already enabled in this group!");

      }


      activeGroups.add(threadID);

      return message.reply("✅ Emoji Voice has been enabled in this group! 🎙️");

    }


    if (action === "off") {

      if (!activeGroups.has(threadID)) {

        return message.reply("⚠️ Emoji Voice is already disabled in this group!");

      }


      activeGroups.delete(threadID);

      return message.reply("🔕 Emoji Voice has been disabled in this group!");

    }


    return message.reply("⚙️ Emoji Voice Settings\n\n» ev on - Enable\n» ev off - Disable");

  },


  onChat: async function ({ event, message }) {

    const { body, senderID, threadID } = event;

    if (!body) return;


    if (!activeGroups.has(String(threadID))) return;


    const emojiAudioMap = {

      "🥱": ["https://files.catbox.moe/9pou40.mp3","https://files.catbox.moe/60cwcg.mp3"],

      "😁": ["https://files.catbox.moe/60cwcg.mp3"],

      "😌": ["https://files.catbox.moe/epqwbx.mp3"],

      "🥺": ["https://files.catbox.moe/wc17iq.mp3","https://files.catbox.moe/dv9why.mp3"],

      "🤭": ["https://files.catbox.moe/cu0mpy.mp3"],

      "😅": ["https://files.catbox.moe/jl3pzb.mp3"],

      "😏": ["https://files.catbox.moe/z9e52r.mp3"],

      "😞": ["https://files.catbox.moe/tdimtx.mp3"],

      "🤫": ["https://files.catbox.moe/0uii99.mp3"],

      "🍼": ["https://files.catbox.moe/p6ht91.mp3"],

      "🤔": ["https://files.catbox.moe/hy6m6w.mp3"],

      "🥰": ["https://files.catbox.moe/dv9why.mp3"],

      "🤦": ["https://files.catbox.moe/ivlvoq.mp3"],

      "😘": ["https://files.catbox.moe/ma2jlz.mp4","https://files.catbox.moe/37dqpx.mp3"],

      "😑": ["https://files.catbox.moe/p78xfw.mp3"],

      "😢": ["https://files.catbox.moe/shxwj1.mp3"],

      "🙊": ["https://files.catbox.moe/3bejxv.mp3"],

      "🤨": ["https://files.catbox.moe/4aci0r.mp3"],

      "😡": ["https://files.catbox.moe/shxwj1.mp3","https://files.catbox.moe/h9ekli.mp3"],

      "🤬": ["https://files.catbox.moe/shxwj1.mp3","https://files.catbox.moe/h9ekli.mp3"],

      "🙈": ["https://files.catbox.moe/3qc90y.mp3"],

      "😍": ["https://files.catbox.moe/qjfk1b.mp3"],

      "😭": ["https://files.catbox.moe/itm4g0.mp3"],

      "😱": ["https://files.catbox.moe/mu0kka.mp3"],

      "😻": ["https://files.catbox.moe/y8ul2j.mp3"],

      "😿": ["https://files.catbox.moe/tqxemm.mp3"],

      "💔": ["https://files.catbox.moe/6yanv3.mp3"],

      "🤣": ["https://files.catbox.moe/2sweut.mp3","https://files.catbox.moe/jl3pzb.mp3"],

      "🥹": ["https://files.catbox.moe/jf85xe.mp3"],

      "বট": ["https://files.catbox.moe/3u6shs.mp3"],

      "🫣": ["https://files.catbox.moe/ttb6hi.mp3"],

      "🐸": ["https://files.catbox.moe/utl83s.mp3","https://files.catbox.moe/sg6ugl.mp3"],

      "💋": ["https://files.catbox.moe/37dqpx.mp3"],

      "🫦": ["https://files.catbox.moe/61w3i0.mp3"],

      "😴": ["https://files.catbox.moe/rm5ozj.mp3"],

      "🙏": ["https://files.catbox.moe/7avi7u.mp3"],

      "😼": ["https://files.catbox.moe/4oz916.mp3"],

      "🖕": ["https://files.catbox.moe/593u3j.mp3","https://files.catbox.moe/dtua60.mp3"],

      "🥵": ["https://files.catbox.moe/l90704.mp3"],

      "🙂": ["https://files.catbox.moe/4oks08.mp3"],

      "😒": ["https://files.catbox.moe/mt5il0.mp3"],

      "😓": ["https://files.catbox.moe/zh3mdg.mp3"],

      "🤧": ["https://files.catbox.moe/zh3mdg.mp3"],

      "🙄": ["https://files.catbox.moe/vgzkeu.mp3"]

    };


    const triggerKey = body.trim().toLowerCase();

    let audioList = emojiAudioMap[body.trim()];


    if (!audioList) {

      const foundKey = Object.keys(emojiAudioMap).find(

        k => k.toLowerCase() === triggerKey

      );


      if (foundKey) {

        audioList = emojiAudioMap[foundKey];

      }

    }


    if (!audioList) return;


    const cooldownKey = `${senderID}_${triggerKey}`;

    const now = Date.now();

    const cooldownTime = 3 * 60 * 1000;


    if (cooldowns.has(cooldownKey)) {

      const expirationTime = cooldowns.get(cooldownKey);

      if (now < expirationTime) return;

    }


    cooldowns.set(cooldownKey, now + cooldownTime);

    if (cooldowns.size > 5000) {
      for (const [key, expiresAt] of cooldowns) {
        if (expiresAt <= now) cooldowns.delete(key);
      }
    }


    const audioUrl = audioList[

      Math.floor(Math.random() * audioList.length)

    ];


    const cacheDir = path.join(__dirname, "cache");


    fs.ensureDirSync(cacheDir);


    const extension = new URL(audioUrl).pathname.toLowerCase().endsWith('.mp4') ? '.mp4' : '.mp3';
    const filePath = path.join(
      cacheDir,
      `${encodeURIComponent(triggerKey)}_${Date.now()}_${Math.floor(Math.random() * 1000)}${extension}`
    );

    try {
      const response = await axios.get(audioUrl, {
        responseType: 'arraybuffer',
        timeout: 15000,
        maxContentLength: 10 * 1024 * 1024,
        maxBodyLength: 10 * 1024 * 1024
      });

      await fs.writeFile(filePath, Buffer.from(response.data));
      await message.reply({ attachment: fs.createReadStream(filePath) });
    } catch (error) {
      console.error('[EMOJI-VOICE] Audio send failed:', error.message);
    } finally {
      try {
        await fs.remove(filePath);
      } catch (cleanupError) {
        console.error('[EMOJI-VOICE] Cache cleanup failed:', cleanupError.message);
      }
    }
}

};