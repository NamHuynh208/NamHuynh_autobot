# AutoBot

AutoBot collects Discord and Messenger text messages into SQLite, writes Vietnamese AI digests, keeps them on the dashboard at **https://autobot.example.com** and sends them through Facebook Page Messenger while Meta's messaging window is open. One FastAPI process serves the UI, API, Discord Gateway, Matrix sync and scheduler; no Node.js is needed to build or deploy.

```text
autobot/
├── .env.example, .gitignore, .dockerignore
├── Dockerfile, docker-compose.yml, requirements.txt
├── app/
│   ├── config.py, database.py, ai.py, page_chat.py, page_delivery.py
│   ├── discord_listener.py, messenger_bridge.py, summarizer.py, web_app.py
│   ├── dashboard.html, login.html
│   └── static/                 # style.css, dashboard.js, login.js
├── deploy/
│   ├── configure_matrix.py, profiles.env
│   └── autobot.service, cloudflared.yml
└── tests/                      # unittest; no real tokens needed
```

## 1. Install on Ubuntu

Copy the **contents of the `autobot/` folder**, including dotfiles, to `/opt/autobot`. Run the commands below in a shell that can manage Docker (use `sudo` if needed; Docker access is equivalent to root). Use Docker Engine 28 or later to avoid known loopback isolation problems in older versions.

```bash
cd /opt/autobot
umask 077
cp -n .env.example .env
install -d -m 0700 runtime runtime/synapse runtime/mautrix runtime/status
chmod 600 .env
openssl rand -hex 32
```

Set the random string above as `ADMIN_PASSWORD` in `.env` with an editor on the server. Secrets left empty in the sample are values you provide yourself; never commit `.env`, use `set -x`, or share the full output of `docker compose config` (it can print secrets). If a value contains `$` or `#`, wrap it in single quotes as Compose `.env` syntax requires.

