/**
 * 声荐小助手 - 任务脚本 (cron)
 * 从 $persistentStore 读取个人凭据，按 argument 分工：
 *   argument=flower  每小时领取小红花（不可领时静默，成功才通知）
 *   argument=gift    每日抽奖（每天一次，通知结果）
 *   无 argument      两项都跑（兼容旧版单一定时）
 */

const BASE_URL = "https://xcx.myinyun.com:4438";
const DEFAULT_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.50 NetType/WIFI Language/zh_CN";
const DEFAULT_REFERER = "https://servicewechat.com/wxa25139b08fe6e2b6/23/page-frame.html";

const KEY_TOKEN = "sj_token";
const KEY_UA = "sj_ua";
const KEY_REFERER = "sj_referer";
const KEY_AUTH_NOTIFY_DATE = "sj_auth_notify_date";

const MAX_FLOWER_TIMES = 5;
const MAX_GIFT_TIMES = 5;
const REQUEST_TIMEOUT = 10; // 秒

const MODE = (typeof $argument === "string" && $argument.trim()) || "all";

function notify(title, subtitle, body) {
  if (typeof $notification !== "undefined") {
    $notification.post(title, subtitle || "", body || "");
  }
  console.log([title, subtitle, body].filter(Boolean).join(" | "));
}

function log(message) {
  console.log(`声荐小助手[${MODE}] | ${message}`);
}

// 凭据失效通知每天最多一次，避免每小时任务刷屏
function notifyAuthExpiredOnce(message) {
  const today = new Date().toDateString();
  if ($persistentStore.read(KEY_AUTH_NOTIFY_DATE) === today) {
    log(message + "（今日已通知，跳过）");
    return;
  }
  $persistentStore.write(today, KEY_AUTH_NOTIFY_DATE);
  notify("声荐小助手", "凭据已失效", message);
}

function getHeaders() {
  return {
    "Authorization": `Bearer ${$persistentStore.read(KEY_TOKEN) || ""}`,
    "Content-Type": "application/json",
    "User-Agent": $persistentStore.read(KEY_UA) || DEFAULT_UA,
    "Referer": $persistentStore.read(KEY_REFERER) || DEFAULT_REFERER,
  };
}

function requestOnce(method, path, body) {
  return new Promise((resolve, reject) => {
    $httpClient[method.toLowerCase()](
      { url: `${BASE_URL}${path}`, headers: getHeaders(), body, timeout: REQUEST_TIMEOUT },
      (error, response, data) => (error ? reject(error) : resolve({ response, data }))
    );
  });
}

async function getJSON(method, path, body) {
  let result;
  try {
    result = await requestOnce(method, path, body);
  } catch (e) {
    if (method !== "GET") throw e; // 写操作不重试，避免重复领取
    await new Promise((r) => setTimeout(r, 1000));
    result = await requestOnce(method, path, body);
  }
  const { response, data } = result;
  if (response && (response.status === 401 || response.status === 403)) {
    const err = new Error(`凭据已失效 (HTTP ${response.status})，请重新打开「声荐小助手」小程序刷新 Cookie`);
    err.isAuthError = true;
    throw err;
  }
  try {
    return JSON.parse(data);
  } catch {
    return data;
  }
}

// 返回 { success, message }；不可领取时 success=0 且 message 为空（静默）
async function runFlowerLoop() {
  let success = 0;
  try {
    for (let i = 0; i < MAX_FLOWER_TIMES; i++) {
      const flowerTime = await getJSON("GET", "/napi/flower/time");
      if (flowerTime !== true) break;
      const result = await getJSON("POST", "/napi/flower/get", "{}");
      if (result !== true) {
        log(`小红花领取中断：${JSON.stringify(result)}`);
        break;
      }
      success += 1;
    }
  } catch (e) {
    if (success > 0) log(`小红花已领 ${success} 次后出错：${e}`);
    throw e;
  }
  return { success, message: success > 0 ? `小红花领取成功 ${success} 次` : "" };
}

async function runGiftLoop() {
  let success = 0;
  const prizes = [];
  for (let i = 0; i < MAX_GIFT_TIMES; i++) {
    const remain = await getJSON("GET", "/napi/gift/remainGiftNum");
    const count = Number(remain?.data || 0);
    if (count <= 0) break;
    const result = await getJSON("PUT", "/napi/gift", "{}");
    const prize = result?.data || {};
    if (!prize.prizeName && result?.message && !/success|成功|ok/i.test(result.message)) {
      log(`每日抽奖中断：${JSON.stringify(result)}`);
      break;
    }
    prizes.push(`${prize.prizeName || "抽奖完成"}${prize.prizeNum != null ? ` ×${prize.prizeNum}` : ""}`);
    success += 1;
  }
  return success > 0
    ? `每日抽奖成功 ${success} 次：${prizes.join("；")}`
    : "每日抽奖今日已完成";
}

async function main() {
  if (!($persistentStore.read(KEY_TOKEN) || "")) {
    notifyAuthExpiredOnce("尚未获取 Cookie/Token，请开启 MITM 并打开微信小程序「声荐小助手」触发自动抓取。");
    return;
  }

  if (MODE === "flower") {
    try {
      const { message } = await runFlowerLoop();
      if (message) notify("声荐小助手", "小红花", message);
      else log("小红花当前不可领取，静默跳过");
    } catch (e) {
      if (e.isAuthError) notifyAuthExpiredOnce(String(e.message || e));
      else log(`小红花任务失败（下个整点重试）：${e}`);
    }
    return;
  }

  // gift / all：每日任务，通知汇总；单项失败不影响另一项
  const messages = [];
  if (MODE === "all") {
    try {
      const { message } = await runFlowerLoop();
      messages.push(message || "小红花今日不可领取或已领取");
    } catch (e) {
      if (e.isAuthError) throw e;
      messages.push(`小红花失败：${e}`);
    }
  }
  try {
    messages.push(await runGiftLoop());
  } catch (e) {
    if (e.isAuthError) throw e;
    messages.push(`每日抽奖失败：${e}`);
  }
  notify("声荐小助手", "每日任务完成", messages.join("\n"));
}

main()
  .catch((e) => {
    if (e.isAuthError) notifyAuthExpiredOnce(String(e.message || e));
    else notify("声荐小助手", "每日任务失败", String(e));
  })
  .finally(() => $done({}));
