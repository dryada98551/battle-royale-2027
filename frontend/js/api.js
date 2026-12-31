(function (global) {
  function getConfig() {
    return global.BR2027_CONFIG || {};
  }

  function isConfigured() {
    var config = getConfig();
    return Boolean(config.lineChannelId && config.appsScriptUrl);
  }

  function getSessionToken() {
    var config = getConfig();
    return global.sessionStorage.getItem(config.sessionStorageKey || "br2027_session") || "";
  }

  function setSessionToken(token) {
    var config = getConfig();
    global.sessionStorage.setItem(config.sessionStorageKey || "br2027_session", token);
  }

  function clearSessionToken() {
    var config = getConfig();
    global.sessionStorage.removeItem(config.sessionStorageKey || "br2027_session");
  }

  function callbackUrl() {
    return new URL("callback.html", global.location.href).toString();
  }

  function memberUrl() {
    return new URL("member.html", global.location.href).toString();
  }

  function storyUrl() {
    return new URL("./", global.location.href).toString();
  }

  async function callApi(payload) {
    var config = getConfig();
    if (!config.appsScriptUrl) {
      throw new Error("系統尚未完成設定");
    }

    var response = await fetch(config.appsScriptUrl, {
      method: "POST",
      redirect: "follow",
      credentials: "omit",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify(payload)
    });

    var result = await response.json();
    if (!result || result.ok !== true) {
      var message = result && result.data && result.data.message
        ? result.data.message
        : "系統忙碌，請稍後再試";
      var error = new Error(message);
      error.code = result && result.code ? result.code : "SERVER_ERROR";
      throw error;
    }
    return result.data || {};
  }

  global.BR2027_API = {
    getConfig: getConfig,
    isConfigured: isConfigured,
    getSessionToken: getSessionToken,
    setSessionToken: setSessionToken,
    clearSessionToken: clearSessionToken,
    callbackUrl: callbackUrl,
    memberUrl: memberUrl,
    storyUrl: storyUrl,
    callApi: callApi
  };
})(window);
