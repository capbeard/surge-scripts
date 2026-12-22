// 69云每日签到
// POST /uuid/user/checkin，Cookie 登录态，无请求体
const cookie = $persistentStore.read("69cloud_cookie") || "";
const host = $persistentStore.read("69cloud_host") || "";
const ua = $persistentStore.read("69cloud_ua") || "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
const referer = $persistentStore.read("69cloud_referer") || (host ? "https://" + host + "/uuid/user" : "");

function notify(title, sub, body) { $notification.post(title, sub, body); }

if (!cookie || !host) {
  console.log("69云签到: 未抓到登录态");
  notify("69云签到", "未抓到登录态", "请先打开 69云官网登录一次");
  $done();
} else {
  $httpClient.post({
    url: "https://" + host + "/uuid/user/checkin",
    headers: {
      "Cookie": cookie,
      "User-Agent": ua,
      "Referer": referer,
      "x-requested-with": "XMLHttpRequest",
      "Accept": "application/json, text/javascript, */*; q=0.01"
    },
    body: "",
    timeout: 15
  }, (err, resp, data) => {
    if (err) {
      console.log("69云签到: 请求失败 " + err);
      notify("69云签到", "签到失败", "网络请求失败：" + err);
      return $done();
    }
    const status = resp && resp.status ? resp.status : 0;
    let json = null;
    try { json = JSON.parse(data); } catch (e) {}
    const msg = json && (json.msg || json.message) ? String(json.msg || json.message) : "";
    console.log("69云签到: status=" + status + " resp=" + String(data).slice(0, 200));
    if (status === 401 || status === 403 || /登录|未登录|login/i.test(msg) || (!json && /login|登录/.test(String(data)))) {
      notify("69云签到", "登录态过期", "登录态过期，请打开官网重新登录");
    } else if (json && (json.ret === 1 || json.ret === "1" || /成功|已签到|已经签到|签到过/.test(msg))) {
      notify("69云签到", "69云签到成功", msg || "签到成功");
    } else if (msg) {
      notify("69云签到", "签到结果", msg);
    } else {
      notify("69云签到", "签到失败", "响应异常（HTTP " + status + "），请打开官网手动签到确认");
    }
    $done();
  });
}
