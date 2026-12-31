import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { newBook } from '../app/domain/book.ts'
import { fileStore } from '../server/utils/fileStore.ts'

const folder = mkdtempSync(join(tmpdir(), 'cashbook-'))
process.env.DATA_DIR = folder
after(() => rmSync(folder, { recursive: true }))

test('a username can be used once', async () => {
    const user = { username: 'an', salt: 's', hash: 'h' }
    assert.equal((await fileStore.addUser(user))?.id, 1)
    assert.equal(await fileStore.addUser(user), null)
    assert.equal((await fileStore.findUser('an'))?.id, 1)
})

test('an outdated book is not saved', async () => {
    const book = newBook()
    assert.equal(await fileStore.saveBook(1, { ...book, revision: 1 }, 0), true)
    assert.equal(await fileStore.saveBook(1, { ...book, revision: 1 }, 0), false)
    assert.equal(await fileStore.saveBook(1, { ...book, revision: 2 }, 1), true)
    assert.equal((await fileStore.readBook(1))?.revision, 2)
})
