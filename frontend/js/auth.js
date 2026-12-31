(function () {
  var api = window.BR2027_API;
  var loginButtons = Array.prototype.slice.call(document.querySelectorAll("[data-line-login]"));
  var memberLinks = Array.prototype.slice.call(document.querySelectorAll("[data-member-link]"));
  var statusNodes = Array.prototype.slice.call(document.querySelectorAll("[data-auth-status]"));

  function randomString(length) {
    var chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~";
    var bytes = new Uint8Array(length);
    crypto.getRandomValues(bytes);
    return Array.prototype.map.call(bytes, function (value) {
      return chars[value % chars.length];
    }).join("");
  }

  function base64Url(buffer) {
    var bytes = new Uint8Array(buffer);
    var binary = "";
    bytes.forEach(function (value) {
      binary += String.fromCharCode(value);
    });
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }

  async function createPkce() {
    var verifier = randomString(64);
    var digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
    return {
      verifier: verifier,
      challenge: base64Url(digest)
    };
  }

  function setStatus(message) {
    statusNodes.forEach(function (node) {
      node.textContent = message || "";
      node.hidden = !message;
    });
  }

  function syncAuthUi() {
    var loggedIn = Boolean(api.getSessionToken());
    loginButtons.forEach(function (button) {
      button.hidden = loggedIn;
    });
    memberLinks.forEach(function (link) {
      link.hidden = !loggedIn;
    });
  }

  async function startLogin() {
    if (!api.isConfigured()) {
      setStatus("會員系統尚未完成設定。");
      return;
    }

    var pkce = await createPkce();
    var state = randomString(32);
    sessionStorage.setItem("br2027_oauth_state", state);
    sessionStorage.setItem("br2027_pkce_verifier", pkce.verifier);

    var config = api.getConfig();
    var params = new URLSearchParams({
      response_type: "code",
      client_id: config.lineChannelId,
      redirect_uri: api.callbackUrl(),
      state: state,
      scope: "profile openid",
      code_challenge: pkce.challenge,
      code_challenge_method: "S256"
    });

    window.location.href = "https://access.line.me/oauth2/v2.1/authorize?" + params.toString();
  }

  loginButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      startLogin().catch(function () {
        setStatus("無法開始 LINE 登入，請稍後再試。");
      });
    });
  });

  syncAuthUi();
})();
