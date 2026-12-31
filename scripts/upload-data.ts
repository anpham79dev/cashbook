// Copies local accounts and books to an empty Upstash Redis database
import { readBookFile, readUsers } from '../server/utils/fileStore.ts'
import { countUsers, hasRedis, importUser, redisStore } from '../server/utils/redisStore.ts'

function stop(message: string): never {
    console.error(message)
    process.exit(1)
}

if (!hasRedis()) stop('Missing KV_REST_API_URL or KV_REST_API_TOKEN in .env.vercel')
const users = readUsers()
if (!users.length) stop('No local accounts found.')
if (await countUsers()) stop('The database already has accounts, nothing was copied.')

// Books first: a failed run leaves no accounts, so it can be run again
for (const { id, username } of users) {
    const book = readBookFile(id)
    const stored = await redisStore.readBook(id)
    if (book && !(await redisStore.saveBook(id, book, stored?.revision ?? 0)))
        stop(`Could not copy the book of ${username}.`)
}
for (const user of users) await importUser(user)
console.log(`Copied ${users.length} account(s).`)