- **Discord (optional):** the listener uses the `DISCORD_USER_TOKEN` of your own account, not a Bot Token or the Message Content Intent. It only collects messages from server channels the account can already view, and only stores Channel IDs in the whitelist. Turn on Developer Mode in Discord, choose **Copy Channel ID** (threads have their own IDs) and enter it on the dashboard. The listener sends nothing and does not collect DMs, bots, webhooks, attachments or messages missed while disconnected. [Discord does not allow self-bots and may ban the account](https://support.discord.com/hc/en-us/articles/115002192352-Automated-User-Accounts-Self-Bots). The token is a session-level secret that the whitelist does not limit; never share it, keep `.env` private, and leave the variable empty if you do not accept the risk. When upgrading, remove the old bot token setting and rebuild the image. Do not install `discord.py` and `discord.py-self` in the same Python environment, because both provide the `discord` module.
- **AI:** set `OPENAI_BASE_URL` to the provider's HTTPS base URL (usually ending in `/v1`, without `/chat/completions`), plus `OPENAI_MODEL` and `OPENAI_API_KEY`. The endpoint must support `POST /chat/completions` and return JSON or a `json` block in `choices[0].message.content`. The web UI can change the path and model, and switch origin within the `OPENAI_ALLOWED_ORIGINS` list (comma-separated HTTPS origins). Add only origins you trust: they receive the same API key and message content. For a private CA, add the trusted CA to the image; do not disable TLS or redirect requests automatically.

```bash
docker compose config --quiet
docker compose build autobot
docker compose up -d autobot
curl -fsS http://127.0.0.1:8080/healthz
```

**Following a whole Discord server:** with Developer Mode on, right-click the server icon → **Copy Server ID**. Paste the ID into **Cấu hình → Discord · Server IDs theo dõi** (Settings → Discord · Followed server IDs) and click **Lưu cấu hình** (Save settings). You do not need to list each Channel ID or restart after saving. You can still follow individual channels on other servers. Add a Channel ID or Thread ID to the ignore list to exclude it; ignoring a parent channel also excludes its threads. Add only servers whose content you are allowed to collect. Only new messages are collected; saved history is not deleted, and old messages without a Server ID can be queried only through the Channel ID whitelist.

## 2. Messenger: private Synapse + mautrix-meta

Run the following **once** for a new installation. If you use `sudo docker`, use it consistently in every command. `runtime/mautrix` holds the Meta session; `runtime/synapse` holds Matrix rooms and messages. AutoBot does not read the bridge's DB file. Synapse runs on SQLite for a personal deployment, and mautrix-meta has its own SQLite; for several accounts or higher load, move Synapse to PostgreSQL following the upstream guide. Do not share these folders between instances.

```bash
cd /opt/autobot
docker compose --profile messenger pull synapse mautrix-meta
docker compose --profile messenger run --rm --no-deps synapse generate
docker compose --profile messenger run --rm --no-deps mautrix-meta
docker compose run --rm --no-deps --user 0:0 --cap-add CHOWN --cap-add DAC_OVERRIDE --cap-add FOWNER \
  -v "$PWD/runtime:/setup" autobot python deploy/configure_matrix.py configure
docker compose --profile messenger run --rm --no-deps mautrix-meta
docker compose run --rm --no-deps --user 0:0 --cap-add CHOWN --cap-add DAC_OVERRIDE --cap-add FOWNER \
  -v "$PWD/runtime:/setup" autobot python deploy/configure_matrix.py register
docker compose --profile messenger up -d
curl -fsS http://127.0.0.1:8008/_matrix/client/versions
```

The two `mautrix-meta` runs above generate `config.yaml` and `registration.yaml` in turn, then exit. If your Docker Compose is too old to support `run --cap-add`, upgrade the Compose plugin first. The script writes the appservice registration into Synapse and makes the internal webhook token file read-only. `MATRIX_DOMAIN` defaults to `matrix.autobot.internal` and **needs no public DNS**; do not change it after creating accounts.

### Create Matrix accounts and log in to Meta

1. Create two local, **non-admin** Matrix accounts. The command prompts for a password; use two separate, long, random passwords.

   ```bash
   docker compose --profile messenger exec synapse register_new_matrix_user -c /data/homeserver.yaml -u bridgeowner --no-admin http://127.0.0.1:8008
   docker compose --profile messenger exec synapse register_new_matrix_user -c /data/homeserver.yaml -u autobot-reader --no-admin http://127.0.0.1:8008
   ```

2. From your own computer, use SSH port forwarding (if you use an SSH alias, enter it at the prompt). Use a Matrix desktop app you trust that supports custom homeservers and loopback HTTP, such as Element Desktop; choose **Other homeserver** `http://127.0.0.1:18008`. Do not publish Synapse through the Tunnel.

   ```bash
   read -rp 'Ubuntu SSH host/alias: ' SSH_HOST
   ssh -N -L 127.0.0.1:18008:127.0.0.1:8008 "$SSH_HOST"
   ```

3. Log in to Matrix as `bridgeowner`. Open a **private management room** containing only you and `@facebookbot:matrix.autobot.internal`. In this room send `login messenger` and wait for the bot to ask for cookies. This is a Matrix command; **do not send it to a bridged Messenger room**. Use your own Meta account with 2FA enabled.
4. Open a private window on **your own computer**, go to `https://www.messenger.com/` and log in normally. In DevTools → **Network** → **Fetch/XHR**, filter by `graphql`. Pick a request to the Meta site you logged in to and choose **Copy → Copy as cURL (POSIX)**, or **Copy as cURL** in Firefox. For the `login facebook` flow, do the same on `https://www.facebook.com/`. **Do not run this cURL command**, and do not paste it into a terminal, the dashboard or a paste service, or send it to anyone. Paste it directly into the private management room so the bot can parse it, as described in the [mautrix authentication docs](https://docs.mau.fi/bridges/go/meta/authentication.html). Cookies grant the same access as a login session; if your clipboard syncs to the cloud, turn that off first. Do this only on a Synapse server and computer you trust.
5. After the bot confirms, delete/redact the cookie message if it is still visible, clear the clipboard and close the private window. Redaction **does not guarantee** removal from backups or the database. If Meta requires a checkpoint, handle it in the official Meta app or site; do not repeat logins automatically. Revoke the Meta session if you suspect a leak. There is no guarantee the account will not hit a checkpoint, even when only collecting messages. If the management room has Matrix encryption on, this bridge cannot read it; use a separate **unencrypted** management room on the isolated local Synapse.
6. From the `bridgeowner` account in Matrix, invite `@autobot-reader:matrix.autobot.internal` to **only the portals you are allowed to collect from**. Do not invite it to the management room. Accept the invitations from a separate Matrix session for the reader. In Room Settings → Advanced, copy the Room ID that starts with `!` and paste it into the Messenger list on the dashboard. The reader needs no room admin rights; do not give it bridge permissions or use it to send messages. Do not send messages, typing indicators, reactions or read receipts from a Matrix client into the portals; close all Matrix clients once setup is done. `ephemeral_events=false` stops Synapse from forwarding typing/receipts through the appservice; keep this value if you rebuild the registration.

Get the access token with Python on Ubuntu. The script asks for the reader's password without showing it and prints only the token. Paste it into `MATRIX_ACCESS_TOKEN` in `.env`, then clear the clipboard. Logging out **the device that created this token** invalidates it; this device is independent of the desktop session used to accept invitations.

```bash
python3 - <<'PY'
import getpass, json, urllib.request
payload = json.dumps({
    'type': 'm.login.password',
    'identifier': {'type': 'm.id.user', 'user': 'autobot-reader'},
    'password': getpass.getpass('Matrix reader password: '),
    'initial_device_display_name': 'AutoBot ingest',
}).encode()
req = urllib.request.Request('http://127.0.0.1:8008/_matrix/client/v3/login', data=payload,
                             headers={'Content-Type': 'application/json'})
with urllib.request.urlopen(req, timeout=15) as response:
    print(json.load(response)['access_token'])
PY
docker compose --profile messenger up -d --force-recreate autobot
docker compose --profile messenger restart mautrix-meta
```

Wait for a **new text message** sent from the Messenger/Meta side, not from Matrix. The first sync takes a cursor and skips the history snapshot. AutoBot does not read ciphertext from encrypted Matrix rooms, or attachments, reactions, edits or deleted messages. `encryption.allow=false` refers to the **Matrix** side; the bridge can decrypt messages arriving from **Meta** if the session is valid and Meta allows it. AutoBot does not bypass PINs or restore encrypted history, and has no code to send messages, mark them as read or change data on Messenger. Upstream mautrix-meta can still send if the operator types into a portal from a Matrix client; this setup is not a sandbox that enforces Meta's policies.

## 3. Cloudflare Tunnel and systemd

This setup does not use Nginx or Certbot. Cloudflare provides HTTPS at the edge; cloudflared runs **on the Ubuntu host** and connects to `127.0.0.1:8080`, so inbound 80/443 stay closed. Allow outbound Cloudflare Tunnel traffic (7844 TCP/UDP) and outbound HTTPS to the upstream services. Install `cloudflared` from [Cloudflare's Ubuntu package](https://pkg.cloudflare.com/). Log in with an account that can manage your domain's zone.

```bash
cd /opt/autobot
cloudflared tunnel login
cloudflared tunnel create autobot
cloudflared tunnel route dns autobot autobot.example.com
read -rp 'UUID do cloudflared tunnel create in ra: ' TUNNEL_ID
sudo install -d -m 0750 /etc/cloudflared
sudo install -m 0600 "$HOME/.cloudflared/$TUNNEL_ID.json" "/etc/cloudflared/$TUNNEL_ID.json"
{ printf 'tunnel: %s\ncredentials-file: /etc/cloudflared/%s.json\n' "$TUNNEL_ID" "$TUNNEL_ID"; cat deploy/cloudflared.yml; } \
  | sudo tee /etc/cloudflared/config.yml >/dev/null
sudo chmod 600 /etc/cloudflared/config.yml
sudo cloudflared tunnel --config /etc/cloudflared/config.yml ingress validate
sudo cloudflared --config /etc/cloudflared/config.yml service install
sudo systemctl enable --now cloudflared
```

If an `autobot` record already exists, check it before deleting the old one and running `route dns` again. Do not copy the zone's `cert.pem` into the app folder. Check that `/internal` is not reachable through the Tunnel. Make sure no Cloudflare Cache Rule forces caching on this hostname. **Cloudflare Access is recommended:** Zero Trust → Access → Applications → Add application → Self-hosted → `autobot.example.com`; create an Allow policy for your email or group only, and never Bypass for Everyone. Keep AutoBot's own login as well.

```bash
sudo install -m 0644 deploy/autobot.service /etc/systemd/system/autobot.service
sudo systemctl daemon-reload
sudo systemctl enable --now autobot
docker compose --profile messenger ps
```

If you did not install Messenger, change `/opt/autobot/deploy/profiles.env` to `COMPOSE_PROFILES=` before enabling systemd. Compose handles container restarts; run only one Uvicorn worker and one AutoBot replica. After changing `.env`, run `sudo systemctl restart autobot`; with Messenger, also restart the bridge when the Meta status needs to be sent again. Settings changed in the web UI need no restart.

`OPENAI_BASE_URL` and `OPENAI_MODEL` in `.env` are defaults until settings are first saved. After that, SQLite keeps the chosen values; to move the endpoint to a new origin, update the allowlist in `.env`, restart, then change the URL on the dashboard. Keep the current origin in the allowlist until the switch is done.

## 4. Two-way chat through a Facebook Page (optional)

This uses the **official Facebook Page + Graph API** and is independent of mautrix-meta. It does not send with Meta cookies, a Matrix token or a personal account. If the `FB_*` variables and `MY_FB_PSID` are empty, replies are disabled. A Page dedicated to the assistant is recommended; it replies only to the configured account.

1. In [Meta for Developers](https://developers.facebook.com/apps/), create or choose an app that supports the **Messenger Platform** and connect a Page you manage. In Messenger → Settings / API Setup, create a **Page Access Token** for that Page (`pages_messaging`) and save it in `FB_PAGE_ACCESS_TOKEN`. Use the **Page ID**, or get it with `GET /me?fields=id,name` and the Page token, and save it in `FB_PAGE_ID`. Get `FB_APP_SECRET` from **App Settings → Basic → App Secret**. For accounts without a role on the app, Meta may require Live mode, Advanced Access and App Review; for a one-person bot, try first with an account that has a suitable role on the app and Page.
2. Use `openssl rand -hex 32` to **generate** `FB_VERIFY_TOKEN` yourself. Add it to `.env` and apply the new build:

   ```bash
   cd /opt/autobot
   docker compose up -d --build autobot
   ```

3. If **Cloudflare Access** is on, create a more specific application for `autobot.example.com/webhook/messenger` with a **Bypass policy on the webhook path only**. Meta cannot log in through Access. Keep the separate Allow policy for the dashboard; do not bypass the whole hostname or expose `/internal`. Make sure no Worker or WAF issues a browser challenge or changes payload bytes on the webhook path; do not log the `hub.verify_token` query or message bodies in Cloudflare or observability services if you use them.
4. In Messenger → Webhooks, enter the callback **`https://autobot.example.com/webhook/messenger`** and the same Verify Token as in `.env`. Subscribe to the **`messages`** field of the **Page** object, then subscribe the app to the right Page under Page subscriptions (Meta requires `pages_manage_metadata` when subscribing through the Graph API). The GET verification works before you have a PSID; a correctly signed POST is acknowledged, but questions are not processed until a PSID is set.
5. From your **personal account** in Messenger, send the Page a recognizable sentence (not as the Page). In the [Graph API Explorer](https://developers.facebook.com/tools/explorer/), choose the right app and **Page Access Token**, then call `GET /me/conversations?platform=messenger&fields=participants,messages.limit(5){from,message}`. Find that sentence and take the **sender's** `from.id`, not the Page ID or a public profile ID. That is the PSID (it matches `sender.id` in incoming webhooks). If the conversation is missing, check the token and permissions, app roles and result paging. Set `MY_FB_PSID` in `.env` and run `docker compose up -d autobot` again. Do not share the token or Graph Explorer responses, or log entire webhooks to find the PSID.
6. Send `/status` to check the reply, then try **“Có tin gì quan trọng từ sáng giờ?”** (Anything important since this morning?) or **“Tìm tin nhắn nhắc tới lịch họp”** (Find messages about the meeting schedule). `/tomtat` (summarize) confirms a run ID immediately; if there are messages to summarize, the report is saved on the dashboard and sent through Messenger while the 24-hour window is open. Send a message from another account to confirm that the Page does not reply.

Each report has one shared **⭐ Quan trọng** (Important) section, followed by a separate summary for each person or channel, headed by its name. Ordinary questions are answered by `OPENAI_MODEL`; questions that need advice or complex analysis (or start with `/tuvan`, "advise") go to the advisor model: the newest `*-sol` version the key lists in `/models`, or `OPENAI_ADVISOR_MODEL`. If the advisor model fails, the bot falls back to `OPENAI_MODEL` with `OPENAI_REASONING_EFFORT` and says so in the answer.

The AI uses a sample of the latest messages plus keyword search results from the past 30 days, only from sources that are still allowed; there is no conversation memory between questions. The question and excerpts go to the configured AI endpoint, and the answer is sent through Meta. Enable this only for sources you are allowed to share this way. Answers are sent only within the 24-hour window, using `RESPONSE`; digests use `UPDATE`. The worker deletes the question text after processing and keeps its ID until the window ends to prevent duplicates. If the Graph API fails, check the `Page Chat` log and send a new question once the problem is fixed. If Meta retires version `v21.0`, update `SEND_URL` in `app/page_delivery.py` according to the Send API docs.

## 5. Operation and verification

- Scheduled digests process messages not yet summarized at the configured interval, 120 minutes by default, counted from the start of the local day. The morning report defaults to `30 7 * * *` and covers the last 24 hours, including messages already summarized. Duplicate slots are not queued again; a scheduled run missed by more than 5 minutes is not made up. Unprocessed messages stay queued for the next run. Turning automation off does not cancel runs already queued. Empty digests are not sent.
- A run is split into batches when there are many messages. The digest, the summarized flags and the run's progress are saved in one SQLite transaction before sending. If AutoBot has not received a text message from you to the Page in the last 24 hours, or Meta refuses delivery, the digest is still on the dashboard. It is not sent later when you message again. Failed AI reports are retried after 60 seconds.
- The dashboard refreshes every 6 seconds while its tab is visible. The **Messenger Bridge** status comes from the mautrix webhook; with no events or stale data it shows no signal. **Đồng bộ Matrix** (Matrix sync) only tells you that `/sync` works. The whitelist affects newly collected messages and does not delete saved data. `is_summarized` does not reflect the read status on Discord/Messenger.
- Smoke test: log in to the dashboard → save the whitelist → send a sample text message → find it under **Tin nhắn** (Messages) → click **Quét & Tóm tắt ngay** (Scan & summarize now) → check the report and the summarized flag. To test digest delivery, send `/status` to the Page first, then check Messenger after the scan.
- View errors with `docker compose logs --tail 100 autobot`, `docker compose --profile messenger logs --tail 100 mautrix-meta` and `journalctl -u cloudflared -n 100`. Read logs on the server; do not post raw logs that contain secrets or chat content.
- The app does not encrypt SQLite/Matrix data at rest. Collect only from groups you have permission for, inform participants according to your policy, and do not collect from groups used to share OTPs or secrets. Messages are sent to the AI; digests may be sent to Meta. Use encrypted disks and backups, limit Docker admin access and set your own retention period.

When upgrading from an older version, back up SQLite first. The new version migrates the schema, keeps history and stores Messenger delivery status separately. Keep only the variables still used in `.env.example`, then run `docker compose up -d --build autobot`.

For a consistent backup: stop the stack, save `runtime/` and the SQLite volume (including WAL files if present), save `.env` separately, and encrypt everything before moving it off the machine. Do not use `docker compose down -v` while you still need the data. Test backup and recovery, and check image and dependency updates, before upgrading.

### Local testing

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python -m unittest discover -s tests -v
AUTOBOT_ENV_FILE=.env.example docker compose --env-file .env.example --profile messenger config --quiet
```
