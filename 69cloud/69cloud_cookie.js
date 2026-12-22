// 69云每日签到 - 登录态抓取
// 打开官网用户页或手动签到时自动保存 Cookie，仅存本机 persistentStore
const url = $request.url || "";
if ($request.method === "OPTIONS") {
  $done({});
} else {
  const headers = $request.headers || {};
  // 大小写兼容，多 cookie 头合并
  const cookieParts = [];
  let ua = "";
  let referer = "";
  let host = "";
  Object.keys(headers).forEach((k) => {
    const lk = k.toLowerCase();
    const v = headers[k];
    if (lk === "cookie" && v) {
      (Array.isArray(v) ? v : [v]).forEach((c) => { if (c) cookieParts.push(c); });
    } else if (lk === "user-agent" && v) {
      ua = Array.isArray(v) ? v[0] : v;
    } else if (lk === "referer" && v) {
      referer = Array.isArray(v) ? v[0] : v;
    } else if (lk === "host" && v) {
      host = Array.isArray(v) ? v[0] : v;
    }
  });
  const cookie = cookieParts.join("; ");
  if (!host) {
    const m = url.match(/^https:\/\/([^/]+)/);
    if (m) host = m[1];
  }
  // 防空覆盖：新值为空不写
  if (cookie) {
    const old = $persistentStore.read("69cloud_cookie") || "";
    $persistentStore.write(cookie, "69cloud_cookie");
    if (ua) $persistentStore.write(ua, "69cloud_ua");
    if (referer) $persistentStore.write(referer, "69cloud_referer");
    if (host) $persistentStore.write(host, "69cloud_host");
    if (!old) {
      $notification.post("69云签到", "69云登录态已保存", "每天 0:05 将自动签到");
    } else if (old !== cookie) {
      console.log("69云签到: 登录态已更新");
    }
  }
  $done({});
}
