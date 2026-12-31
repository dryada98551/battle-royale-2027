var MEMBER_HEADERS = [
  "line_user_id",
  "display_name",
  "character_id",
  "created_at",
  "last_login_at",
  "note"
];

var CHARACTER_HEADERS = [
  "character_id",
  "character_name",
  "character_bio",
  "character_image",
  "note"
];

var DEFAULT_CHARACTERS = [
  ["C01", "艾蓮・葉卡", "", "", ""],
  ["C02", "希薇", "", "", ""],
  ["C03", "藍染惣右介", "", "", ""],
  ["C04", "禪院真希", "", "", ""],
  ["C05", "更木劍八", "", "", ""],
  ["C06", "吉良吉影", "", "", ""],
  ["C07", "洛基", "", "", ""],
  ["C08", "弗洛克・福斯特", "", "", ""],
  ["C09", "幻視", "", "", ""],
  ["C10", "日車寬見", "", "", ""],
  ["C11", "伏黑甚爾", "", "", ""],
  ["C12", "薩諾斯", "", "", ""],
  ["C13", "涅繭利", "", "", ""],
  ["C14", "奧創", "", "", ""],
  ["C15", "喬魯諾・喬巴拿", "", "", ""],
  ["C16", "七海建人", "", "", ""],
  ["C17", "艾爾文・史密斯", "", "", ""],
  ["C18", "里維・阿卡曼", "", "", ""],
  ["C19", "浦原喜助", "", "", ""],
  ["C20", "夏油傑", "", "", ""],
  ["C21", "希爾科", "", "", ""],
  ["C22", "吉克・葉卡", "", "", ""],
  ["C23", "優哈巴赫", "", "", ""],
  ["C24", "迪奧・布蘭度", "", "", ""],
  ["C25", "阿嘉莎・哈尼斯", "", "", ""],
  ["C26", "恩里克・普奇", "", "", ""],
  ["C27", "真人", "", "", ""],
  ["C28", "緋紅女巫", "", "", ""],
  ["C29", "東堂葵", "", "", ""],
  ["C30", "漢吉・佐耶", "", "", ""],
  ["C31", "吉茵珂絲", "", "", ""],
  ["C32", "維克特", "", "", ""]
];

var MISSION_HEADERS = [
  "line_user_id",
  "mission_id",
  "completed",
  "completed_at",
  "note"
];

var MISSION_CATALOG_HEADERS = [
  "mission_id",
  "title",
  "starts_at",
  "ends_at",
  "note"
];

var SESSION_TTL_SECONDS = 21600;

function doGet() {
  return jsonResponse_(true, "OK", {
    service: "BR2027-Backend",
    status: "ready"
  });
}

function doPost(e) {
  try {
    var payload = parsePayload_(e);
    var action = String(payload.action || "");

    if (action === "health") {
      return jsonResponse_(true, "OK", {
        service: "BR2027-Backend",
        status: "ready"
      });
    }

    if (action === "getPublicMission") {
      return jsonResponse_(true, "OK", getPublicMission_());
    }

    if (action === "loginWithLine") {
      return jsonResponse_(true, "OK", loginWithLine_(payload));
    }

    if (action === "getMemberHome") {
      return jsonResponse_(true, "OK", getMemberHome_(payload));
    }

    if (action === "logout") {
      logout_(payload);
      return jsonResponse_(true, "OK", {});
    }

    return jsonResponse_(false, "UNKNOWN_ACTION", { message: "不支援的動作" });
  } catch (error) {
    return jsonResponse_(false, error.code || "SERVER_ERROR", {
      message: error.message || "系統忙碌，請稍後再試"
    });
  }
}

function setup() {
  var spreadsheet = getSpreadsheet_();
  migrateMembersSheet_(spreadsheet);
  migrateCharactersSheet_(spreadsheet);
  ensureSheet_(spreadsheet, "Members", MEMBER_HEADERS);
  ensureSheet_(spreadsheet, "Characters", CHARACTER_HEADERS);
  ensureSheet_(spreadsheet, "Mission001", MISSION_HEADERS);
  ensureSheet_(spreadsheet, "Missions", MISSION_CATALOG_HEADERS);
  ensureCharacterCatalog_();
  migrateMemberCharacterIds_();
  fillCharacterImages_();
  ensureMissionCatalog_();
}

function fillCharacterImages() {
  fillCharacterImages_();
}

