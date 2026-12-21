// 唯品会每日签到 + 任务
// 流程: 查签到状态 -> 未签且有模板则自动签 -> 拉任务列表 -> 领取可自动化任务
const cookie = $persistentStore.read("vip_cookie") || "";
const ua = $persistentStore.read("vip_ua") || "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15";
const referer = $persistentStore.read("vip_referer") || "https://mst.vip.com/";
const auth = $persistentStore.read("vip_auth") || "";
const BASE = "https://act-ug.vip.com";
const COMMON = "source_app=app&client_type=wap&app_name=shop_iphone&client=iphone&api_key=8cec5243ade04ed3a02c5972bcda0d3f&app_version=9.87.1&mobile_platform=3&time=0&is_front=1&app_theme_mode=0&app_theme_action=0";

function post(path, body, fullUrl) {
  return new Promise((resolve) => {
    let replayHeaders = {};
    try { replayHeaders = JSON.parse($persistentStore.read("vip_headers") || "{}"); } catch (e) {}
    $httpClient.post({
      url: fullUrl || (BASE + path),
      headers: Object.assign({}, replayHeaders, {
        "Cookie": cookie,
      "Authorization": auth,
        "User-Agent": ua,
        "Referer": referer,
        "Content-Type": "application/x-www-form-urlencoded",
        "Accept": "application/json"
      }),
      body: body,
      timeout: 15
    }, (err, resp, data) => {
      if (err) return resolve({ error: String(err) });
      try { resolve(JSON.parse(data)); }
      catch (e) { resolve({ error: "parse", raw: String(data).slice(0, 200) }); }
    });
  });
}

function notify(title, sub, body) { $notification.post(title, sub, body); }

(async () => {
  const lines = [];
  if (!cookie) {
    console.log("唯品会签到: 未抓到登录态");
    notify("唯品会签到", "未抓到登录态", "请打开唯品会签到页一次");
    return $done();
  }
  // 1. 签到状态
  const infoBody = $persistentStore.read("vip_info_body") || (COMMON + "&bussCode=&entranceParam=widgetTask&youngType=0&sceneCode=0");
  console.log("auth len=" + auth.length + " cookie len=" + cookie.length + " infoBody len=" + infoBody.length);
  const info = await post("/signIn/info", infoBody, $persistentStore.read("vip_info_url") || "");
  let actId = "";
  console.log("info resp: " + JSON.stringify(info).slice(0, 300));
  if (info && info.code === 1 && info.data) {
    const basic = info.data.basicInfo || {};
    actId = basic.taskActId || "";
    const signed = info.data.signInInfo && info.data.signInInfo.todaySinged === 1;
    lines.push("连签 " + (basic.nonStopDays || "?") + " 天，唯品币 " + (basic.vipcoinUsable || "?"));
    if (signed) {
      lines.push("今日已签到");
    } else {
      const tplRaw = $persistentStore.read("vip_sign_template") || "";
      if (tplRaw) {
        try {
          const tpl = JSON.parse(tplRaw);
          const path = tpl.url.replace(BASE, "").split("?")[0];
          const r = await post(path, tpl.body || COMMON);
          lines.push(r && r.code === 1 ? "自动签到成功" : "自动签到失败: " + JSON.stringify(r).slice(0, 120));
        } catch (e) { lines.push("签到模板异常"); }
      } else {
        lines.push("今日未签到，请手动签一次以记录接口");
      }
    }
  } else {
    lines.push("签到状态查询失败，登录态可能过期，请打开唯品会签到页刷新");
  }
  // 2. 任务列表：领取收藏/加购/浏览类任务
  if (actId) {
    const listBody = $persistentStore.read("vip_tasklist_body") || ("actId=" + actId + "&" + COMMON + "&youngType=0&entranceParam=&sceneCode=1");
    const list = await post("/commonTask/getTaskList", listBody, $persistentStore.read("vip_tasklist_url") || "");
    const tasks = (list && list.data && list.data.taskList) || [];
    let got = 0;
    for (const t of tasks) {
      const name = t.taskName || "";
      if (/拍照|问答|评价|下单|支付|开通|邀请/.test(name)) continue;
      if (t.taskStatus === 0 && !t.hasGetTask) {
        const gtBody = listBody.replace(/sceneCode=\d+/, "sceneCode=0") + "&taskId=" + t.taskId + "&unionid=&openid=";
        const r = await post("/commonTask/getTask", gtBody);
        if (r && r.code === 1) got++;
      }
    }
    lines.push("任务 " + tasks.length + " 个，新领取 " + got + " 个（收藏/加购类需在 App 内完成动作后领奖）");
  }
  console.log("唯品会每日任务: " + lines.join("；"));
  notify("唯品会每日任务", lines[0] || "", lines.slice(1).join("；"));
  $done();
})();
