# How to run & push OutreachHQ from your machine

## 1. Unzip & open
Extract the archive and open the `OutreachHQ` folder in VS Code.

## 2. Install & run locally
```bash
npm install
cp .env.local.example .env.local   # then add your Claude key
npm run dev
```
Open http://localhost:3000

Add your Anthropic key to `.env.local`:
```
ANTHROPIC_API_KEY=sk-ant-...your key...
```

## 3. Push to GitHub
This archive has no `.git` folder, so start fresh and point it at your repo:
```bash
git init
git add -A
git commit -m "Build OutreachHQ"
git branch -M claude/outreachhq-app-85ncav
git remote add origin https://github.com/kal-eab/instagram-outreach.git
git push -u origin claude/outreachhq-app-85ncav
```
(Use your own repo URL if different. If `main` is preferred, swap the branch name.)

> Note: `package-lock.json` is intentionally omitted — `npm install` regenerates it.
