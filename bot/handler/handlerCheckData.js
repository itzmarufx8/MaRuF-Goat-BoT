const { db, utils, GoatBot } = global;
const { config } = GoatBot;
const { log, getText } = utils;
const { creatingThreadData, creatingUserData } = global.client.database;

module.exports = async function (usersData, threadsData, event) {
  const threadID = event.threadID;
  const senderID = event.senderID || event.author || event.userID;

  // E2EE threads are not available through the normal Graph API path.
  // Skip thread creation for them, but still ensure the sender's user record.
  if (threadID && !event.isE2EE) {
    global.temp.createThreadDataError ||= [];

    if (!global.temp.createThreadDataError.includes(threadID)) {
      const pendingThread = creatingThreadData.find(item => String(item.threadID) === String(threadID));
      const threadExists = db.allThreadData.some(item => String(item.threadID) === String(threadID));

      if (pendingThread) {
        try {
          await pendingThread.promise;
        } catch (error) {
          log.warn("DATABASE", `Pending thread creation failed for ${threadID}`, error);
        }
      } else if (!threadExists) {
        try {
          const threadData = await threadsData.create(threadID);
          log.info("DATABASE", `New Thread: ${threadID} | ${threadData.threadName} | ${config.database.type}`);
        } catch (error) {
          if (error.name !== "DATA_ALREADY_EXISTS") {
            const errorText = String(error?.message || error);
            const transientFacebookThreadError =
              /1357004|Sorry, something went wrong/i.test(errorText) ||
              String(error?.error || "") === "1357004";

            if (transientFacebookThreadError) {
              try {
                const participantIDs = Array.isArray(event.participantIDs) ? event.participantIDs : [];
                const fallbackThreadInfo = {
                  threadName: event.threadName || (event.isGroup ? `Group ${threadID}` : `Chat ${threadID}`),
                  userInfo: participantIDs.map(id => ({
                    id: String(id),
                    name: "",
                    gender: null
                  })),
                  adminIDs: [],
                  nicknames: {},
                  threadType: event.isGroup ? 2 : 1,
                  threadTheme: null,
                  emoji: null,
                  imageSrc: null,
                  approvalMode: false
                };

                await threadsData.create(threadID, fallbackThreadInfo);
                log.warn("DATABASE", `Facebook thread info unavailable for ${threadID}; using minimal local thread data so commands remain available`);
              } catch (fallbackError) {
                global.temp.createThreadDataError.push(threadID);
                log.err("DATABASE", `Fallback thread creation failed for ${threadID}`, fallbackError);
              }
            } else {
              global.temp.createThreadDataError.push(threadID);
              log.err("DATABASE", getText("handlerCheckData", "cantCreateThread", threadID), error);
            }
          }
        }
      }
    }
  }

  // Do not return early when a thread already exists: new participants still
  // need their user record created.
  if (senderID) {
    const pendingUser = creatingUserData.find(item => String(item.userID) === String(senderID));
    const userExists = db.allUserData.some(item => String(item.userID) === String(senderID));

    if (pendingUser) {
      try {
        await pendingUser.promise;
      } catch (error) {
        log.warn("DATABASE", `Pending user creation failed for ${senderID}`, error);
      }
    } else if (!userExists) {
      try {
        const userData = await usersData.create(senderID);
        log.info("DATABASE", `New User: ${senderID} | ${userData.name} | ${config.database.type}`);
      } catch (error) {
        if (error.name !== "DATA_ALREADY_EXISTS") {
          log.err("DATABASE", getText("handlerCheckData", "cantCreateUser", senderID), error);
        }
      }
    }
  }
};
