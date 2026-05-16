import { Pool } from 'pg'

declare global {
  var _oraionPool: Pool | undefined
}

export const db: Pool =
  global._oraionPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
  })

if (process.env.NODE_ENV !== 'production') global._oraionPool = db