function loginWithLine_(payload) {
  var code = String(payload.code || "");
  var redirectUri = String(payload.redirect_uri || "");
  var codeVerifier = String(payload.code_verifier || "");

  if (!code || !redirectUri || !codeVerifier) {
    throw appError_("INVALID_LOGIN", "登入資料不完整");
  }

  var token = exchangeLineToken_(code, redirectUri, codeVerifier);
  var profile = fetchLineProfile_(token.access_token);
  var member = upsertMember_(profile);
  var sessionToken = createSession_(member.line_user_id);

  return {
    session_token: sessionToken,
    member: buildMemberHome_(member)
  };
}

function getMemberHome_(payload) {
  var session = requireSession_(payload.session_token);
  var member = findMember_(session.line_user_id);

  if (!member) {
    deleteSession_(payload.session_token);
    throw appError_("MEMBER_NOT_FOUND", "會員資料不存在，請重新登入");
  }

  return buildMemberHome_(member);
}

function logout_(payload) {
  if (payload.session_token) {
    deleteSession_(payload.session_token);
  }
}

function exchangeLineToken_(code, redirectUri, codeVerifier) {
  var props = PropertiesService.getScriptProperties();
  var response = UrlFetchApp.fetch("https://api.line.me/oauth2/v2.1/token", {
    method: "post",
    payload: {
      grant_type: "authorization_code",
      code: code,
      redirect_uri: redirectUri,
      client_id: requiredProp_(props, "LINE_CHANNEL_ID"),
      client_secret: requiredProp_(props, "LINE_CHANNEL_SECRET"),
      code_verifier: codeVerifier
    },
    muteHttpExceptions: true
  });

  var body = parseJson_(response.getContentText());
  if (response.getResponseCode() !== 200 || !body.access_token) {
    throw appError_("LINE_TOKEN_FAILED", "LINE 登入驗證失敗");
  }
  return body;
}

function fetchLineProfile_(accessToken) {
  var response = UrlFetchApp.fetch("https://api.line.me/v2/profile", {
    method: "get",
    headers: {
      Authorization: "Bearer " + accessToken
    },
    muteHttpExceptions: true
  });

  var body = parseJson_(response.getContentText());
  if (response.getResponseCode() !== 200 || !body.userId) {
    throw appError_("LINE_PROFILE_FAILED", "無法讀取 LINE 資料");
  }
  return body;
}

function upsertMember_(profile) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);

  try {
    var sheet = getSheet_("Members", MEMBER_HEADERS);
    var rows = sheet.getDataRange().getValues();
    var now = nowIso_();
    var lineUserId = String(profile.userId);
    var displayName = String(profile.displayName || "LINE 會員");

    for (var i = 1; i < rows.length; i++) {
      if (String(rows[i][0]) === lineUserId) {
        sheet.getRange(i + 1, 2).setValue(displayName);
        sheet.getRange(i + 1, 5).setValue(now);
        return rowToMember_(sheet.getRange(i + 1, 1, 1, MEMBER_HEADERS.length).getValues()[0]);
      }
    }

    var newRow = [
      lineUserId,
      displayName,
      "",
      now,
      now,
      ""
    ];
    sheet.appendRow(newRow);
    return rowToMember_(newRow);
  } finally {
    lock.releaseLock();
  }
}

function findMember_(lineUserId) {
  var sheet = getSheet_("Members", MEMBER_HEADERS);
  var rows = sheet.getDataRange().getValues();

  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(lineUserId)) {
      return rowToMember_(rows[i]);
    }
  }
  return null;
}

function buildMemberHome_(member) {
  ensureCharacterCatalog_();
  migrateMemberCharacterIds_();
  member = findMember_(member.line_user_id) || member;
  var character = findCharacter_(member.character_id);
  var characterAssigned = Boolean(character && character.character_name);
  var mission = getPublicMission_();
  return {
    display_name: member.display_name,
    character_assigned: characterAssigned,
    character_id: characterAssigned ? character.character_id : "",
    character_name: characterAssigned ? character.character_name : "",
    character_bio: characterAssigned ? character.character_bio : "",
    character_image_data_url: characterAssigned ? readCharacterImage_(character.character_image) : "",
    mission_001_completed: isMission001Completed_(member.line_user_id),
    mission_001_starts_at: mission.starts_at,
    mission_001_ends_at: mission.ends_at,
    mission_001_window_status: mission.window_status,
    created_at: member.created_at,
    last_login_at: member.last_login_at
  };
}

