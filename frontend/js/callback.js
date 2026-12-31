(function () {
  var api = window.BR2027_API;
  var message = document.getElementById("callback-message");

  function setMessage(text) {
    if (message) {
      message.textContent = text;
    }
  }

  async function finishLogin() {
    var params = new URLSearchParams(window.location.search);
    var error = params.get("error");
    var code = params.get("code");
    var state = params.get("state");
    var expectedState = sessionStorage.getItem("br2027_oauth_state");
    var verifier = sessionStorage.getItem("br2027_pkce_verifier");

    sessionStorage.removeItem("br2027_oauth_state");
    sessionStorage.removeItem("br2027_pkce_verifier");

    if (error) {
      setMessage("LINE 登入已取消。");
      return;
    }

    if (!code || !state || !expectedState || state !== expectedState || !verifier) {
      setMessage("登入驗證失敗，請重新登入。");
      return;
    }

    try {
      var data = await api.callApi({
        action: "loginWithLine",
        code: code,
        redirect_uri: api.callbackUrl(),
        code_verifier: verifier
      });
      api.setSessionToken(data.session_token);
      window.location.replace(api.memberUrl());
    } catch (loginError) {
      setMessage(loginError.message || "登入失敗，請稍後再試。");
    }
  }

  finishLogin();
})();
