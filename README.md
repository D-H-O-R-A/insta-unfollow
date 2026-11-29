<p align="center">
  <img src="./assets/brand/banner.svg" alt="Insta Unfollow — Follower & Relationship Ledger for Instagram Web" width="100%" />
</p>

<p align="center">
  <a href="https://diegooris.ch"><img src="https://img.shields.io/badge/created_by-Diego_Oris_(diegooris.ch)-0a0a0a?style=flat-square" alt="Created by Diego Oris" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-GPL--3.0-222222?style=flat-square" alt="GPL-3.0 License" /></a>
  <a href="https://buymeacoffee.com/diegooris"><img src="https://img.shields.io/badge/support-Buy_Me_a_Coffee-ed4956?style=flat-square" alt="Buy Me a Coffee" /></a>
</p>

<p align="center">
  <a href="#português">Português</a> · <a href="#english">English</a> · <a href="./PRIVACY.md">Privacidade / Privacy</a> · <a href="https://buymeacoffee.com/diegooris">Buy Me a Coffee</a>
</p>

---

<p align="center">
  <img src="./assets/brand/studio-preview.png" alt="Insta Unfollow Studio Preview" width="100%" />
</p>

---

## Português

**Insta Unfollow** é uma extensão de navegador gratuita e de código aberto para auditar conexões no Instagram Web, identificar contas que não seguem você de volta, proteger perfis importantes e executar **unfollow** ou **remoção de seguidores em massa** com cadência segura.

Todo o processamento acontece **100% localmente no seu próprio navegador**, aproveitando a sessão em que você já está conectado em `www.instagram.com`. Nenhuma senha é solicitada, nenhum servidor externo é consultado e nenhum dado sai da sua máquina.

### O que a extensão faz

- **Detecção dinâmica de sessão por usuário:** identifica automaticamente a conta autenticada na aba ativa do Instagram e isola snapshots, listas de proteção e histórico por ID de conta (ideal para quem alterna entre perfil pessoal e profissional).
- **Matriz completa em uma única leitura:** separa imediatamente *Não seguem de volta*, *Seguidores*, *Fãs (seguem você, mas você não segue)*, *Mútuos* e *Protegidos*.
- **Remoção em massa de não-seguidores e de seguidores:** suporta tanto deixar de seguir contas (`friendships/destroy`) quanto remover seguidores indesejados/fantasmas silenciosamente sem precisar bloqueá-los (`friendships/remove_follower`).
- **Comparação temporal entre snapshots:** grava cada análise no `IndexedDB` local e aponta exatamente quem deixou de seguir você desde a verificação anterior.
- **Modo híbrido (API v1 + Importação JSON oficial):** contas comuns analisam tudo em segundos direto pela sessão web; contas muito grandes (20k–100k+) também podem importar `followers_1.json`, `following.json` e `pending_follow_requests.json` do pacote oficial da Meta sem gastar requisições de leitura.
- **Filtros inteligentes de metadados:** ocultar contas verificadas por padrão (evita deixar de seguir criadores e artistas por engano), proteger favoritos, isolar contas sem foto de perfil ou privadas e selecionar intervalos com `Shift + Clique`.
- **Motor de fila humanizado (*Safe Queue Engine*):** atraso variável não-linear entre ações, pausas preventivas automáticas entre lotes, modo simulação (*Dry Run*), histórico local com botão *Seguir de volta* (desfazer) e *circuit breaker* imediato ao menor sinal de `HTTP 429` ou limite temporário.
- **Modo minimizado em pílula + suporte em segundo plano:** minimize o painel para continuar navegando no Instagram ou em outras abas enquanto o Service Worker mantém o agendamento ativo.

### Navegadores compatíveis

A partir de uma única base em TypeScript + Preact + WXT, o projeto gera pacotes nativos para todos os navegadores atuais com suporte a extensões:

| Família | Navegadores | Pacote gerado em `dist/` |
| :--- | :--- | :--- |
| **Chromium** | Google Chrome, Brave, Vivaldi, Arc, Dia, Thorium, Chromium | `insta-unfollow-chrome-brave-vivaldi-arc-mv3.zip` |
| **Edge** | Microsoft Edge | `insta-unfollow-edge-mv3.zip` |
| **Opera** | Opera & Opera GX | `insta-unfollow-opera-mv3.zip` |
| **Gecko (Desktop & Mobile)** | Firefox Desktop, **Firefox para Android**, Zen Browser, Floorp, Waterfox, LibreWolf | `insta-unfollow-firefox-desktop-android-mv3.zip` |
| **WebKit (macOS & iOS)** | Safari (macOS, iPhone e iPad) | `insta-unfollow-safari-webextension-mv3.zip` |

