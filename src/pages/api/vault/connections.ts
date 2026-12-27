import { VercelRequest, VercelResponse } from '@vercel/node'

import fetch from 'node-fetch'
import { getConsumerId } from '../_utils'

module.exports = async (req: VercelRequest, res: VercelResponse) => {
  const jwt = req.query.jwt as string

  let consumerId: string
  try {
    consumerId = getConsumerId(jwt)
  } catch {
    res.status(401).json({ error: 'Unauthorized', message: 'Invalid session' })
    return
  }

  // The session token authenticates this call, not the server API key.
  const raw = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/vault/connections?api=crm`, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${jwt}`,
      'X-APIDECK-AUTH-TYPE': 'JWT',
      'X-APIDECK-CONSUMER-ID': consumerId,
      'X-APIDECK-APP-ID': `${process.env.NEXT_PUBLIC_APP_ID}`
    }
  })
  const response = await raw.json()

  res.json(response)
}
