import { test, expect } from '@playwright/test'
import { createClient } from '@supabase/supabase-js'

// E2E de pedidos (Etapa 3). Requiere SB_URL/SB_ANON/SB_SVC por env (service_role, NO en el repo).
const { SB_URL, SB_ANON, SB_SVC } = process.env as Record<string, string>
const email = `amanti.qa.ord.${Date.now()}@gmail.com`
const pass = 'AmantiQA1234!'
let admin: any = null
let uid: string | null = null
let guestOk = false // ¿orders.user_id es nullable? (pedidos de invitado)

test.describe('pedidos · Etapa 3', () => {
  test.skip(!SB_URL || !SB_ANON || !SB_SVC, 'requiere SB_URL/SB_ANON/SB_SVC')

  test.beforeAll(async () => {
    admin = createClient(SB_URL, SB_SVC, { auth: { persistSession: false } })
    const { data } = await admin.auth.admin.createUser({ email, password: pass, email_confirm: true, user_metadata: { full_name: 'QA Ord' } })
    uid = data.user.id
    // Sonda: intenta crear un order de invitado (user_id null). Si pasa, guest habilitado.
    const probe = await admin.from('orders').insert({ status: 'pending', total: 0, currency: 'MXN', payment_method: '__probe__' }).select('id').single()
    if (!probe.error && probe.data) { guestOk = true; await admin.from('orders').delete().eq('id', probe.data.id) }
  })
  test.afterAll(async () => { if (admin && uid) await admin.auth.admin.deleteUser(uid) })
  test.beforeEach(async ({ context, page }) => {
    await context.addCookies([
      { name: 'amanti_age_ok', value: '1', url: 'http://localhost:3010' },
      { name: 'amanti_cookie_consent', value: 'rejected', url: 'http://localhost:3010' },
    ])
    // Suprime el WelcomeModal (timer): su overlay intercepta clicks a media prueba.
    await page.addInitScript(() => localStorage.setItem('amanti_welcome_seen', '1'))
  })

  async function login(page: any) {
    await page.goto('/cuenta')
    await page.getByPlaceholder('Correo').fill(email)
    await page.getByPlaceholder('Contraseña').fill(pass)
    await page.getByRole('button', { name: 'Iniciar sesión' }).click()
    await expect(page.getByRole('button', { name: 'Cerrar sesión' })).toBeVisible({ timeout: 15000 })
  }

  test('FASE A · checkout autenticado crea order pending + items con user_id', async ({ page }) => {
    await login(page)
    // fetch desde el navegador (incluye la cookie de sesión, como carrito.vue) -> user_id asociado
    const out = await page.evaluate(async () => {
      const r = await fetch('/api/paypal-checkout', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
        body: JSON.stringify({ envio: { email: 'qa@example.com', recipient: 'QA PayPal', phone: '4431112233', line1: 'Calle 1 #2', city: 'Morelia', state: 'Michoacán', postal_code: '58000' }, items: [
          { slug: 'vibrating-g', name: 'Vibrating G', price: 1013, quantity: 2 },
          { slug: 'denzel', name: 'Denzel', price: 400, quantity: 1 },
        ] }),
      })
      return r.status
    })
    expect(out).toBe(502) // PayPal de prueba falla, pero el order ya se creó

    const { data: orders } = await admin.from('orders')
      .select('*').eq('user_id', uid).eq('payment_method', 'paypal')
      .order('created_at', { ascending: false }).limit(1)
    expect(orders.length).toBe(1)
    const o = orders[0]
    expect(o.status).toBe('pending')
    expect(o.total).toBe(2242)
    expect(o.currency).toBe('MXN')

    const { data: items } = await admin.from('order_items')
      .select('*').eq('order_id', o.id).order('line_total', { ascending: false })
    expect(items.length).toBe(2)
    expect(items[0]).toMatchObject({ product_name: 'Firmeza Vibrante', quantity: 2, unit_price: 921, line_total: 1842, product_slug: 'vibrating-g' })
    expect(items[0].line_total).toBe(items[0].unit_price * 2)
    expect(o.total).toBe(items.reduce((sum: number, item: any) => sum + Number(item.line_total), 0))
    expect(items[0].image_url).toContain('/products/vibrating-g')

    await admin.from('orders').delete().eq('id', o.id)
  })

  test('FASE A · checkout PayPal de invitado crea order pending con payment_method paypal', async ({ request }) => {
    test.skip(!guestOk, 'orders.user_id es NOT NULL — corre el ALTER')
    // Con dirección y correo, porque sin ellos el servidor frena con 400 antes de llegar a PayPal.
    const res = await request.post('/api/paypal-checkout', { data: {
      items: [{ slug: 'denzel', name: 'Denzel', price: 400, quantity: 1 }],
      envio: { email: 'amanti.qa.pp@gmail.com', recipient: 'QA PayPal', phone: '4431112233', line1: 'Calle 1 #2', city: 'Morelia', state: 'Michoacán', postal_code: '58000' },
    } })
    expect(res.status()).toBe(502) // credenciales dummy: PayPal rechaza el token, pero el order ya se creó
    const { data: orders } = await admin.from('orders')
      .select('*').is('user_id', null).eq('payment_method', 'paypal')
      .order('created_at', { ascending: false }).limit(1)
    expect(orders.length).toBe(1)
    expect(orders[0].status).toBe('pending')
    expect(orders[0].shipping_address?.postal_code).toBe('58000')
    await admin.from('orders').delete().eq('id', orders[0].id)
  })

  test('FASE C · pedido WhatsApp de invitado inserta order pending + items', async ({ request }) => {
    test.skip(!guestOk, 'orders.user_id es NOT NULL — corre el ALTER')
    const res = await request.post('/api/order-whatsapp', { data: { items: [{ slug: 'denzel', name: 'Denzel', price: 400, quantity: 1 }] } })
    expect(res.ok()).toBeTruthy()
    const { orderId } = await res.json()
    try {
      const { data: o } = await admin.from('orders').select('status, payment_method, user_id').eq('id', orderId).single()
      expect(o.status).toBe('pending')
      expect(o.payment_method).toBe('whatsapp')
      expect(o.user_id).toBeNull()
      const { data: items } = await admin.from('order_items').select('*').eq('order_id', orderId)
      expect(items.length).toBe(1)
      expect(items[0].product_name).toBe('Denzel')
    } finally {
      await admin.from('orders').delete().eq('id', orderId)
    }
  })

  test('FASE C/D · pedido WhatsApp con sesión se registra y aparece en Mis pedidos', async ({ page }) => {
    await login(page)
    const res = await page.evaluate(async () => {
      const r = await fetch('/api/order-whatsapp', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
        body: JSON.stringify({ items: [{ slug: 'denzel', name: 'Denzel', price: 400, quantity: 3 }] }),
      })
      return { status: r.status, body: await r.json() }
    })
    expect(res.status).toBe(200)
    const orderId = res.body.orderId
    try {
      // en DB: pending, whatsapp, user_id del usuario
      const { data: o } = await admin.from('orders').select('status, payment_method, user_id').eq('id', orderId).single()
      expect(o).toMatchObject({ status: 'pending', payment_method: 'whatsapp', user_id: uid })
      // aparece en "Mis pedidos"
      await page.getByRole('button', { name: 'Pedidos' }).click()
      const folio = '#' + String(orderId).slice(0, 8).toUpperCase()
      await expect(page.getByText(folio)).toBeVisible({ timeout: 10000 })
      await expect(page.getByText('$ 1,200')).toBeVisible() // 400 x 3
    } finally {
      await admin.from('orders').delete().eq('id', orderId)
    }
  })
})

test('Las rutas de pago retiradas no aceptan solicitudes', async ({ request }) => {
  const responses = [
    await request.get('/api/mp-webhook'),
    await request.post('/api/mp-webhook', { data: {} }),
    await request.post('/api/checkout', { data: {} }),
  ]
  for (const response of responses) expect([404, 405, 410]).toContain(response.status())
})