### Instalação manual / desenvolvimento local

```bash
git clone https://github.com/D-H-O-R-A/insta-unfollow.git
cd insta-unfollow
npm install
npm run zip:all
```

- **Chrome / Brave / Edge / Opera / Vivaldi / Arc:** abra `chrome://extensions`, ative o *Modo do desenvolvedor*, clique em *Carregar sem compactação* e selecione `.output/chrome-mv3`.
- **Firefox / Zen / Floorp:** abra `about:debugging#/runtime/this-firefox`, clique em *Carregar extensão temporária* e selecione `.output/firefox-mv3/manifest.json`.
- **Safari (macOS / iOS):** execute `xcrun safari-web-extension-converter .output/safari-mv3` em um Mac com Xcode para empacotar a extensão nativa do Safari.

### Apoie o projeto

Esta extensão é **100% gratuita**, sem planos pagos, sem anúncios e sem coleta de dados. Se ela poupou horas do seu tempo limpando conexões, considere apoiar o desenvolvimento independente com um café:

- **Buy Me a Coffee:** [https://buymeacoffee.com/diegooris](https://buymeacoffee.com/diegooris)

---

## English

**Insta Unfollow** is a free, open-source browser extension for auditing relationships on Instagram Web, spotting accounts that don't follow back, protecting key contacts, and running bulk **unfollow** or **remove follower** queues at a safe, human-paced cadence.

Everything runs **100% locally inside your browser** using your active `www.instagram.com` session. No passwords are ever requested, no external servers exist, and zero telemetry is transmitted.

### Key capabilities

- **Dynamic per-user session detection:** automatically detects whichever account is signed into Instagram Web and partitions local IndexedDB snapshots, whitelists, and audit logs per account ID.
- **Full relationship ledger:** splits *Don't follow back*, *Followers*, *Fans*, *Mutuals*, *Protected*, and *Recently unfollowed* in a single scan, with an interactive proportional bar.
- **Bulk unfollow & silent follower removal:** unfollow non-reciprocal accounts (`friendships/destroy`) or remove unwanted/ghost followers without blocking them (`friendships/remove_follower`).
- **Hybrid engine (Live API v1 + Official JSON Import):** scan directly via web session or import Meta's official data export (`followers_1.json`, `following.json`, `pending_follow_requests.json`) for high-volume accounts.
- **Humanized Safe Queue Engine:** non-uniform jitter delays, automatic batch coffee breaks, Dry Run simulation mode, 1-click *Follow back* undo in the audit log, and instant HTTP 429 / checkpoint circuit breaking.
- **Universal browser support:** Chrome, Brave, Edge, Opera, Vivaldi, Arc, Firefox Desktop, **Firefox for Android**, Zen Browser, Waterfox, and Safari (macOS & iOS).

### Build & test from source

```bash
npm install
npm test
npm run typecheck
npm run zip:all
```

### Support

Insta Unfollow has zero paywalls, zero ads, and zero tracking. If you find it useful, you can buy the author a coffee:

- **Buy Me a Coffee:** [https://buymeacoffee.com/diegooris](https://buymeacoffee.com/diegooris)

---

## Direitos Autorais & Licença / Copyright & License

Copyright © 2026 **Diego Oris** — [https://diegooris.ch](https://diegooris.ch)  
Criado e desenvolvido integralmente por **Diego Oris** ([diegooris.ch](https://diegooris.ch)).

Distribuído sob a licença **GNU General Public License v3.0 (GPL-3.0)**. Qualquer redistribuição ou trabalho derivado deve permanecer de código aberto sob a mesma licença e preservar integralmente os avisos de direitos autorais e autoria de **Diego Oris (`diegooris.ch`)**. Veja [LICENSE](./LICENSE) para os termos completos.

*Nota legal: Insta Unfollow é um projeto independente e não é afiliado, endossado ou mantido pela Meta Platforms, Inc. ou pelo Instagram.*
