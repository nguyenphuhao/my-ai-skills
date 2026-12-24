#!/usr/bin/env node
// Gửi tin FCM (HTTP v1), dùng phiên `firebase login` có sẵn (không cần file khoá riêng).
// node send-fcm.mjs --project PROJECT (--topic TOPIC | --token TOKEN) --title "..." --body "..." [--link URL] [--dry-run]
import { createRequire } from 'node:module'
import { readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { homedir } from 'node:os'

function arg(name) {
  const i = process.argv.indexOf(`--${name}`)
  return i > 0 ? process.argv[i + 1] : undefined
}
const flag = (name) => process.argv.includes(`--${name}`)

function firebaseToolsDir() {
  const base = join(homedir(), '.npm', '_npx')
  const hits = existsSync(base)
    ? readdirSync(base).map((d) => join(base, d, 'node_modules', 'firebase-tools')).filter((p) => existsSync(join(p, 'lib', 'apiv2.js')))
    : []
  if (!hits.length) throw new Error('Không thấy firebase-tools. Chạy: npx -y firebase-tools@latest --version')
  return hits[0]
}

const project = arg('project')
const topic = arg('topic')
const token = arg('token')
const title = arg('title')
const body = arg('body')
const link = arg('link')
const dryRun = flag('dry-run')

if (!project) throw new Error('Cần --project')
if (!!topic === !!token) throw new Error('Cần đúng một trong --topic hoặc --token')
if (!title || !body) throw new Error('Cần --title và --body')
if (link && !/^https:\/\//.test(link)) throw new Error('--link phải là https://')

const require = createRequire(join(firebaseToolsDir(), 'lib', 'index.js'))
const { Client } = require('./apiv2')
const { messagingApiOrigin } = require('./api')
const { requireAuth } = require('./requireAuth')
const { getGlobalDefaultAccount } = require('./auth')
const account = getGlobalDefaultAccount()
if (!account) throw new Error('Chưa đăng nhập Firebase. Chạy: npx -y firebase-tools@latest login')
await requireAuth({ project, user: account.user, tokens: account.tokens })

const message = {
  ...(topic ? { topic } : { token }),
  notification: { title, body },
  ...(link ? { data: { link } } : {}),
  apns: { payload: { aps: { sound: 'default' } } },
}
const client = new Client({ urlPrefix: messagingApiOrigin(), apiVersion: 'v1' })
const res = await client.post(`/projects/${project}/messages:send`, { validate_only: dryRun, message })
console.log(JSON.stringify({ dryRun, target: topic ?? 'token', name: res.body.name }))
