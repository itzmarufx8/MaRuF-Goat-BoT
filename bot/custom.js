const { log } = global.utils;

const REFRESH_INTERVAL_MS = 48 * 60 * 60 * 1000;

module.exports = async function ({ api, getText }) {
  if (!api || typeof api.refreshFb_dtsg !== "function") {
    log.warn("FB_DTSG", "Refresh API is unavailable; automatic refresh is disabled.");
    return;
  }

  if (global.fbDtsgRefreshTimer) {
    clearInterval(global.fbDtsgRefreshTimer);
  }

  global.fbDtsgRefreshTimer = setInterval(async () => {
    try {
      await api.refreshFb_dtsg();
      log.success("FB_DTSG", getText("custom", "refreshedFb_dtsg"));
    } catch (error) {
      log.error("FB_DTSG", getText("custom", "refreshedFb_dtsgError"), error);
    }
  }, REFRESH_INTERVAL_MS);

  global.fbDtsgRefreshTimer.unref?.();
};
