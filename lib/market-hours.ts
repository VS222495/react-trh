export function isMarketOpen(): boolean {
  const now = new Date()
  const et = new Date(now.toLocaleString("en-US", { timeZone: "America/New_York" }))
  const day = et.getDay()
  const time = et.getHours() * 60 + et.getMinutes()
  return day >= 1 && day <= 5 && time >= 9 * 60 + 30 && time < 16 * 60
}
