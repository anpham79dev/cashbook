# Cashbook

Personal expense tracker built with Nuxt 4 and Tabler. The interface is in Vietnamese.

## Run

```
npm install
npm run dev
```

Open http://localhost:3000 and choose "Tạo tài khoản" (create account) to start.

## Data

Everything is stored in the `data/` folder, which is not committed to git. Copy the folder to back it up.

- `data/users.json`: accounts, passwords are hashed
- `data/books/<id>.json`: one book per account, with the previous version in `.bak`

## Scripts

- `npm test`: run the tests
- `npm run format`: format the code with Prettier
