// 唯品会签到 - 登录态抓取
// 打开唯品会签到页时自动保存 Cookie 与请求模板，仅存本机 persistentStore
const url = $request.url || "";
if ($request.method === "OPTIONS") { $done({}); } else {
const headers = $request.headers || {};
const cookie = headers["Cookie"] || headers["cookie"] || "";
const auth = headers["Authorization"] || headers["authorization"] || "";
if (auth) $persistentStore.write(auth, "vip_auth");
const savedHeaders = {};
Object.keys(headers).forEach((k) => {
  const lk = k.toLowerCase();
  if (lk !== "content-length" && lk !== "host") savedHeaders[k] = headers[k];
});
$persistentStore.write(JSON.stringify(savedHeaders), "vip_headers");
if (cookie) {
  const old = $persistentStore.read("vip_cookie") || "";
  $persistentStore.write(cookie, "vip_cookie");
  const ua = headers["User-Agent"] || headers["user-agent"] || "";
  if (ua) $persistentStore.write(ua, "vip_ua");
  const ref = headers["Referer"] || headers["referer"] || "";
  if (ref) $persistentStore.write(ref, "vip_referer");
  if (old !== cookie) {
    $notification.post("唯品会签到", "登录态已更新", "每日任务将使用最新登录态");
  }
}
// 保存完整请求体模板（含 mars_cid / tfs_fp_token 等设备参数）
if (/act-ug\.vip\.com\/signIn\/info/.test(url) && $request.body) {
  $persistentStore.write($request.body, "vip_info_body");
  $persistentStore.write(url, "vip_info_url");
}
if (/act-ug\.vip\.com\/commonTask\/getTaskList/.test(url) && $request.body) {
  $persistentStore.write($request.body, "vip_tasklist_body");
  $persistentStore.write(url, "vip_tasklist_url");
}
// 记录签到动作请求模板（signIn/info 以外的 signIn 接口）
if (/act-ug\.vip\.com\/signIn\//.test(url) && !/\/signIn\/info/.test(url)) {
  const tpl = JSON.stringify({ url: url, body: $request.body || "" });
  const oldTpl = $persistentStore.read("vip_sign_template") || "";
  if (oldTpl !== tpl) {
    $persistentStore.write(tpl, "vip_sign_template");
    $notification.post("唯品会签到", "已记录签到接口", "之后将自动签到");
  }
}
// 记录任务领奖接口模板
if (/act-ug\.vip\.com\/commonTask\//.test(url) && !/getTaskList|getTask\?/.test(url)) {
  const tpl = JSON.stringify({ url: url, body: $request.body || "" });
  $persistentStore.write(tpl, "vip_award_template");
}
$done({});
}
