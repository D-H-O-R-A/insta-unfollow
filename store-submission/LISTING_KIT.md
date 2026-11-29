# Kit Oficial de Submissão às Lojas — Insta Unfollow v1.2.0

**Autoria:** Diego Oris ([https://diegooris.ch](https://diegooris.ch))  
**URL Oficial de Política de Privacidade (obrigatória nos formulários):**  
`https://github.com/D-H-O-R-A/insta-unfollow/blob/main/PRIVACY.md`  
**URL de Suporte / Código-Fonte:**  
`https://github.com/D-H-O-R-A/insta-unfollow`  
**Website Oficial:**  
`https://diegooris.ch`

---

## 1. Qual Arquivo Enviar em Cada Loja

| Loja Oficial (e navegadores atendidos) | Portal do Desenvolvedor | Arquivo exato para upload | Imagens prontas (`store-submission/images/`) |
| :--- | :--- | :--- | :--- |
| **Chrome Web Store** *(Chrome, Brave, Vivaldi, Arc, Dia, Chromium)* | [chrome.google.com/webstore/devconsole](https://chrome.google.com/webstore/devconsole) | `downloads/insta-unfollow-chrome-brave-vivaldi-arc-mv3.zip` | `store-icon-128x128.png`, `screenshot-1-studio-1280x800.png`, `promo-small-440x280.png`, `promo-marquee-1400x560.png` |
| **Firefox Add-ons — AMO** *(Firefox Desktop, Firefox Android, Zen, Floorp, Waterfox)* | [addons.mozilla.org/developers/addon/submit/distribution](https://addons.mozilla.org/developers/addon/submit/distribution) | 1º: `downloads/insta-unfollow-firefox-desktop-android.xpi`<br>2º (Source Code): `dist/insta-unfollow-source-code.zip` | `screenshot-1-studio-1280x800.png` |
| **Microsoft Edge Add-ons** *(Microsoft Edge)* | [partner.microsoft.com/dashboard/microsoftedge](https://partner.microsoft.com/dashboard/microsoftedge) | `downloads/insta-unfollow-edge-mv3.zip` | `edge-logo-300x300.png`, `screenshot-1-studio-1280x800.png`, `promo-small-440x280.png`, `promo-marquee-1400x560.png` |
| **Opera Add-ons** *(Opera & Opera GX)* | [addons.opera.com/developer](https://addons.opera.com/developer/) | `downloads/insta-unfollow-opera-mv3.zip` | `opera-icon-64x64.png`, `screenshot-1-studio-1280x800.png` |
| **Apple App Store Connect** *(Safari macOS & iOS)* | [appstoreconnect.apple.com](https://appstoreconnect.apple.com) | Rodar `xcrun safari-web-extension-converter` sobre `downloads/insta-unfollow-safari-webextension-mv3.zip` no Xcode | `assets/brand/logo-512.png`, `screenshot-1-studio-1280x800.png` |

---

## 2. Respostas Prontas de Privacidade & Permissões (Chrome Web Store / Edge / AMO)

Copie e cole diretamente nos campos obrigatórios da aba **Privacidade (Privacy Practices)**:

### Single Purpose Description (Propósito Único)
> Audit and manage Instagram Web follower/following connections locally inside the user's browser, including filtering non-reciprocal accounts, maintaining a local protection whitelist, and executing user-initiated unfollow or follower removal queues safely.

### Permission Justification: `storage`
> Used exclusively to store the user's local UI preferences (language, theme, safety delay settings), legal consent timestamp, and lightweight queue status locally on the user's device. Zero data is synced or sent externally.

### Permission Justification: `alarms`
> Used to schedule safe, spaced-out intervals during user-initiated connection queues so backgrounded Instagram tabs are not frozen by browser timer throttling while respecting platform rate limits.

### Host Permission Justification: `https://www.instagram.com/*`
> Required to mount the extension's Shadow DOM management panel on Instagram Web and execute user-initiated same-origin relationship queries on the user's own active Instagram session. No other domains are accessed.

### Remote Code?
> **No, I am not using Remote code.** *(All JavaScript, CSS, SVG icons, and WOFF2 fonts are bundled locally inside the extension package.)*

### Data Usage Certification
> Marque **"I do not collect or use any user data"** (nenhuma caixa de coleta de dados marcada).

---

## 3. Notas para o Revisor da Mozilla Firefox AMO ("Notes to Reviewer")

Ao subir o `.xpi` no Firefox AMO e anexar `dist/insta-unfollow-source-code.zip`, cole este bloco em **Notes to Reviewer** para aprovação rápida:

```text
Insta Unfollow is 100% open-source (GPL-3.0): https://github.com/D-H-O-R-A/insta-unfollow

Build Environment & Reproduction Steps:
- OS: Linux / macOS / Windows
- Node.js: v22.x LTS (tested on v22.23.5)
- NPM: v10+

Exact commands to reproduce the Firefox MV3 build from `insta-unfollow-source-code.zip`:
1. npm ci
2. npm run build:firefox
(Output is generated in `.output/firefox-mv3/`, identical to the submitted package.)

Zero external network requests, zero analytics, and `data_collection_permissions` is set to `["none"]`.
```

---

## 4. Descrições Completas das Lojas nos 5 Idiomas

### Português (`pt_BR`)
```text
Insta Unfollow é um gerenciador gratuito e de código aberto para analisar suas conexões no Instagram Web com segurança e 100% localmente no seu navegador.

Principais recursos:
• Checagem gradual anti-rate-limit: lê seguidores e seguindo aos poucos com pausas automáticas preventivas, ou importa os arquivos JSON oficiais da Meta.
• Matriz completa: Não seguem de volta, Seguidores, Fãs, Mútuos, Protegidos e Saíram recentemente (comparação entre análises).
• Botão Proteger (Whitelist): blinde amigos, familiares, clientes e criadores favoritos para nunca deixar de segui-los por acidente.
• Unfollow e Remoção de Seguidores em massa: pare de seguir contas não recíprocas ou remova seguidores indesejados/fantasmas silenciosamente sem precisar bloqueá-los.
• Filtros completos da API: ocultar verificados, contas privadas/públicas, sem foto de perfil, com Story ativo nas últimas 24h, favoritos, busca inteligente e exportação CSV/JSON.
• Tutorial passo a passo integrado e aba Info explicando cada função.
• 100% Privado: nenhuma senha é pedida e nenhum dado sai do seu computador.

Criado e desenvolvido por Diego Oris (https://diegooris.ch) · Apoie em https://buymeacoffee.com/diegooris
```

### English (`en`)
```text
Insta Unfollow is a free, open-source follower and relationship manager for Instagram Web that runs 100% locally in your browser.

Key features:
• Gradual anti-rate-limit scanning: reads followers and following safely with automatic breathers between page batches, plus optional official Meta JSON import.
• Full relationship matrix: Don't follow back, Followers, Fans, Mutuals, Protected, and Recently lost followers.
• Protect shield (Whitelist): safeguard close friends, clients, and favorite creators from accidental bulk unfollows.
• Safe bulk Unfollow & silent Follower Removal: unfollow non-reciprocal accounts or remove ghost/bot followers without blocking them, using human-like variable delays and automatic batch breaks.
• Rich metadata filters: verified status, public/private, no profile photo, active 24h Story, favorites, Unicode search, Shift+Click range selection, and CSV/JSON export.
• Built-in interactive walkthrough and Info guide.
• 100% Private: zero external servers, zero analytics, zero password prompts.

Created and developed by Diego Oris (https://diegooris.ch) · Support: https://buymeacoffee.com/diegooris
```

### Español (`es`)
```text
Insta Unfollow es un gestor gratuito y de código abierto para auditar tus conexiones en Instagram Web de forma segura y 100% local en tu navegador.

• Revisión gradual anti-límite con pausas automáticas e importación opcional de JSON oficial.
• Matriz completa: No te siguen, Seguidores, Fans, Mutuos, Protegidos y Dejaron de seguirte recientemente.
• Botón Proteger (Lista Blanca): blinda amigos, clientes y creadores para no dejar de seguirlos por error.
• Cola gradual segura para Dejar de seguir o Eliminar seguidores silenciosamente sin bloquearlos.
• Filtros de verificados, privadas/públicas, sin foto de perfil, Story activo (24h), tutorial interactivo y exportación CSV/JSON.

Creado por Diego Oris (https://diegooris.ch) · Apoya en https://buymeacoffee.com/diegooris
```

### 简体中文 (`zh_CN`)
```text
Insta Unfollow 是一款免费开源的 Instagram 网页版关注与粉丝安全管理工具，100% 在本地浏览器运行，绝不上传任何数据或索要密码。

• 渐进式防限流扫描与官方 JSON 导入双模式。
• 完整分类：未回关、全部粉丝、单向粉丝、互相关注、白名单保护与近期取关对比。
• 白名单保护（Protect）：锁定重要好友与创作者，防止批量清理误操作。
• 拟人化安全队列：支持随机延迟与批次休息的批量取消关注及静默移除粉丝（无需拉黑）。
• 支持蓝标认证、公开/私密、无头像账号、24h 快拍动态筛选，内置交互式新手教程与 CSV/JSON 导出。

开发者：Diego Oris (https://diegooris.ch) · 支持项目：https://buymeacoffee.com/diegooris
```

### Русский (`ru`)
```text
Insta Unfollow — бесплатное расширение с открытым исходным кодом для безопасного анализа подписок и подписчиков в Instagram Web (100% локально в вашем браузере).

• Плавная проверка с защитой от лимитов (rate limit) и поддержка импорта официального JSON.
• Полная матрица: Не подписаны в ответ, Подписчики, Фанаты, Взаимные, Защищённые и Недавно отписавшиеся.
• Белый список («Защитить»): защита друзей, клиентов и любимых авторов от случайной отписки.
• Безопасная плавная очередь массовой отписки и тихого удаления подписчиков без блокировки.
• Умные фильтры (верификация, закрытые/открытые, без фото, активные Stories за 24ч), пошаговое обучение и экспорт в CSV/JSON.

Автор: Diego Oris (https://diegooris.ch) · Поддержать: https://buymeacoffee.com/diegooris
```
