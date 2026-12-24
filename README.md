# NamHuynh_autobot

[![CI](https://github.com/NamHuynh208/NamHuynh_autobot/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/NamHuynh208/NamHuynh_autobot/actions/workflows/ci.yml)

AutoBot collects text messages from **Discord** and **Messenger** into SQLite, uses AI (an OpenAI-compatible API) to write scheduled Vietnamese digests, shows them on a web dashboard and sends reports through **Facebook Page Messenger**.

**Live demo:** https://autobot.namprojects.site/demo (the real dashboard on made-up messages, no account needed). The interface is in Vietnamese.

## Features

- Collects Discord messages (filtered by Server ID / Channel ID, with an ignore list).
- Collects Messenger messages through Synapse + mautrix-meta (Compose profile `messenger`, optional).
- Scheduled AI summaries, with report history kept in SQLite.
- Web dashboard (FastAPI + plain HTML/CSS/JS, no Node build) with admin login.
- Chat with the Facebook Page: ask questions about collected data, quick commands such as `/tomtat` (summarize) and `/status`.
- Deployment with Docker Compose + systemd + Cloudflare Tunnel.

## Structure

```text
.
├── autobot/            # Main source (see autobot/README.md for detailed setup)
│   ├── app/            # FastAPI, listener Discord/Matrix, AI, dashboard
│   ├── deploy/         # systemd, Cloudflare Tunnel, bootstrap Matrix
│   ├── tests/          # unittest, no real tokens needed
│   ├── .env.example    # Sample environment variables
│   └── docker-compose.yml, Dockerfile, requirements.txt
└── DESIGN.md, PRODUCT.md
```

## Quick start

```bash
cd autobot
cp .env.example .env      # fill in ADMIN_PASSWORD, OPENAI_API_KEY, tokens... (do NOT commit .env)
docker compose up -d autobot
curl -fsS http://127.0.0.1:8080/healthz
```

Run the tests:

```bash
cd autobot
python -m unittest discover tests
```

Full guide (Messenger bridge, Facebook Page webhook, Cloudflare Tunnel, systemd): [autobot/README.md](autobot/README.md).

## Security

- All secrets live in `autobot/.env` (ignored by `.gitignore`); the repository contains only `autobot/.env.example` with empty values.
- `runtime/` and `data/` (Meta session, Synapse DB, SQLite) are never committed.
- `DISCORD_USER_TOKEN` is a personal account token (self-bot). This violates Discord's terms and can get the account banned; leave it empty if you do not accept the risk.