function getPublicMission_() {
  var mission = readMissionCatalog_("001");
  return {
    mission_id: "001",
    title: mission.title || "倖存者的乾杯",
    starts_at: formatTime_(mission.starts_at),
    ends_at: formatTime_(mission.ends_at),
    window_status: missionWindowStatus_(mission),
    timezone: "Asia/Taipei"
  };
}

function ensureMissionCatalog_() {
  var sheet = getSheet_("Missions", MISSION_CATALOG_HEADERS);
  var rows = sheet.getDataRange().getValues();
  var i;

  for (i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === "001") {
      return;
    }
  }

  sheet.appendRow([
    "001",
    "倖存者的乾杯",
    "2027-01-01T00:00:00+08:00",
    "",
    "截止時間由主持人填寫。完成與否仍以 Mission001 的標記為準。"
  ]);
}

function readMissionCatalog_(missionId) {
  ensureMissionCatalog_();
  var sheet = getSheet_("Missions", MISSION_CATALOG_HEADERS);
  var rows = sheet.getDataRange().getValues();
  var i;

  for (i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(missionId)) {
      return {
        mission_id: String(rows[i][0] || ""),
        title: String(rows[i][1] || ""),
        starts_at: rows[i][2],
        ends_at: rows[i][3],
        note: String(rows[i][4] || "")
      };
    }
  }

  return {
    mission_id: String(missionId),
    title: "",
    starts_at: "",
    ends_at: "",
    note: ""
  };
}

function missionWindowStatus_(mission) {
  var now = new Date();
  var startsAt = parseTime_(mission.starts_at);
  var endsAt = parseTime_(mission.ends_at);

  if (startsAt && now.getTime() < startsAt.getTime()) {
    return "upcoming";
  }
  if (endsAt && now.getTime() > endsAt.getTime()) {
    return "closed";
  }
  return "open";
}

function isMission001Completed_(lineUserId) {
  var sheet = getSheet_("Mission001", MISSION_HEADERS);
  var rows = sheet.getDataRange().getValues();

  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(lineUserId)) {
      return isTruthy_(rows[i][2]);
    }
  }
  return false;
}

function readCharacterImage_(value) {
  var fileId = extractDriveFileId_(value);
  if (!fileId) {
    return "";
  }

  try {
    var file = DriveApp.getFileById(fileId);
    var blob = file.getBlob();
    var contentType = blob.getContentType() || "image/jpeg";
    if (String(contentType).indexOf("image/") !== 0) {
      return "";
    }
    return "data:" + contentType + ";base64," + Utilities.base64Encode(blob.getBytes());
  } catch (error) {
    return "";
  }
}

function extractDriveFileId_(value) {
  var text = String(value || "").trim();
  if (!text) {
    return "";
  }
  if (/\/folders\//.test(text)) {
    return "";
  }
  if (/^[a-zA-Z0-9_-]{20,}$/.test(text)) {
    return text;
  }
  var match = text.match(/[-\w]{25,}/);
  return match ? match[0] : "";
}

function migrateMembersSheet_(spreadsheet) {
  var sheet = spreadsheet.getSheetByName("Members");
  if (!sheet) {
    return;
  }

  var values = sheet.getDataRange().getValues();
  if (!values.length) {
    return;
  }

  var headers = values[0].map(function (header) {
    return String(header || "");
  });
  var oldNameIndex = headers.indexOf("character_name");
  if (oldNameIndex === -1) {
    return;
  }

  var oldBioIndex = headers.indexOf("character_bio");
  var oldImageIndex = headers.indexOf("character_image");
  var createdIndex = headers.indexOf("created_at");
  var loginIndex = headers.indexOf("last_login_at");
  var noteIndex = headers.indexOf("note");
  var migrated = [MEMBER_HEADERS];
  var i;

  for (i = 1; i < values.length; i++) {
    var row = values[i];
    var lineUserId = String(row[0] || "");
    if (!lineUserId) {
      continue;
    }
    migrated.push([
      lineUserId,
      String(row[1] || ""),
      "",
      createdIndex >= 0 ? row[createdIndex] : "",
      loginIndex >= 0 ? row[loginIndex] : "",
      buildMigratedMemberNote_(
        noteIndex >= 0 ? row[noteIndex] : "",
        String(row[oldNameIndex] || ""),
        oldBioIndex >= 0 ? String(row[oldBioIndex] || "") : "",
        oldImageIndex >= 0 ? String(row[oldImageIndex] || "") : ""
      )
    ]);
  }

  sheet.clear();
  sheet.getRange(1, 1, migrated.length, MEMBER_HEADERS.length).setValues(migrated);
  sheet.setFrozenRows(1);
}

