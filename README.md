<p align="center">
  <img src="./assets/brand/banner.svg" alt="Insta Unfollow — Follower & Relationship Ledger for Instagram Web" width="100%" />
</p>

<p align="center">
  <a href="https://diegooris.ch"><img src="https://img.shields.io/badge/created_by-Diego_Oris_(diegooris.ch)-0a0a0a?style=flat-square" alt="Created by Diego Oris" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-GPL--3.0-222222?style=flat-square" alt="GPL-3.0 License" /></a>
  <img src="https://img.shields.io/badge/i18n-EN_%7C_PT_%7C_ES_%7C_%E4%B8%AD%E6%96%87_%7C_RU-222222?style=flat-square" alt="5 Languages" />
  <a href="https://buymeacoffee.com/diegooris"><img src="https://img.shields.io/badge/support-Buy_Me_a_Coffee-ed4956?style=flat-square" alt="Buy Me a Coffee" /></a>
</p>

<p align="center">
  <a href="#downloads-diretos--direct-browser-installers">Downloads</a> ·
  <a href="#português">Português</a> ·
  <a href="#english">English</a> ·
  <a href="#español">Español</a> ·
  <a href="#简体中文">简体中文</a> ·
  <a href="#русский">Русский</a> ·
  <a href="https://buymeacoffee.com/diegooris">Buy Me a Coffee</a>
</p>

---

<p align="center">
  <img src="./assets/brand/studio-preview.png" alt="Insta Unfollow Studio Preview" width="100%" />
</p>

---

## Downloads Diretos / Direct Browser Installers

