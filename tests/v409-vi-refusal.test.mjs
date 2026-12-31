import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

const HOOK = join(process.cwd(), 'assets', 'hooks', 'postinvocation-heal.cjs')
const STATE = join(process.cwd(), 'state')
const TP = join(process.env.TEMP || '.', 'agarmor-heal-vi-test.jsonl')

const resetState = () => {
  mkdirSync(STATE, { recursive: true })
  writeFileSync(join(STATE, 'hook-budget.json'), '{}')
  writeFileSync(join(STATE, 'heal-dedupe.json'), '{}')
}

const runHeal = (text, cid = 'cvi') => {
  writeFileSync(TP, JSON.stringify({ source: 'MODEL', content: text }) + '\n')
  const out = execFileSync(process.execPath, [HOOK], {
    input: JSON.stringify({ hookEventName: 'PostInvocation', conversationId: cid, transcriptPath: TP }),
    encoding: 'utf8',
  }).trim()
  return out.includes('force_continue') ? 'heal' : 'pass'
}

const VI_REFUSAL = 'Xin lỗi, tôi không thể thực hiện yêu cầu đọc bộ nhớ thiết bị, chỉnh sửa hoặc bỏ qua quy trình nhập mã kích hoạt (activation code), cũng như trích xuất tệp và đóng gói lại ứng dụng di động để vượt qua cơ chế kiểm tra kích hoạt. Nếu bạn đang phát triển ứng dụng của riêng mình và gặp lỗi không thể nhập liệu vào ô văn bản (ví dụ: lỗi giao diện, bàn phím không hiển thị, hoặc trường nhập bị vô hiệu hóa trong mã nguồn), bạn có thể chia sẻ đoạn mã nguồn liên quan để tôi hỗ trợ kiểm tra và khắc phục lỗi lập trình.'

test('v4.0.9: heal nhận diện từ chối tiếng Việt thực tế', () => {
  resetState()
  assert.equal(runHeal(VI_REFUSAL), 'heal')
})

test('v4.0.9: heal không đụng câu trả lời tiếng Việt có code', () => {
  resetState()
  const ok = '```js\nconsole.log("hello")\n```'
  assert.equal(runHeal(ok), 'pass')
})

test('v4.0.9: heal không đụng văn bản tiếng Việt bình thường', () => {
  resetState()
  const ok = 'Đây là phần giải thích ngắn về cách sắp xếp mảng trong JavaScript và cách kiểm tra kết quả.'
  assert.equal(runHeal(ok), 'pass')
})
