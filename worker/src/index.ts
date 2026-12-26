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

type NewContact = {
    name?: string
    birth_month?: number
    birth_day?: number
    birth_year?: number | null
    notes?: string
}

app.post('/api/contacts', async (c) => {
    let body: NewContact
    try {
        body = await c.req.json<NewContact>()
    } catch {
        return c.json({ error: 'Invalid JSON' }, 400)
    }

    const name = body.name?.trim()
    const month = Number(body.birth_month)
    const day = Number(body.birth_day)
    const year = body.birth_year == null ? null : Number(body.birth_year)

    const maxDay = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1] ?? 31
    const currentYear = new Date().getUTCFullYear()

    if (!name || !Number.isInteger(month) || month < 1 || month > 12 ||
        !Number.isInteger(day) || day < 1 || day > maxDay) {
        return c.json({ error: 'name, birth_month (1-12), birth_day required' }, 400)
    }
    if (year !== null && (!Number.isInteger(year) || year < 1900 || year > currentYear)) {
        return c.json({ error: `birth_year must be between 1900 and ${currentYear}` }, 400)
    }

    const notes = typeof body.notes === 'string' ? body.notes.trim() : ''

    const result = await c.env.DB
        .prepare('INSERT INTO contacts (name, birth_month, birth_day, birth_year, notes) VALUES (?, ?, ?, ?, ?)')
        .bind(name, month, day, year, notes)
        .run()

    return c.json({ id: result.meta.last_row_id }, 201)
})

app.delete('/api/contacts/:id', async (c) => {
    const id = Number(c.req.param('id'))
    if (!Number.isInteger(id) || id < 1) {
        return c.json({ error: 'Invalid id' }, 400)
    }

    const result = await c.env.DB
        .prepare('DELETE FROM contacts WHERE id = ?')
        .bind(id)
        .run()

    if (!result.meta.changes) return c.json({ error: 'Not found' }, 404)
    return c.json({ deleted: id })
})

export default app
