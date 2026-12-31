(function () {
  var api = window.BR2027_API;
  var statusNode = document.getElementById("member-status");
  var contentNode = document.getElementById("member-content");
  var nameNode = document.getElementById("member-name");
  var characterNameNode = document.getElementById("character-name");
  var characterBioNode = document.getElementById("character-bio");
  var characterImageNode = document.getElementById("character-image");
  var missionBlock = document.getElementById("member-mission");
  var missionNode = document.getElementById("mission-status");
  var logoutButton = document.getElementById("logout-button");

  function setStatus(text) {
    if (statusNode) {
      statusNode.textContent = text;
      statusNode.hidden = !text;
    }
  }

  function showLoggedOut() {
    if (contentNode) {
      contentNode.hidden = true;
    }
    if (logoutButton) {
      logoutButton.hidden = true;
    }
    setStatus("請先使用 LINE 登入。");
  }

  function renderMember(member) {
    if (contentNode) {
      contentNode.hidden = false;
    }
    if (logoutButton) {
      logoutButton.hidden = false;
    }
    setStatus("");

    if (nameNode) {
      nameNode.textContent = member.display_name || "LINE 會員";
    }

    if (!member.character_assigned) {
      if (characterNameNode) {
        characterNameNode.textContent = "尚未指定";
      }
      if (characterBioNode) {
        characterBioNode.textContent = "";
        characterBioNode.hidden = true;
      }
      if (characterImageNode) {
        characterImageNode.hidden = true;
        characterImageNode.removeAttribute("src");
      }
    } else {
      if (characterNameNode) {
        characterNameNode.textContent = member.character_name;
      }
      if (characterBioNode) {
        characterBioNode.hidden = !member.character_bio;
        characterBioNode.textContent = member.character_bio || "";
      }
      if (characterImageNode) {
        if (member.character_image_data_url) {
          characterImageNode.src = member.character_image_data_url;
          characterImageNode.hidden = false;
        } else {
          characterImageNode.hidden = true;
          characterImageNode.removeAttribute("src");
        }
      }
    }

    var completed = Boolean(member.mission_001_completed);
    var inWindow = !member.mission_001_window_status || member.mission_001_window_status === "open";
    var showMission = completed || inWindow;

    if (missionBlock) {
      missionBlock.hidden = !showMission;
    }

    if (missionNode && showMission) {
      missionNode.textContent = completed ? "已完成" : "尚未完成";
    }
  }

  async function loadMember() {
    var token = api.getSessionToken();
    if (!token) {
      showLoggedOut();
      return;
    }

    setStatus("正在讀取會員資料…");

    try {
      var member = await api.callApi({
        action: "getMemberHome",
        session_token: token
      });
      renderMember(member);
    } catch (error) {
      api.clearSessionToken();
      showLoggedOut();
      setStatus(error.message || "請重新登入。");
    }
  }

  if (logoutButton) {
    logoutButton.addEventListener("click", async function () {
      var token = api.getSessionToken();
      try {
        if (token && api.isConfigured()) {
          await api.callApi({
            action: "logout",
            session_token: token
          });
        }
      } catch (error) {
        // Local logout still proceeds if the backend is unavailable.
      }
      api.clearSessionToken();
      window.location.href = api.storyUrl();
    });
  }

  loadMember();
})();
