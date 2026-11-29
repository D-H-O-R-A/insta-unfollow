# Contribuindo com o Insta Unfollow / Contributing

Obrigado pelo interesse em contribuir com o **Insta Unfollow**, criado por **Diego Oris** ([diegooris.ch](https://diegooris.ch)).

## Requisitos de Ambiente

- **Node.js** `>= 22`
- **Python 3** com `Pillow` (apenas caso altere a geometria vetorial dos ícones em `scripts/generate-assets.py`)

## Fluxo de Desenvolvimento

```bash
# Instalar dependências e gerar tipos do WXT
npm install

# Rodar em modo desenvolvimento no Chromium / Firefox
npm run dev
npm run dev:firefox

# Validar tipagem estrita e suíte de testes
npm run typecheck
npm test

# Empacotar todos os navegadores em dist/
npm run zip:all
```

## Diretrizes de Engenharia e Design

1. **Privacidade Absoluta:** Nenhum PR que adicione telemetria, chamadas para servidores externos, CDNs de terceiros (incluindo Google Fonts) ou permissões desnecessárias no `manifest.json` será aceito.
2. **Zero Dados Fixos de Sessão:** Toda informação de conta deve ser obtida dinamicamente da sessão ativa do navegador do próprio usuário.
3. **Disciplina Visual:** Mantenha a estética plana acromática (`true-black-flat` / `achromatic-ledger`): elevação apenas por degrau de luminância, sem degradês decorativos, sem sombras em cartões, sem tipografia monoespaçada em rótulos de UI e numerais com `font-variant-numeric: tabular-nums`.
4. **Licença:** Ao enviar uma contribuição, você concorda em licenciá-la sob **GNU GPL-3.0**, preservando os créditos originais de criação e desenvolvimento de **Diego Oris (`https://diegooris.ch`)**.