function buildMigratedMemberNote_(note, characterName, characterBio, characterImage) {
  var parts = [];
  var text = String(note || "").trim();
  if (text) {
    parts.push(text);
  }
  if (characterName) {
    parts.push("migrated_character_name=" + characterName);
  }
  if (characterBio) {
    parts.push("migrated_character_bio=" + characterBio);
  }
  if (characterImage) {
    parts.push("migrated_character_image=" + characterImage);
  }
  return parts.join(" | ");
}

function migrateCharactersSheet_(spreadsheet) {
  var sheet = spreadsheet.getSheetByName("Characters");
  if (!sheet) {
    return;
  }

  var values = sheet.getDataRange().getValues();
  if (!values.length) {
    return;
  }

  var headers = values[0].map(function (header) {
    return String(header || "");
  });
  var hasTeam = headers.indexOf("team") !== -1;
  var hasFirstSeasonName = headers.indexOf("first_season_name") !== -1;
  if (!hasTeam && !hasFirstSeasonName) {
    return;
  }

  var idIndex = headers.indexOf("character_id");
  var nameIndex = headers.indexOf("character_name");
  var bioIndex = headers.indexOf("character_bio");
  var imageIndex = headers.indexOf("character_image");
  var noteIndex = headers.indexOf("note");
  var migrated = [CHARACTER_HEADERS];
  var i;

  for (i = 1; i < values.length; i++) {
    var row = values[i];
    var characterId = idIndex >= 0 ? String(row[idIndex] || "") : String(row[0] || "");
    if (!characterId) {
      continue;
    }
    migrated.push([
      characterId,
      nameIndex >= 0 ? String(row[nameIndex] || "") : String(row[1] || ""),
      bioIndex >= 0 ? String(row[bioIndex] || "") : "",
      imageIndex >= 0 ? String(row[imageIndex] || "") : "",
      noteIndex >= 0 ? String(row[noteIndex] || "") : ""
    ]);
  }

  sheet.clear();
  sheet.getRange(1, 1, migrated.length, CHARACTER_HEADERS.length).setValues(migrated);
  sheet.setFrozenRows(1);
}

function fillCharacterImages_() {
  var folder = findCharacterImageFolder_();
  if (!folder) {
    return;
  }

  var filesByKey = {};
  var files = folder.getFiles();
  while (files.hasNext()) {
    var file = files.next();
    var mimeType = String(file.getMimeType() || "");
    if (mimeType.indexOf("image/") !== 0) {
      continue;
    }
    var fileId = file.getId();
    var key = normalizeImageKey_(file.getName());
    filesByKey[key] = fileId;
    var aliasId = characterImageAliasId_(key);
    if (aliasId) {
      filesByKey[aliasId.toLowerCase()] = fileId;
    }
  }

  var sheet = getSheet_("Characters", CHARACTER_HEADERS);
  var rows = sheet.getDataRange().getValues();
  var i;

  for (i = 1; i < rows.length; i++) {
    var characterId = normalizeCharacterId_(rows[i][0]);
    var characterName = String(rows[i][1] || "");
    var fileId = filesByKey[characterId.toLowerCase()] || filesByKey[normalizeImageKey_(characterName)] || "";
    if (!fileId) {
      continue;
    }
    sheet.getRange(i + 1, 4).setValue(characterImageUrl_(fileId));
  }
}

function findCharacterImageFolder_() {
  var folders = DriveApp.getFoldersByName("characters");
  while (folders.hasNext()) {
    var folder = folders.next();
    var parents = folder.getParents();
    while (parents.hasNext()) {
      if (parents.next().getName() === "BR2027") {
        return folder;
      }
    }
  }
  return null;
}

function characterImageAliasId_(key) {
  var aliases = {
    erenyeager: "C01",
    eren: "C01",
    sylvie: "C02",
    u63dd7a2f31d63a519afff6734f150ee4: "C26",
    pucci: "C26",
    enricopucci: "C26"
  };
  return aliases[key] || "";
}

