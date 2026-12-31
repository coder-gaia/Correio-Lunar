import assert from 'node:assert/strict'
import test from 'node:test'
import { openSave } from '../src/save.ts'

const key = 'correio-lunar:save:v1'
const defaults = { language: 'pt-BR', completedRoutes: [], music: true, effects: true }
const delivered = { language: 'en', completedRoutes: ['aurora'], music: false, effects: true }

function storage(value = null) {
  return {
    writes: [],
    getItem(name) {
      return name === key ? value : null
    },
    setItem(name, data) {
      this.writes.push(name)
      value = data
    },
  }
}

test('opening an empty store returns defaults without writing', () => {
  const store = storage()
  const save = openSave(() => store)
  assert.equal(save.persistent, true)
  assert.deepEqual(save.profile, defaults)
  assert.deepEqual(store.writes, [])
})

test('language, stamps and independent audio settings round-trip under the v1 key', () => {
  const store = storage()
  const save = openSave(() => store)
  const complete = { ...delivered, completedRoutes: ['aurora', 'farol', 'mare'] }
  for (const profile of [{ ...defaults, effects: false }, delivered, complete]) {
    save.write(profile)
    assert.deepEqual(JSON.parse(store.getItem(key)), { version: 1, ...profile })
    assert.deepEqual(store.writes, [key])
    store.writes.length = 0
    const reopened = openSave(() => store)
    assert.equal(reopened.persistent, true)
    assert.deepEqual(reopened.profile, profile)
    assert.deepEqual(store.writes, [])
  }
})

function checkFallback(save) {
  assert.equal(save.persistent, false)
  assert.deepEqual(save.profile, defaults)
  assert.doesNotThrow(() => save.write(delivered))
}

test('invalid or unsupported records stay untouched, even after another delivery', () => {
  const records = [
    { version: 2 }, { version: '1' }, { version: undefined },
    { language: 'fr' }, { music: 1 }, { effects: 'false' },
    { completedRoutes: null }, { completedRoutes: 'aurora' },
    { completedRoutes: ['unknown'] }, { completedRoutes: ['aurora', 'aurora'] },
  ].map(fields => JSON.stringify({ version: 1, ...delivered, ...fields }))

  for (const raw of ['', '{', 'null', '[]', ...records]) {
    const store = storage(raw)
    checkFallback(openSave(() => store))
    assert.deepEqual(store.writes, [], raw)
    assert.equal(store.getItem(key), raw)
  }
})

function blocked() {
  throw new Error('Storage unavailable')
}

test('blocked access and failed reads allow in-memory play without writing', () => {
  checkFallback(openSave(blocked))
  const store = { ...storage(), getItem: blocked }
  checkFallback(openSave(() => store))
  assert.deepEqual(store.writes, [])
})

test('failed writes switch to in-memory play without throwing', () => {
  const store = { ...storage(), setItem: blocked }
  const save = openSave(() => store)
  assert.equal(save.persistent, true)
  assert.doesNotThrow(() => save.write(delivered))
  assert.equal(save.persistent, false)
  assert.doesNotThrow(() => save.write(defaults))
})
