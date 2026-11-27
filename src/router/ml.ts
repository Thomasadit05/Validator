import { Result } from '../utils'

export default async function ml(id: number, zone: number): Promise<Result> {
  // Jalur 1: Mobapay Official API
  try {
    const mobaRes = await fetch(
      `https://www.mobapay.com/api/app_shop?app_id=100000&game_user_key=${encodeURIComponent(String(id))}&game_server_key=${encodeURIComponent(String(zone))}&country=ID&language=id&shop_id=1001`,
      {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      }
    )
    if (mobaRes.ok) {
      const mobaData = await mobaRes.json()
      const userName = mobaData?.data?.user_info?.user_name
      if (userName && String(userName).trim() !== '') {
        return {
          success: true,
          game: 'Mobile Legends: Bang Bang',
          id,
          server: zone,
          name: String(userName).trim()
        }
      }
    }
  } catch (_) {}

  // Jalur 2: Codashop Inquiry API
  try {
    const now = new Date()
    const dateStr = `${now.getMonth() + 1}/${now.getDate()}/${now.getFullYear()}-${now.getHours()}${now.getMinutes()}`
    const body = new URLSearchParams({
      'voucherPricePoint.id': '27670',
      'voucherPricePoint.price': '1500',
      'voucherPricePoint.variablePrice': '0',
      'n': dateStr,
      'email': '',
      'userVariablePrice': '0',
      'order.data.profile': 'eyJuYW1lIjoiICIsImRhdGVvZmJpcnRoIjoiIiwiaWRfbm8iOiIifQ==',
      'user.userId': String(id),
      'user.zoneId': String(zone),
      'msisdn': '',
      'voucherTypeName': 'MOBILE_LEGENDS',
      'shopLang': 'id_ID'
    })

    const codaRes = await fetch('https://order-sg.codashop.com/initPayment.action', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Accept': 'application/json',
        'Origin': 'https://www.codashop.com',
        'Referer': 'https://www.codashop.com/',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      body: body.toString()
    })

    if (codaRes.ok) {
      const codaData = await codaRes.json()
      const rawName = codaData?.confirmationFields?.username
      if (rawName && String(rawName).trim() !== '') {
        let cleanName = String(rawName).replace(/\+/g, ' ')
        try {
          cleanName = decodeURIComponent(cleanName)
        } catch (_) {}
        return {
          success: true,
          game: 'Mobile Legends: Bang Bang',
          id,
          server: zone,
          name: cleanName.trim()
        }
      }
    }
  } catch (_) {}

  throw new Error('Not found')
}
