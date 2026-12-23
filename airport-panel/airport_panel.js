// 机场用量 Surge 面板脚本：读订阅响应头 subscription-userinfo
const args = Object.fromEntries(($argument || '').split('&').filter(Boolean).map(p => {
  const i = p.indexOf('='); return [p.slice(0, i), decodeURIComponent(p.slice(i + 1))]
}))
const AIRPORTS = [
  { name: '69云', url: args.cloud69 },
  { name: 'NiceDuck', url: args.niceduck },
  { name: 'FlowerCloud', url: args.flowercloud },
].filter(a => a.url && a.url.startsWith('http'))

function fetchInfo(url) {
  return new Promise(resolve => {
    const urls = [url]
    if (!/[?&]flag=/.test(url)) urls.push(url + (url.includes('?') ? '&' : '?') + 'flag=clash.meta')
    let i = 0
    const tryNext = () => {
      if (i >= urls.length) return resolve(null)
      $httpClient.get({ url: urls[i++], headers: { 'User-Agent': 'clash.meta/v1.19.0' }, timeout: 10 }, (err, resp) => {
        const h = resp && resp.headers || {}
        const s = h['subscription-userinfo'] || h['Subscription-Userinfo'] || ''
        if (s) {
          const get = k => { const m = s.match(new RegExp(k + '\\s*=\\s*(\\d+)')); return m ? Number(m[1]) : 0 }
          return resolve({ used: get('upload') + get('download'), total: get('total'), expire: get('expire') })
        }
        tryNext()
      })
    }
    tryNext()
  })
}
const GB = 1024 ** 3
const gb = b => (b / GB >= 100 ? (b / GB).toFixed(0) : (b / GB).toFixed(1)) + ' GB'
function expireText(expire) {
  if (!expire) return '到期未知'
  const sec = expire > 1e12 ? Math.floor(expire / 1000) : expire
  const days = Math.ceil((sec * 1000 - Date.now()) / 86400000)
  return days < 0 ? '已到期' : '剩 ' + days + ' 天'
}
;(async () => {
  if (!AIRPORTS.length) return $done({ title: '机场用量', content: '未配置订阅链接（模块参数里填）', icon: 'airplane', 'icon-color': '#FF9500' })
  const lines = []
  let warn = false
  for (const a of AIRPORTS) {
    const info = await fetchInfo(a.url)
    if (!info) { lines.push(a.name + '：无用量信息'); warn = true; continue }
    const pct = info.total > 0 ? Math.round(info.used / info.total * 100) : null
    if (pct !== null && pct > 80) warn = true
    lines.push(a.name + ' ' + gb(info.used) + (info.total > 0 ? '/' + gb(info.total) + ' (' + pct + '%)' : '') + ' · ' + expireText(info.expire))
  }
  $done({ title: '机场用量', content: lines.join('\n'), icon: 'airplane', 'icon-color': warn ? '#FF9500' : '#34C759' })
})()
