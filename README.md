<!--
  MaRuF Goat Bot — project documentation
  Maintained by MaRuF
-->

<div align="center">

<img src="https://i.ibb.co.com/C5jq0K4g/20261126-211440.jpg" alt="MaRuF" width="180" style="border-radius:50%;" />

# MaRuF Goat Bot

**A customizable Facebook Messenger automation framework**

[![Node.js](https://img.shields.io/badge/Node.js-26.x-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Version](https://img.shields.io/badge/version-7.1.5-5865F2?style=for-the-badge)](package.json)
[![License](https://img.shields.io/badge/license-MIT-green?style=for-the-badge)](LICENSE)
[![GitHub](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github)](https://github.com/itzmarufx8/MaRuF-Goat-BoT)

[Features](#-features) · [Requirements](#-requirements) · [Installation](#-installation) · [Configuration](#-configuration) · [Deployment](#-deployment) · [Development](#-development)

</div>

---

## 👋 About

**MaRuF Goat Bot** is a customized Facebook Messenger bot project built on the [Goat Bot V2](https://github.com/ntkhang03/Goat-Bot-V2) framework. It is maintained and extended by **MaRuF**, with a focus on command handling, bot administration, automation, and configurable behavior.

The project uses Node.js and the `@nirzon-islam/omega-fca` package as its configured Facebook Chat API provider.

## ✨ Features

- **Command system** — modular commands with role-based permissions.
- **Event handling** — supports message, reply, reaction, and chat events.
- **Admin tools** — configurable bot administrators and access controls.
- **Automation** — optional auto-restart, session refresh, and uptime features.
- **Message controls** — configurable reaction-based unsend behavior.
- **Humanizer** — optional command delay and cooldown controls.
- **Web dashboard** — configurable dashboard service.
- **Localization** — language setting available through project configuration.

> Feature availability depends on the current configuration and connected services. Some options are disabled by default.

## 🧰 Requirements

- [Node.js](https://nodejs.org/) **26.x**
- npm
- A Facebook account/session authorized for your own bot use
- Git

## 🚀 Installation

Clone the repository and install its dependencies:

```bash
git clone https://github.com/itzmarufx8/MaRuF-Goat-BoT.git
cd MaRuF-Goat-BoT
npm install
```

Start the bot:

```bash
npm start
```

For development:

```bash
npm run dev
```

## ⚙️ Configuration

Before starting the bot, review **`config.json`** and configure the account and settings required by your environment.

Common settings include:

| Setting | Purpose |
| --- | --- |
| `prefix` | Command prefix |
| `adminBot` | Facebook user IDs allowed to administer the bot |
| `language` | Bot language |
| `humanizer` | Command delay and cooldown behavior |
| `reactUnsend` | Reaction-based message unsend settings |
| `dashBoard` | Dashboard enablement and port |
| `optionsFca` | Facebook Chat API listener options |

**Security:** Never publish passwords, Facebook cookies/appstate, API keys, tokens, or other private credentials. Keep real credentials out of Git commits and screenshots. Use your hosting provider's secret/environment-variable settings where supported.

## ☁️ Deployment

The bot maintains persistent connections and may use local session files. Deploy it on an environment that supports long-running Node.js processes and persistent storage, such as a VPS or a correctly configured Railway service.

Typical start command:

```bash
npm start
```

After deployment, review the service logs and confirm that the bot starts and authenticates successfully. Keep account/session data private and provide it through a secure deployment workflow.

## 🧩 Development

Commands are stored in **`scripts/cmds/`**. A command module generally exports a configuration object and an `onStart` handler.

Minimal example:

```js
module.exports = {
  config: {
    name: "hello",
    version: "1.0.0",
    author: "MaRuF",
    countDown: 5,
    role: 0,
    shortDescription: "Send a greeting",
    category: "utility",
    guide: "{prefix}hello"
  },

  onStart: async function ({ message }) {
    return message.reply("Hello! 👋");
  }
};
```

### Useful scripts

| Command | Description |
| --- | --- |
| `npm start` | Start the bot |
| `npm run dev` | Start in development mode |
| `npm test` | Run the configured Node.js tests |

## 🧪 Testing

Run the project's configured tests with:

```bash
npm test
```

A successful local test run does not replace testing an authorized account login and live Messenger connection in your deployment environment.

## 🙌 Credits

- **MaRuF** — customization and maintenance of this project.
- **NTKhang** — creator of the original [Goat Bot V2](https://github.com/ntkhang03/Goat-Bot-V2) framework.
- **Omega FCA** — configured FCA provider: [`@nirzon-islam/omega-fca`](https://www.npmjs.com/package/@nirzon-islam/omega-fca).

This project builds on open-source work. Please retain the original project's credits and follow the applicable license terms.

---

<div align="center">

**Made and maintained by MaRuF**

[Repository](https://github.com/itzmarufx8/MaRuF-Goat-BoT) · [Report an issue](https://github.com/itzmarufx8/MaRuF-Goat-BoT/issues)

</div>
