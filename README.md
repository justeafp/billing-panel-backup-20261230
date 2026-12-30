<div align="center">

# Rensth

**Game, bot and application hosting panel.**

Fast, secure and fully customisable. Built on Pterodactyl and the Wings daemon.

<br/>

<img src=".github/assets/screenshots/console.png" alt="Rensth server console" width="90%"/>

</div>

---

## What is Rensth?

Rensth is the hosting panel behind [rensth.ai.id](https://rensth.ai.id). It manages game servers, bots and applications through the Wings daemon, and adds the parts a hosting business needs on top: billing, tickets, theming, two languages and a modernised UI.

Customers pick a plan, choose a location, pay, and their server is deployed automatically. Admins manage users, nodes, products and branding from one admin area.

## ✨ Highlights

| | |
|---|---|
| 💳 **Built-in billing** | Sell server plans with QRIS, Stripe or PayPal. Servers are created on payment and renewed automatically. |
| 🆓 **Free packages** | Offer free plans alongside paid ones. Users can upgrade whenever they like. |
| 🎨 **On-the-fly theming** | Change accent and component colours from the admin area with a live preview. |
| 🧭 **Panel modes** | **Standard** mode for hosting providers; **Personal** mode for small private setups; **Debug** mode for troubleshooting. |
| 🔐 **Modern authentication** | Passkeys (WebAuthn), TOTP two-factor, and Discord / Google sign-in. |
| 🎫 **Tickets & alerts** | A built-in support ticket system and site-wide alert banners. |
| 🤖 **AI assistant** | Optional AI assistant available from the server console. |
| 🔔 **Webhooks** | Send panel events to a Discord channel. |
| 🌐 **Two languages** | English and Bahasa Indonesia, switchable from the account page, with automatic detection by location. |
| 🛡️ **Resource guard** | Servers that stay above 85% CPU or memory are restarted automatically, with a configurable cooldown. |
| 🧩 **Extensible** | React + TypeScript + Tailwind frontend, Laravel backend. |

## 🧱 Stack

- **Panel** - Laravel (PHP 8.4), MariaDB, Redis, built with Vite.
- **Daemon** - [Wings](https://github.com/pterodactyl/wings) with Docker for game servers and bots.
- **Frontend** - React, TypeScript, Tailwind CSS.

## 🚀 Running the panel

The production installation is managed by Rensth on its own infrastructure.

For development:

```bash
composer install
pnpm install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
pnpm dev
php artisan serve
```

The Wings daemon needs to be reachable from the panel, and each node has to be configured in **Admin → Nodes**.

## 🌐 Languages

The panel ships with English (`en`) and Bahasa Indonesia (`id`). Users can pick a language under **Account → Language**, or leave it on *Automatic* so it follows their location and browser. Translation files live in `resources/lang` (backend) and `resources/scripts/i18n/locales` (frontend).

## 🛡️ Resource guard

`rensth:resource-guard` runs every minute. When a server's CPU or memory stays above the configured threshold for a number of checks, the server is restarted and put on cooldown. Settings are available in **Admin → Settings → General → Resource Guard**, or via environment variables:

```
RESOURCE_GUARD_ENABLED=true
RESOURCE_GUARD_THRESHOLD=85
RESOURCE_GUARD_CHECKS=2
RESOURCE_GUARD_COOLDOWN=10
```

Run `php artisan rensth:resource-guard --dry-run` to see what would happen without restarting anything.

## 📄 License

See [LICENSE.md](LICENSE.md).
