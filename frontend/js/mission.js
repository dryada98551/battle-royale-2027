(function () {
  var api = window.BR2027_API;
  var windowNode = document.querySelector("[data-mission-window]");

  function formatMissionTime(value) {
    if (!value) {
      return "";
    }
    var date = new Date(value);
    if (isNaN(date.getTime())) {
      return String(value);
    }

    var parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Taipei",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    }).formatToParts(date);

    var lookup = {};
    parts.forEach(function (part) {
      lookup[part.type] = part.value;
    });

    return lookup.year + "-" + lookup.month + "-" + lookup.day + " " + lookup.hour + ":" + lookup.minute;
  }

  function windowLabel(mission) {
    var startsAt = formatMissionTime(mission.starts_at);
    var endsAt = formatMissionTime(mission.ends_at);
    var range = "";

    if (startsAt && endsAt) {
      range = "效期：" + startsAt + " 至 " + endsAt + "（台北時間）";
    } else if (startsAt) {
      range = "效期：" + startsAt + " 起（台北時間）";
    } else if (endsAt) {
      range = "截止：" + endsAt + "（台北時間）";
    }

    if (mission.window_status === "upcoming") {
      return range ? range + "｜尚未開始" : "尚未開始";
    }
    if (mission.window_status === "closed") {
      return range ? range + "｜已截止" : "已截止";
    }
    return range ? range + "｜進行中" : "";
  }

  window.BR2027_MISSION = {
    formatMissionTime: formatMissionTime,
    windowLabel: windowLabel,
    statusLabel: function (completed, windowStatus) {
      if (completed) {
        return "已完成";
      }
      if (windowStatus === "upcoming") {
        return "尚未開始";
      }
      if (windowStatus === "closed") {
        return "已截止，尚未完成";
      }
      return "尚未完成";
    }
  };

  async function loadPublicMission() {
    if (!windowNode || !api || !api.isConfigured()) {
      return;
    }

    try {
      var mission = await api.callApi({ action: "getPublicMission" });
      var label = windowLabel(mission);
      windowNode.textContent = label;
      windowNode.hidden = !label;
    } catch (error) {
      windowNode.hidden = true;
    }
  }

  loadPublicMission();
})();