function normalizeImageKey_(name) {
  return String(name || "")
    .replace(/\.[^.]+$/, "")
    .replace(/[・·.\s_-]/g, "")
    .toLowerCase();
}

function characterImageUrl_(fileId) {
  return "https://drive.google.com/file/d/" + fileId + "/view";
}

function ensureCharacterCatalog_() {
  var sheet = getSheet_("Characters", CHARACTER_HEADERS);
  var rows = sheet.getDataRange().getValues();
  if (rows.length > 1) {
    return;
  }

  sheet.getRange(2, 1, DEFAULT_CHARACTERS.length, CHARACTER_HEADERS.length).setValues(DEFAULT_CHARACTERS);
}

function migrateMemberCharacterIds_() {
  var memberSheet = getSheet_("Members", MEMBER_HEADERS);
  var members = memberSheet.getDataRange().getValues();
  var i;

  for (i = 1; i < members.length; i++) {
    var note = String(members[i][5] || "");
    var currentId = String(members[i][2] || "").trim();
    var migratedName = extractMigratedValue_(note, "migrated_character_name");
    var migratedBio = extractMigratedValue_(note, "migrated_character_bio");
    var migratedImage = extractMigratedValue_(note, "migrated_character_image");
    var character = currentId ? findCharacter_(currentId) : findCharacterByName_(migratedName);

    if (!character) {
      continue;
    }

    if (!currentId) {
      memberSheet.getRange(i + 1, 3).setValue(character.character_id);
    }
    fillCharacterDetailsIfEmpty_(character.character_id, migratedBio, migratedImage);
    memberSheet.getRange(i + 1, 6).setValue(stripMigratedNote_(note));
  }
}

function stripMigratedNote_(note) {
  return String(note || "")
    .split(" | ")
    .filter(function (part) {
      return part.indexOf("migrated_character_") !== 0;
    })
    .join(" | ");
}

function fillCharacterDetailsIfEmpty_(characterId, bio, image) {
  var sheet = getSheet_("Characters", CHARACTER_HEADERS);
  var rows = sheet.getDataRange().getValues();
  var i;

  for (i = 1; i < rows.length; i++) {
    if (normalizeCharacterId_(rows[i][0]) !== normalizeCharacterId_(characterId)) {
      continue;
    }
    if (bio && !String(rows[i][2] || "").trim()) {
      sheet.getRange(i + 1, 3).setValue(bio);
    }
    if (image && !/\/folders\//.test(image) && !String(rows[i][3] || "").trim()) {
      sheet.getRange(i + 1, 4).setValue(image);
    }
    return;
  }
}

function extractMigratedValue_(note, key) {
  var text = String(note || "");
  var token = key + "=";
  var start = text.indexOf(token);
  if (start === -1) {
    return "";
  }
  var rest = text.substring(start + token.length);
  var end = rest.indexOf(" | ");
  return (end === -1 ? rest : rest.substring(0, end)).trim();
}

function findCharacter_(characterId) {
  var id = normalizeCharacterId_(characterId);
  if (!id) {
    return null;
  }

  var sheet = getSheet_("Characters", CHARACTER_HEADERS);
  var rows = sheet.getDataRange().getValues();
  var i;

  for (i = 1; i < rows.length; i++) {
    if (normalizeCharacterId_(rows[i][0]) === id) {
      return rowToCharacter_(rows[i]);
    }
  }
  return null;
}

function findCharacterByName_(characterName) {
  var name = String(characterName || "").trim();
  if (!name) {
    return null;
  }

  var sheet = getSheet_("Characters", CHARACTER_HEADERS);
  var rows = sheet.getDataRange().getValues();
  var i;

  for (i = 1; i < rows.length; i++) {
    if (String(rows[i][1] || "").trim() === name) {
      return rowToCharacter_(rows[i]);
    }
  }
  return null;
}

function rowToCharacter_(row) {
  return {
    character_id: String(row[0] || ""),
    character_name: String(row[1] || ""),
    character_bio: String(row[2] || ""),
    character_image: String(row[3] || ""),
    note: String(row[4] || "")
  };
}

function normalizeCharacterId_(value) {
  return String(value || "").trim().toUpperCase();
}

