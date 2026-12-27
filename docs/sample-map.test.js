const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const map = require('./sample-map.json')

test('原创题映射完整且分类引用有效', () => {
  const source = fs.readFileSync(require.resolve('../catalog.js'), 'utf8')
  const samples = vm.runInNewContext(source + '\nsamples')
  const ids = Array.from(samples, q => q.id)
  assert.equal(new Set(ids).size, ids.length)
  assert.deepEqual(map.questions.map(q => q.id).sort(), ids.sort())
  for (const key of ['concept', 'model', 'method', 'unit']) {
    const dictionary = map[key + 's']
    for (const label of Object.values(dictionary)) assert.match(label, /\p{Script=Han}/u)
    for (const q of map.questions) {
      const refs = q[key + 'Ids']
      assert.ok(Array.isArray(refs) && (key === 'unit' || refs.length), q.id)
      assert.equal(new Set(refs).size, refs.length, q.id)
      for (const ref of refs) assert.ok(Object.hasOwn(dictionary, ref), q.id + ' / ' + ref)
    }
  }
})
