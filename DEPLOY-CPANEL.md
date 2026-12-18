# Dawatnama ko cPanel par chalana

Zaroori: hosting mein **"Setup Node.js App"** ho, aur **Node.js 20 ya 22** mile.

## 1. Database banayein (sirf pehli dafa)
1. cPanel → **MySQL® Databases**
2. **Create New Database:** naam `dawatnama` (cPanel aage aap ka username laga dega, jaise `maaz_dawatnama`)
3. **Add New User:** naam `dawat` aur ek mazboot password (Password Generator se). Password likh lein.
4. **Add User To Database:** ye user aur database chunein → **ALL PRIVILEGES** → Make Changes
5. cPanel → **phpMyAdmin** → baayein taraf apna database chunein → **Import** tab → `schema.sql` chunein → **Go**

## 2. Email account (login codes ke liye)
1. cPanel → **Email Accounts** → **Create**: jaise `noreply@dawatnama.pk`, mazboot password
2. Us account ke saamne **Connect Devices** kholein aur **Outgoing Server** (SMTP) aur **Port** (aam tor par 465) note karein

## 3. Node.js App banayein
1. cPanel → **Setup Node.js App** → **Create Application**
   - Node.js version: **22** (ya 20)
   - Application mode: **Production**
   - Application root: `dawatnama`
   - Application URL: aap ka domain
   - Application startup file: `app.js`
2. **Environment variables** mein ye daalein (**Add Variable**):

| Name | Value |
|---|---|
| `NODE_ENV` | `production` |
| `DB_HOST` | `localhost` |
| `DB_NAME` | poora database naam, jaise `maaz_dawatnama` |
| `DB_USER` | poora user naam, jaise `maaz_dawat` |
| `DB_PASSWORD` | database user ka password |
| `AUTH_SECRET` | kam az kam 32 harf ka random text (Password Generator se 40+ harf) |
| `SMTP_HOST` | jaise `mail.dawatnama.pk` |
| `SMTP_PORT` | `465` |
| `SMTP_USER` | `noreply@dawatnama.pk` |
| `SMTP_PASS` | email account ka password |

3. **Create** / **Save** dabayein.

## 4. Website ki files upload karein
1. GitHub → repo → **Actions** → sab se upar wala hara (✓) run → neeche **Artifacts** → **dawatnama-cpanel** download karein
2. cPanel → **File Manager** → `dawatnama` folder (jo Application root rakha) → **Upload** → ye zip
3. Zip par right click → **Extract** → isi folder mein. Folder mein `app.js`, `server.js`, `.next`, `node_modules`, `public` hone chahiyein.
   (`.next` nazar na aaye to File Manager → Settings → **Show Hidden Files** on karein.)
4. **Setup Node.js App** → apni app → **Restart**
5. Domain kholein. Site chal rahi ho to **/login** par apna email daal kar code mangwa kar dekhein.

**"Run NPM Install" na dabayein.** Zaroori packages zip mein pehle se hain.

## Har update ke baad
GitHub par naya code aate hi Actions naya zip bana deta hai. Wohi qadam 4 dobara: download → upload → extract (overwrite) → Restart.

## Payment confirm karna
phpMyAdmin → `invitations` table → customer ka **code** (WhatsApp message mein "Invitation ID") dhoondein → `paid` ko `1` kar dein. Customer ab Publish kar sakta hai.
