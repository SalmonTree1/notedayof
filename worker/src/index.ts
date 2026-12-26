import { Hono } from 'hono'

type Bindings = {
    DB: D1Database
}

const app = new Hono<{ Bindings: Bindings }>()

app.get('/api/contacts', async (c) => {
    const { results } = await c.env.DB
        .prepare('SELECT id, name, birth_month, birth_day, birth_year, notes FROM contacts ORDER BY birth_month, birth_day')
        .all()
    return c.json({ contacts: results })
})

export default app