Os pacotes prontos de instalação para todos os navegadores estão versionados diretamente na pasta [`./downloads/`](./downloads/) deste repositório e também anexados em [**GitHub Releases**](https://github.com/D-H-O-R-A/insta-unfollow/releases):

| Navegador / Browser | Arquivo pronto no repositório | Como instalar |
| :--- | :--- | :--- |
| **Google Chrome, Brave, Vivaldi, Arc, Dia, Chromium** | [`downloads/insta-unfollow-chrome-brave-vivaldi-arc-mv3.zip`](./downloads/insta-unfollow-chrome-brave-vivaldi-arc-mv3.zip) | Extraia o `.zip` → abra `chrome://extensions` → ative *Modo do desenvolvedor* → *Carregar sem compactação* |
| **Mozilla Firefox Desktop, Firefox Android, Zen, Floorp, Waterfox** | [`downloads/insta-unfollow-firefox-desktop-android.xpi`](./downloads/insta-unfollow-firefox-desktop-android.xpi) · [`.zip`](./downloads/insta-unfollow-firefox-desktop-android-mv3.zip) | Firefox Dev/Nightly/Zen ou `about:debugging#/runtime/this-firefox` → *Carregar extensão temporária* |
| **Microsoft Edge** | [`downloads/insta-unfollow-edge-mv3.zip`](./downloads/insta-unfollow-edge-mv3.zip) | Extraia o `.zip` → abra `edge://extensions` → ative *Modo de desenvolvedor* → *Carregar sem pacote* |
| **Opera & Opera GX** | [`downloads/insta-unfollow-opera-mv3.zip`](./downloads/insta-unfollow-opera-mv3.zip) | Extraia o `.zip` → abra `opera://extensions` → ative *Modo de desenvolvedor* → *Carregar sem compactação* |
| **Apple Safari (macOS, iPhone & iPad)** | [`downloads/insta-unfollow-safari-webextension-mv3.zip`](./downloads/insta-unfollow-safari-webextension-mv3.zip) | Extraia e rode `xcrun safari-web-extension-converter` no macOS com Xcode |

---

## Português

**Insta Unfollow** é uma extensão gratuita e de código aberto para analisar conexões no Instagram Web, filtrar perfis com todos os metadados da API e executar **unfollow** ou **remoção de seguidores em massa** de forma gradual e segura.

### Fluxo sequencial de segurança (4 etapas)
1. **Boas-vindas & Aceite Legal:** ao iniciar pela primeira vez, apresenta os [Termos de Uso](./TERMS.md) e a [Política de Privacidade](./PRIVACY.md) antes de qualquer operação.
2. **Detecção de Domínio:** verifica automaticamente se você está em `www.instagram.com` (com atalho direto caso esteja em outra aba).
3. **Detecção de Login:** confirma dinamicamente a sessão autenticada do usuário atual no navegador (sem pedir senha e sem salvar tokens fixos).
4. **Tutorial Interativo Passo a Passo + Checagem Gradual:** na primeira entrada após o login, exibe um guia interativo passo a passo com exemplos clicáveis de **Proteger** e **Unfollow** (e botão *Pular tutorial*), além da aba permanente **Info / Guia** explicando cada botão. Em seguida, libera a paginação gradual com pausas automáticas anti-rate-limit e importação opcional do JSON oficial da Meta.

### Filtros, buscas e recursos disponíveis
- **5 idiomas nativos integrados:** Português, Inglês, Espanhol, Mandarim (`简体中文`) e Russo (`Русский`).
- **Busca inteligente com normalização Unicode:** localiza `@username`, `ID` e nomes estilizados (ex.: `Mᴀᴛʜᴇᴜs` buscando `matheus`).
- **Filtros completos da API v1:** verificados (ocultar / todos / apenas verificados), privacidade (públicas / privadas), foto de perfil (sem foto / com foto), Story ativo nas últimas 24h (`latest_reel_media`), favoritos, perfis sem nome preenchido e 5 modos de ordenação (mais recentes, mais antigos, `@usuário A→Z / Z→A` e `Nome A→Z`).
- **Botão Buy Me a Coffee sempre visível:** apoio voluntário em [buymeacoffee.com/diegooris](https://buymeacoffee.com/diegooris), mantendo 100% das funções gratuitas.

---

## English

**Insta Unfollow** is a free, open-source browser extension for auditing Instagram Web relationships locally, filtering accounts across every API metadata field, and running gradual bulk **unfollow** or **remove follower** queues safely.

- **4-stage startup flow:** (1) Welcome + [Terms](./TERMS.md) & [Privacy](./PRIVACY.md) consent → (2) Detect `www.instagram.com` → (3) Detect signed-in user session dynamically → (4) Unlock gradual anti-rate-limit scanning, Unicode search, full metadata filters (verified, public/private, anonymous avatar, 24h active Story, favorites, empty name, 5 sort modes), whitelist protection, temporal snapshot diffs, and safe queue execution.
- **5 built-in languages:** English, Portuguese, Spanish, Simplified Chinese, and Russian.
- **Support independent open source:** [https://buymeacoffee.com/diegooris](https://buymeacoffee.com/diegooris)

---

## Español

**Insta Unfollow** es una extensión gratuita y de código abierto que funciona **100% localmente en tu navegador**. Al iniciarse muestra la bienvenida con aceptación de [Términos](./TERMS.md) y [Privacidad](./PRIVACY.md), comprueba si estás en `www.instagram.com`, detecta tu sesión iniciada y habilita el escaneo gradual anti-límite con filtros completos de la API (verificados, privadas/públicas, sin foto, Story activo en 24h, favoritos, ordenación y lista blanca) para dejar de seguir o eliminar seguidores en masa con seguridad. Apoya el proyecto en [buymeacoffee.com/diegooris](https://buymeacoffee.com/diegooris).

---

## 简体中文

**Insta Unfollow** 是一款免费开源的 Instagram 网页版关注与粉丝管理扩展，**100% 在本地浏览器运行**。首次启动时依次完成：（1）欢迎页与使用条款/隐私政策确认 →（2）检测是否位于 `www.instagram.com` →（3）动态检测当前已登录账号会话 →（4）解锁渐进防限流分页扫描、多维 API 筛选（蓝标认证、公开/私密、无头像账号、24h 快拍动态、特别关注、多种排序）、白名单保护以及安全的批量取关与移除粉丝队列。支持中、英、葡、西、俄五种语言。欢迎通过 [buymeacoffee.com/diegooris](https://buymeacoffee.com/diegooris) 支持作者。

---

## Русский

**Insta Unfollow** — бесплатное браузерное расширение с открытым исходным кодом, работающее **на 100% локально**. При запуске последовательно выполняет 4 шага: приветствие и принятие условий/конфиденциальности → проверка нахождения на `www.instagram.com` → определение активной авторизованной сессии → разблокировка плавной проверки с защитой от лимитов (rate limit), полного набора фильтров API (верификация, приватность, наличие аватара, активные Stories за 24ч, избранное, сортировка), белого списка и безопасной очереди массовой отписки или удаления подписчиков. Поддержать автора: [buymeacoffee.com/diegooris](https://buymeacoffee.com/diegooris).

---

## Build & Desenvolvimento / Build from Source

```bash
npm install
npm run typecheck
npm test
npm run zip:all
```

---

## Direitos Autorais & Licença / Copyright & License

Copyright © 2026 **Diego Oris** — [https://diegooris.ch](https://diegooris.ch)  
Criado e desenvolvido por **Diego Oris** ([diegooris.ch](https://diegooris.ch)). Licenciado sob **GNU GPL-3.0** ([LICENSE](./LICENSE)).
