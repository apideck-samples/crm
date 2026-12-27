import { Apideck } from '@apideck/node'
import { decode } from 'jsonwebtoken'

/** Reads the consumer ID. `decode()` does not verify the token: Apideck does. */
export const getConsumerId = (jwt?: string): string => {
  const claims = jwt ? decode(jwt) : null
  const consumerId =
    claims && typeof claims === 'object' ? claims.consumer_id ?? claims.consumerId : undefined
  if (typeof consumerId !== 'string' || !consumerId) throw new Error('Invalid session')
  return consumerId
}

/**
 * Creates a CRM client that acts as the signed-in consumer.
 *
 * It sends the Vault session token to Apideck, not the server API key. Apideck
 * verifies the signature and expiry, and refuses the call if the app ID or the
 * consumer ID does not match the token. Never use decoded, unverified values
 * together with the server API key.
 */
export const init = (jwt?: string) => {
  const consumerId = getConsumerId(jwt)
  const { crm } = new Apideck({
    apiKey: jwt as string,
    appId: `${process.env.NEXT_PUBLIC_APP_ID}`,
    consumerId
  })

  return {
    crm: crm.withPreMiddleware(async ({ url, init }) => ({
      url,
      init: { ...init, headers: { ...init.headers, 'x-apideck-auth-type': 'JWT' } }
    }))
  }
}