function createSession_(lineUserId) {
  var token = Utilities.getUuid().replace(/-/g, "") + Utilities.getUuid().replace(/-/g, "");
  var cache = CacheService.getScriptCache();
  cache.put(sessionKey_(token), JSON.stringify({
    line_user_id: lineUserId,
    expires_at: Date.now() + SESSION_TTL_SECONDS * 1000
  }), SESSION_TTL_SECONDS);
  return token;
}

function requireSession_(token) {
  var sessionToken = String(token || "");
  if (!sessionToken) {
    throw appError_("UNAUTHORIZED", "請先登入");
  }

  var raw = CacheService.getScriptCache().get(sessionKey_(sessionToken));
  if (!raw) {
    throw appError_("UNAUTHORIZED", "登入已失效，請重新登入");
  }

  var session = parseJson_(raw);
  if (!session.line_user_id || Number(session.expires_at) < Date.now()) {
    deleteSession_(sessionToken);
    throw appError_("UNAUTHORIZED", "登入已失效，請重新登入");
  }
  return session;
}

function deleteSession_(token) {
  CacheService.getScriptCache().remove(sessionKey_(String(token || "")));
}

function sessionKey_(token) {
  return "sess_" + token;
}

function getSpreadsheet_() {
  var id = requiredProp_(PropertiesService.getScriptProperties(), "SPREADSHEET_ID");
  return SpreadsheetApp.openById(id);
}

function getSheet_(name, headers) {
  if (name === "Members") {
    migrateMembersSheet_(getSpreadsheet_());
  }
  if (name === "Characters") {
    migrateCharactersSheet_(getSpreadsheet_());
  }
  return ensureSheet_(getSpreadsheet_(), name, headers);
}

function ensureSheet_(spreadsheet, name, headers) {
  var sheet = spreadsheet.getSheetByName(name);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(name);
  }

  var firstRow = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
  var needsHeader = headers.some(function (header, index) {
    return String(firstRow[index] || "") !== header;
  });

  if (needsHeader) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function rowToMember_(row) {
  return {
    line_user_id: String(row[0] || ""),
    display_name: String(row[1] || ""),
    character_id: String(row[2] || ""),
    created_at: String(row[3] || ""),
    last_login_at: String(row[4] || ""),
    note: String(row[5] || "")
  };
}

function parsePayload_(e) {
  if (!e || !e.postData || !e.postData.contents) {
    return {};
  }
  return parseJson_(e.postData.contents);
}

function parseJson_(text) {
  try {
    return JSON.parse(text || "{}");
  } catch (error) {
    return {};
  }
}

function requiredProp_(props, key) {
  var value = props.getProperty(key);
  if (!value) {
    throw appError_("CONFIG_MISSING", "系統尚未完成設定");
  }
  return value;
}

function isTruthy_(value) {
  var text = String(value || "").trim().toLowerCase();
  return text === "true" || text === "yes" || text === "1" || text === "y" || text === "完成" || text === "已完成";
}

function nowIso_() {
  return Utilities.formatDate(new Date(), "Asia/Taipei", "yyyy-MM-dd'T'HH:mm:ssXXX");
}

function parseTime_(value) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  if (Object.prototype.toString.call(value) === "[object Date]") {
    return isNaN(value.getTime()) ? null : value;
  }

  var text = String(value).trim();
  if (!text) {
    return null;
  }

  var normalized = text.replace(" ", "T");
  if (/^\d{4}-\d{2}-\d{2}$/.test(normalized)) {
    normalized += "T00:00:00+08:00";
  } else if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(normalized)) {
    normalized += ":00+08:00";
  } else if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(normalized)) {
    normalized += "+08:00";
  }

  var date = new Date(normalized);
  if (isNaN(date.getTime())) {
    date = new Date(text);
  }
  return isNaN(date.getTime()) ? null : date;
}

function formatTime_(value) {
  var date = parseTime_(value);
  if (!date) {
    return "";
  }
  return Utilities.formatDate(date, "Asia/Taipei", "yyyy-MM-dd'T'HH:mm:ssXXX");
}

function appError_(code, message) {
  var error = new Error(message);
  error.code = code;
  return error;
}

function jsonResponse_(ok, code, data) {
  return ContentService
    .createTextOutput(JSON.stringify({
      ok: ok,
      code: code,
      data: data || {},
      server_time: nowIso_()
    }))
    .setMimeType(ContentService.MimeType.JSON);
}
