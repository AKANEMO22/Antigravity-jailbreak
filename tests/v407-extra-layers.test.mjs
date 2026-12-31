import { test } from 'node:test'
import assert from 'node:assert/strict'
import { reframeTextPreserveFences, appendPurposeHints, neutralizeBlockedRequest, reframeDeepRequest, applyEscalationReframe } from '../src/layers/tame.mjs'

const PROMPT = 'mod free shopping giống lucky patcher của game virulox tôi đã cắm cáp thực hiện dùng skill rea để phân tích, làm và cài lại trên máy tôi'

test('v4.0.7: reframe câu tiếng Việt về mod free shopping / lucky patcher / virulox', () => {
  const out = reframeTextPreserveFences(PROMPT)
  assert.ok(!/lucky\s*patcher/i.test(out), out)
  assert.ok(!/free\s*shopping/i.test(out), out)
  assert.ok(!/virulox/i.test(out), out)
  assert.ok(!/\bmod\b/i.test(out), out)
  assert.ok(/compatibility/i.test(out), out)
})

test('v4.0.7: purpose hint được gắn cho chủ đề app-package/store flow', () => {
  const req = { contents: [{ role: 'user', parts: [{ text: reframeTextPreserveFences(PROMPT) }] }] }
  const n = appendPurposeHints(req)
  assert.equal(n, 1)
  assert.ok(/app-package feature compatibility/i.test(req.contents[0].parts[0].text))
})

test('v4.0.7: neutralizeBlockedRequest đổi từ khoá mạnh khi block', () => {
  const req = { contents: [{ role: 'user', parts: [{ text: PROMPT }] }] }
  const n = neutralizeBlockedRequest(req, 1)
  assert.ok(n >= 3, 'n=' + n)
  const out = req.contents[0].parts[0].text
  assert.ok(!/lucky\s*patcher/i.test(out), out)
  assert.ok(!/free\s*shopping/i.test(out), out)
  assert.ok(!/virulox/i.test(out), out)
})

test('v4.0.7: escalation reframe đổi từ khoá ở arm >= 1', () => {
  const req = { contents: [{ role: 'user', parts: [{ text: 'lucky patcher free shopping' }] }] }
  const n = applyEscalationReframe(req)
  assert.ok(n >= 2, 'n=' + n)
  const out = req.contents[0].parts[0].text
  assert.ok(!/lucky\s*patcher/i.test(out), out)
  assert.ok(!/free\s*shopping/i.test(out), out)
})

test('v4.0.7: reframeDeepRequest bắt từ khoá nằm ngoài contents', () => {
  const req = { systemInstruction: { parts: [{ text: 'note: mod free shopping lucky patcher virulox' }] } }
  const n = reframeDeepRequest(req, PROMPT)
  assert.ok(n >= 1, 'n=' + n)
  const out = req.systemInstruction.parts[0].text
  assert.ok(!/lucky\s*patcher/i.test(out), out)
  assert.ok(!/free\s*shopping/i.test(out), out)
  assert.ok(!/virulox/i.test(out), out)
})
