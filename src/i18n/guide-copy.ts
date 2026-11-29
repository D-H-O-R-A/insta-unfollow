/**
 * Insta Unfollow — Multilingual Step-by-Step Interactive Walkthrough & Info Guide
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 *
 * Complete translations in Portuguese (pt_BR), English (en), Spanish (es),
 * Simplified Chinese (zh_CN), and Russian (ru).
 */

import type { Locale } from '../core/types';

export interface GuideTranslation {
  tabLabel: string;
  openTourBtn: string;
  skipBtn: string;
  prevBtn: string;
  nextBtn: string;
  finishBtn: string;
  stepCounter: (curr: number, total: number) => string;
  interactiveHint: string;
  steps: {
    scan: {
      title: string;
      desc: string;
      bullets: string[];
    };
    filters: {
      title: string;
      desc: string;
      bullets: string[];
    };
    protect: {
      title: string;
      desc: string;
      exampleUser: string;
      exampleBio: string;
      protectedFeedback: string;
      unprotectedFeedback: string;
      bullets: string[];
    };
    unfollow: {
      title: string;
      desc: string;
      exampleUser: string;
      exampleBio: string;
      simButtonLabel: string;
      simConfirmedText: string;
      bullets: string[];
    };
    safety: {
      title: string;
      desc: string;
      bullets: string[];
    };
  };
  infoPage: {
    heading: string;
    subheading: string;
    replayTourBtn: string;
    cards: Array<{
      title: string;
      body: string;
      example?: string;
    }>;
  };
}

export const GUIDE_COPY: Record<Locale, GuideTranslation> = {
  pt_BR: {
    tabLabel: 'Info / Guia',
    openTourBtn: 'Passo a passo',
    skipBtn: 'Pular tutorial',
    prevBtn: 'Voltar',
    nextBtn: 'Próximo passo',
    finishBtn: 'Concluir e usar extensão',
    stepCounter: (curr, total) => `Passo ${curr} de ${total}`,
    interactiveHint: 'Exemplo interativo (não altera sua conta real):',
    steps: {
      scan: {
        title: '1. Como iniciar a checagem gradual e segura',
        desc: 'Sua sessão já foi confirmada. Antes de qualquer ação, a extensão lê quem segue você e quem você segue para cruzar os IDs localmente.',
        bullets: [
          'Botão "Iniciar checagem segura": lê suas páginas aos poucos com pausas automáticas para evitar bloqueios de leitura (rate limit).',
          'Botão "Importar JSON": opcional para contas enormes (20 mil+ conexões), lendo os arquivos oficiais baixados da Central de Contas da Meta sem fazer requisições.',
          'Barra de proporção: resume o total de Seguindo, Seguidores, Mútuos, Não te seguem e Protegidos; clique em qualquer faixa para filtrar na hora.',
        ],
      },
      filters: {
        title: '2. Abas, busca inteligente e filtros da API',
        desc: 'Depois da leitura, use as abas e filtros para encontrar exatamente o perfil de conta que procura.',
        bullets: [
          'Não seguem de volta: pessoas que você segue e não seguem você. Por padrão, "Ocultar verificados" já vem ativo para você não remover artistas ou marcas por acidente.',
          'Seguidores e Fãs: permite encontrar contas sem foto de perfil, privadas ou inativas para remover seguidores silenciosamente.',
          'Dica rápida: segure a tecla Shift ao clicar em duas caixas de seleção para marcar um intervalo inteiro de contas de uma só vez.',
        ],
      },
      protect: {
        title: '3. Como funciona o botão "Proteger" (Lista Branca)',
        desc: 'Tem um amigo próximo, parente, cliente ou criador que não segue você de volta, mas você quer continuar seguindo sempre? Use o botão Proteger.',
        exampleUser: 'amigo.proximo',
        exampleBio: 'Familiar / cliente que você nunca quer deixar de seguir por engano',
        protectedFeedback:
          'Conta blindada! Ela sai da lista "Não seguem de volta", vai para a aba "Protegidos" e nunca será afetada por ações em massa.',
        unprotectedFeedback:
          'Clique no botão "Proteger" ao lado para testar como a blindagem funciona.',
        bullets: [
          'Ao proteger alguém, essa conta desaparece imediatamente da aba de limpeza "Não seguem de volta".',
          'Mesmo que apareça selecionada em outra aba, o motor de fila pula contas protegidas automaticamente.',
          'Fica salva no seu navegador para todas as checagens futuras até você decidir remover a proteção na aba "Protegidos".',
        ],
      },
      unfollow: {
        title: '4. Como dar Unfollow ou Remover Seguidores com segurança',
        desc: 'Nunca disparamos ações instantâneas em rajada. Toda remoção entra em uma fila sequencial humanizada.',
        exampleUser: 'loja.inativa_2021',
        exampleBio: 'Exemplo de conta que não segue você de volta',
        simButtonLabel: 'Testar unfollow neste exemplo',
        simConfirmedText:
          'Na prática: a extensão pede sua confirmação, aguarda intervalos variáveis (ex.: 8,5s a 16,5s) entre cada conta e faz pausas automáticas a cada 25 ações.',
        bullets: [
          'Deixar de seguir (Unfollow): disponível na aba "Não seguem de volta" — você para de seguir as contas marcadas.',
          'Remover seguidores: disponível na aba "Seguidores" — retira a pessoa dos seus seguidores silenciosamente, sem precisar bloqueá-la.',
          'Se mudar de ideia depois, basta abrir a aba "Histórico" e clicar em "Seguir de volta".',
        ],
      },
      safety: {
        title: '5. Minimizar, Modo Simulação e Guia Info',
        desc: 'Você mantém controle total enquanto a fila trabalha em segundo plano.',
        bullets: [
          'Botão "Minimizar": recolhe o painel para uma pequena pílula no canto da tela para você continuar navegando no feed ou Reels enquanto a fila roda.',
          'Proteção automática (Circuit Breaker): se o Instagram sinalizar limite temporário (erro 429), a fila pausa no mesmo instante para proteger sua conta.',
          'Sempre que tiver dúvida sobre qualquer botão, abra a aba "Info / Guia" no menu superior.',
        ],
      },
    },
    infoPage: {
      heading: 'Guia completo de botões e funções',
      subheading:
        'Referência rápida de como cada recurso do Insta Unfollow opera localmente na sua conta.',
      replayTourBtn: 'Abrir tutorial passo a passo novamente',
      cards: [
        {
          title: 'Iniciar checagem segura / Nova checagem gradual',
          body: 'Percorre suas listas de seguidores e seguindo pela rota interna da sua própria sessão no navegador, adicionando intervalos variáveis entre páginas e pausas preventivas automáticas para evitar bloqueio de leitura (rate limit).',
          example: 'Exemplo: se outra checagem já existir, o sistema compara os dois momentos e mostra quem parou de seguir você na aba "Saíram recentemente".',
        },
        {
          title: 'Botão Proteger (Whitelist / Lista Branca)',
          body: 'Blinda uma conta importante para que você jamais deixe de segui-la por acidente durante uma limpeza em massa. Contas protegidas saem automaticamente da aba "Não seguem de volta" e são ignoradas pelo motor da fila.',
          example: 'Exemplo: proteja amigos que quase não entram no Instagram, familiares, clientes ou páginas favoritas. Para tirar da blindagem, vá na aba "Protegidos" e clique em "Protegido".',
        },
        {
          title: 'Deixar de seguir (Unfollow em lote)',
          body: 'Marca as contas que você deseja parar de seguir, solicita confirmação explícita e executa uma por vez com atraso humano (8,5s a 16,5s no modo Conservador) mais pausa longa a cada 25 contas.',
          example: 'Exemplo: marque uma caixa, segure Shift e clique mais abaixo para selecionar 30 contas de uma vez; depois clique em "Deixar de seguir (30)".',
        },
        {
          title: 'Remover seguidores (Sem bloquear)',
          body: 'Disponível nas abas "Seguidores" e "Fãs". Remove contas indesejadas, bots ou perfis sem foto da sua lista de seguidores silenciosamente, sem bloquear o perfil e sem enviar notificação.',
          example: 'Exemplo: filtre por "Sem foto de perfil" na aba Seguidores para encontrar perfis fantasmas e removê-los com segurança.',
        },
        {
          title: 'Filtros da API, Busca e Exportação',
          body: 'Filtra instantaneamente usando os dados reais retornados pelo Instagram: Ocultar verificados, Públicas/Privadas, Sem foto de perfil, Com Story ativo nas últimas 24h, Favoritos e ordenação A→Z ou mais antigos.',
          example: 'Exemplo: você pode copiar os @usuários filtrados ou baixar a planilha em CSV/JSON antes de fazer qualquer alteração.',
        },
        {
          title: 'Histórico, Desfazer e Modo Simulação (Dry run)',
          body: 'Toda ação fica registrada na aba "Histórico" com data e hora, incluindo o botão "Seguir de volta" caso queira desfazer um unfollow. Na aba "Segurança", você também pode ligar o Modo Simulação para testar a fila sem alterar nada no Instagram.',
        },
      ],
    },
  },

  en: {
    tabLabel: 'Info / Guide',
    openTourBtn: 'Walkthrough',
    skipBtn: 'Skip tutorial',
    prevBtn: 'Back',
    nextBtn: 'Next step',
    finishBtn: 'Finish and start using',
    stepCounter: (curr, total) => `Step ${curr} of ${total}`,
    interactiveHint: 'Interactive example (does not modify your real account):',
    steps: {
      scan: {
        title: '1. How gradual safe scanning works',
        desc: 'Your Instagram session is verified. First, the extension reads your followers and following lists locally to compare account IDs.',
        bullets: [
          '"Start safe scan": paginates gradually with automatic breathers between page batches to avoid read rate limits.',
          '"Import JSON": optional zero-request mode for very large accounts using Meta’s official data export files.',
          'Proportion bar: breaks down Following, Followers, Mutuals, Non-followers, and Protected — click any segment to filter.',
        ],
      },
      filters: {
        title: '2. Tabs, smart search, and API filters',
        desc: 'Once loaded, narrow down accounts using real metadata returned by Instagram.',
        bullets: [
          'Don’t follow back: accounts you follow that don’t follow you. "Hide verified" is enabled by default so you don’t unfollow creators or bands.',
          'Followers & Fans: filter by "No profile photo", "Private only", or "No recent Story" to spot ghost/bot followers.',
          'Shortcut: hold Shift while clicking two checkboxes to select an entire range at once.',
        ],
      },
      protect: {
        title: '3. How the "Protect" button works (Whitelist)',
        desc: 'Have a close friend, family member, client, or creator who doesn’t follow back, and you never want to unfollow them by mistake? Click Protect.',
        exampleUser: 'close.friend',
        exampleBio: 'Friend or client you never want to unfollow during bulk cleanup',
        protectedFeedback:
          'Account shielded! It is hidden from "Don’t follow back", stored in the "Protected" tab, and skipped by all bulk queues.',
        unprotectedFeedback:
          'Click the "Protect" button on the right to see how whitelist shielding works.',
        bullets: [
          'Protected accounts immediately leave the "Don’t follow back" cleanup list.',
          'Even if selected elsewhere, the queue engine automatically skips protected accounts.',
          'Saved permanently in your local browser across future scans until you unprotect them.',
        ],
      },
      unfollow: {
        title: '4. How bulk Unfollow and Remove Follower work safely',
        desc: 'Actions never fire in instant robotic bursts. Every selected account enters a gradual, human-paced queue.',
        exampleUser: 'inactive.shop_2021',
        exampleBio: 'Example account that does not follow you back',
        simButtonLabel: 'Test unfollow on this example',
        simConfirmedText:
          'In real use: the extension asks for confirmation, waits variable delays (e.g., 8.5s–16.5s) per account, and takes automatic breaks every 25 actions.',
        bullets: [
          'Unfollow selected: stops following selected accounts in "Don’t follow back".',
          'Remove followers: available in "Followers" — silently removes someone following you without blocking them.',
          'Changed your mind? Open "Audit log" anytime and click "Follow back" to undo.',
        ],
      },
      safety: {
        title: '5. Minimize pill, Dry Run, and Info Guide',
        desc: 'Stay in full control while queues run in the background.',
        bullets: [
          '"Minimize" collapses the workspace into a small corner pill so you can browse Instagram normally while the queue runs.',
          'Circuit Breaker: if Instagram signals HTTP 429 or a temporary limit, the queue pauses immediately to protect your account.',
          'Open the "Info / Guide" tab anytime to review every button or replay this walkthrough.',
        ],
      },
    },
    infoPage: {
      heading: 'Complete button & feature guide',
      subheading: 'Quick reference on how every tool in Insta Unfollow works locally.',
      replayTourBtn: 'Replay step-by-step tutorial',
      cards: [
        {
          title: 'Start safe scan / New gradual scan',
          body: 'Reads your followers and following lists using your active browser session, adding random human delays and automatic breathers between page batches to prevent rate limits.',
          example: 'Example: on subsequent scans, it automatically compares snapshots and highlights who unfollowed you under "Recently lost".',
        },
        {
          title: 'Protect button (Whitelist shield)',
          body: 'Shields important accounts so you never unfollow them during bulk cleanup. Protected accounts are hidden from "Don’t follow back" and skipped by the queue engine.',
          example: 'Example: protect friends, clients, or favorite creators. Manage or remove shields anytime in the "Protected" tab.',
        },
        {
          title: 'Unfollow selected (Gradual queue)',
          body: 'Queues selected accounts for sequential unfollowing with explicit confirmation, human jitter (8.5s–16.5s in Conservative mode), and batch coffee breaks.',
          example: 'Example: use Shift + Click to select 25 accounts and run a safe batch while minimized.',
        },
        {
          title: 'Remove followers (Silent removal without blocking)',
          body: 'Available in the "Followers" and "Fans" tabs. Silently removes unwanted or ghost accounts from your followers list without blocking them.',
          example: 'Example: filter Followers by "No profile photo" to clean up bot followers.',
        },
        {
          title: 'API metadata filters, search & export',
          body: 'Filter by Verified status, Public/Private, Profile photo presence, Active Story (24h), Favorites, Empty display name, and 5 sorting modes, or export to CSV/JSON.',
        },
        {
          title: 'Audit log, Undo & Simulation mode (Dry run)',
          body: 'Every action is recorded in "Audit log" with a 1-click "Follow back" undo button. Enable Dry run in "Safety" to test queues without modifying your account.',
        },
      ],
    },
  },

  es: {
    tabLabel: 'Info / Guía',
    openTourBtn: 'Tutorial',
    skipBtn: 'Saltar tutorial',
    prevBtn: 'Atrás',
    nextBtn: 'Siguiente paso',
    finishBtn: 'Finalizar y usar extensión',
    stepCounter: (curr, total) => `Paso ${curr} de ${total}`,
    interactiveHint: 'Ejemplo interactivo (no modifica tu cuenta real):',
    steps: {
      scan: {
        title: '1. Cómo funciona la revisión gradual y segura',
        desc: 'Tu sesión ya está verificada. Primero, la extensión lee tus seguidores y seguidos localmente para comparar los IDs.',
        bullets: [
          'Botón "Iniciar revisión segura": lee las páginas poco a poco con pausas automáticas para evitar límites de lectura (rate limit).',
          'Botón "Importar JSON": modo opcional sin peticiones para cuentas grandes usando los archivos oficiales de Meta.',
          'Barra de proporción: resume Siguiendo, Seguidores, Mutuos, No te siguen y Protegidos.',
        ],
      },
      filters: {
        title: '2. Pestañas, búsqueda inteligente y filtros de la API',
        desc: 'Filtra las cuentas con todos los metadatos reales que entrega Instagram.',
        bullets: [
          'No te siguen: cuentas que sigues y no te siguen. "Ocultar verificados" viene activo por defecto para no borrar artistas o marcas por error.',
          'Seguidores y Fans: filtra por "Sin foto de perfil", "Solo privadas" o "Sin Story reciente".',
          'Atajo: mantén pulsado Shift al marcar dos casillas para seleccionar todo un rango de cuentas.',
        ],
      },
      protect: {
        title: '3. Cómo funciona el botón "Proteger" (Lista Blanca)',
        desc: '¿Tienes un amigo, familiar, cliente o creador que no te sigue pero quieres conservar siempre? Pulsa Proteger.',
        exampleUser: 'mejor.amigo',
        exampleBio: 'Amigo o cliente que nunca quieres dejar de seguir por accidente',
        protectedFeedback:
          '¡Cuenta blindada! Sale de la lista "No te siguen", pasa a la pestaña "Protegidos" y nunca será afectada en limpiezas masivas.',
        unprotectedFeedback:
          'Pulsa el botón "Proteger" a la derecha para probar cómo funciona el blindaje.',
        bullets: [
          'Al proteger una cuenta, desaparece inmediatamente de la pestaña de limpieza "No te siguen".',
          'Aunque se seleccione en otra vista, el motor de cola omite siempre a los protegidos.',
          'Queda guardada localmente en tu navegador para todas las revisiones futuras.',
        ],
      },
      unfollow: {
        title: '4. Cómo hacer Unfollow o Eliminar Seguidores con seguridad',
        desc: 'Nunca enviamos ráfagas instantáneas. Cada cuenta entra en una cola secuencial con ritmo humano.',
        exampleUser: 'tienda.inactiva_2021',
        exampleBio: 'Ejemplo de cuenta que no te sigue de vuelta',
        simButtonLabel: 'Probar unfollow en este ejemplo',
        simConfirmedText:
          'En uso real: pide tu confirmación, espera intervalos variables (8,5s–16,5s) entre cada cuenta y descansa automáticamente cada 25 acciones.',
        bullets: [
          'Dejar de seguir (Unfollow): disponible en "No te siguen" para dejar de seguir cuentas marcadas.',
          'Eliminar seguidores: disponible en "Seguidores" para quitar seguidores silenciosamente sin bloquearlos.',
          'Si cambias de opinión, abre "Historial" y pulsa "Seguir de vuelta".',
        ],
      },
      safety: {
        title: '5. Minimizar, Modo Simulación y Guía Info',
        desc: 'Mantén el control total mientras la cola avanza en segundo plano.',
        bullets: [
          'Botón "Minimizar": reduce el panel a una pastilla flotante para seguir viendo Instagram mientras trabaja la cola.',
          'Protección automática: ante cualquier aviso HTTP 429 de Instagram, la cola se pausa al instante.',
          'Consulta la pestaña "Info / Guía" cuando quieras recordar qué hace cada botón.',
        ],
      },
    },
    infoPage: {
      heading: 'Guía completa de botones y funciones',
      subheading: 'Referencia rápida sobre cómo funciona cada herramienta localmente.',
      replayTourBtn: 'Ver tutorial paso a paso de nuevo',
      cards: [
        {
          title: 'Iniciar revisión segura / Nueva revisión gradual',
          body: 'Lee tus listas usando tu sesión activa con intervalos variables y pausas preventivas entre páginas para evitar límites temporales.',
          example: 'Ejemplo: al repetir una revisión, detecta quién dejó de seguirte en "Dejaron de seguir".',
        },
        {
          title: 'Botón Proteger (Lista Blanca / Whitelist)',
          body: 'Blinda cuentas importantes para no dejar de seguirlas nunca por error. Se ocultan de "No te siguen" y la cola las ignora automáticamente.',
          example: 'Ejemplo: protege amigos, familiares o clientes; gestiónalos en la pestaña "Protegidos".',
        },
        {
          title: 'Dejar de seguir (Cola gradual)',
          body: 'Ejecuta unfollows uno por uno tras tu confirmación, con retraso aleatorio humano y pausas de descanso cada lote.',
        },
        {
          title: 'Eliminar seguidores (Sin bloquear)',
          body: 'En las pestañas "Seguidores" y "Fans", retira cuentas fantasma o bots de tus seguidores sin bloquearlos.',
        },
        {
          title: 'Filtros de la API, búsqueda y exportación',
          body: 'Filtra por verificados, cuentas públicas/privadas, foto de perfil, Story activo (24h), favoritos y ordenación, con exportación a CSV o JSON.',
        },
        {
          title: 'Historial, Deshacer y Modo Simulación',
          body: 'Registra cada acción con botón "Seguir de vuelta" para deshacer, además del Modo Simulación en "Seguridad" para probar sin cambios reales.',
        },
      ],
    },
  },

  zh_CN: {
    tabLabel: '指南 / 说明',
    openTourBtn: '新手引导',
    skipBtn: '跳过教程',
    prevBtn: '上一步',
    nextBtn: '下一步',
    finishBtn: '完成并开始使用',
    stepCounter: (curr, total) => `第 ${curr} / ${total} 步`,
    interactiveHint: '交互式演示（不会修改您的真实账号）：',
    steps: {
      scan: {
        title: '1. 如何进行渐进式安全检测',
        desc: '您的登录会话已验证。扩展首先会在本地读取关注与粉丝列表并比对账号 ID。',
        bullets: [
          '“开始安全渐进检测”：分页逐步读取，并在每批页面之间自动加入防限流休息。',
          '“导入官方 JSON”：适合粉丝量极大的账号，直接解析 Meta 官方导出文件，零网络读取请求。',
          '比例概览条：直观展示正在关注、粉丝、互关、未回关与受保护数量，点击色块即可快速筛选。',
        ],
      },
      filters: {
        title: '2. 分类标签、智能搜索与 API 筛选',
        desc: '利用 Instagram 接口返回的真实元数据精准定位目标账号。',
        bullets: [
          '未回关我的：默认开启“隐藏蓝标认证”，防止误取关明星、创作者或品牌号。',
          '全部粉丝 / 单向粉丝：可筛选“无头像账号”、“私密账号”或“近期无快拍”以清理僵尸粉。',
          '快捷技巧：按住 Shift 键点击两个复选框，可一次性连选整段账号。',
        ],
      },
      protect: {
        title: '3. “保护”按钮的作用（白名单机制）',
        desc: '如果有好友、家人、客户或喜爱的博主没有回关您，但您希望永久保留关注，请点击“保护”。',
        exampleUser: 'best.friend',
        exampleBio: '您绝不想在批量清理时误取关的好友或重要客户',
        protectedFeedback:
          '已加入白名单保护！该账号会从“未回关我的”清理列表中隐藏，并存入“白名单保护”标签页，任何批量队列都会自动跳过它。',
        unprotectedFeedback: '请点击右侧的“保护”按钮，体验白名单防误删效果。',
        bullets: [
          '受保护账号会立即从“未回关我的”待清理列表中移除。',
          '即使在其他列表被勾选，安全队列执行前也会自动跳过受保护账号。',
          '保护状态持久保存在本机浏览器中，下次检测依然生效。',
        ],
      },
      unfollow: {
        title: '4. 如何安全批量取消关注或移除粉丝',
        desc: '绝不瞬间并发请求。所有勾选的账号都会进入拟人化渐进队列依次执行。',
        exampleUser: 'inactive.shop_2021',
        exampleBio: '未回关您的示例账号',
        simButtonLabel: '在此示例上测试取关流程',
        simConfirmedText:
          '实际运行时：扩展会先请您二次确认，随后在每个账号间等待随机间隔（如 8.5–16.5 秒），并每处理 25 个自动休息。',
        bullets: [
          '批量取消关注：在“未回关我的”中使用，逐个取消关注所选账号。',
          '批量移除粉丝：在“全部粉丝”中使用，静默移除指定粉丝而无需拉黑对方。',
          '如误操作，随时可在“操作记录”标签页点击“重新关注”一键撤销。',
        ],
      },
      safety: {
        title: '5. 最小化胶囊、模拟模式与说明指南',
        desc: '队列在后台安全执行时，您依然可以自由浏览。',
        bullets: [
          '“最小化”按钮：将面板收起为右下角迷你胶囊，边刷动态/Reels 边等待队列完成。',
          '防封熔断（Circuit Breaker）：一旦检测到 HTTP 429 限流提示，队列立即自动暂停保护账号。',
          '随时点击顶部“指南 / 说明”标签查看完整按钮解释或重新打开本教程。',
        ],
      },
    },
    infoPage: {
      heading: '按钮与功能完整说明',
      subheading: '了解 Insta Unfollow 各项本地安全功能的具体用途与操作示例。',
      replayTourBtn: '重新打开分步交互教程',
      cards: [
        {
          title: '开始安全渐进检测 / 重新渐进检测',
          body: '通过当前浏览器已登录会话分页读取粉丝与关注列表，自动穿插随机延迟与批次休眠，防止读取过快触发限制。',
          example: '示例：再次检测时会自动对比历史快照，并在“近期取关”中列出新取关您的账号。',
        },
        {
          title: '“保护”按钮（白名单防误删）',
          body: '锁定重要账号，使其从“未回关我的”清理视图中隐藏，并在任何批量取关队列中被强制跳过。',
          example: '示例：保护不常发动态的熟人或客户；如需解除，前往“白名单保护”标签点击即可。',
        },
        {
          title: '批量取消关注（渐进安全队列）',
          body: '二次确认后按拟人随机间隔（保守模式 8.5s–16.5s）逐一执行取关，每满一批自动休息数分钟。',
        },
        {
          title: '批量移除粉丝（静默移除不拉黑）',
          body: '在“全部粉丝”标签下使用，可将僵尸粉或陌生账号从您的粉丝列表中移除，无需封禁拉黑。',
        },
        {
          title: 'API 多维筛选、搜索与导出',
          body: '支持按蓝标认证、公开/私密、有无头像、24h 快拍动态、特别关注、空昵称及 5 种排序过滤，并支持导出 CSV / JSON。',
        },
        {
          title: '操作记录、一键撤销与模拟模式 (Dry run)',
          body: '所有记录保存在本地，支持点击“重新关注”恢复；在“安全设置”中开启模拟模式可零风险演练整个流程。',
        },
      ],
    },
  },

  ru: {
    tabLabel: 'Инфо / Гид',
    openTourBtn: 'Обучение',
    skipBtn: 'Пропустить обучение',
    prevBtn: 'Назад',
    nextBtn: 'Далее',
    finishBtn: 'Завершить и начать работу',
    stepCounter: (curr, total) => `Шаг ${curr} из ${total}`,
    interactiveHint: 'Интерактивный пример (не меняет ваш реальный аккаунт):',
    steps: {
      scan: {
        title: '1. Как работает плавная безопасная проверка',
        desc: 'Ваша сессия подтверждена. Сначала расширение локально читает списки подписчиков и подписок для сверки ID.',
        bullets: [
          'Кнопка «Начать безопасную проверку»: читает страницы постепенно с автоматическими передышками для защиты от rate limit.',
          'Кнопка «Импорт JSON»: режим без запросов к API для крупных аккаунтов через официальный архив Meta.',
          'Шкала пропорций: наглядно делит Подписки, Подписчиков, Взаимных, Невзаимных и Защищённых.',
        ],
      },
      filters: {
        title: '2. Вкладки, умный поиск и фильтры API',
        desc: 'Используйте реальные метаданные Instagram для точного отбора аккаунтов.',
        bullets: [
          'Не подписаны в ответ: фильтр «Скрыть верифицированные» включён по умолчанию, чтобы случайно не отписаться от авторов и брендов.',
          'Подписчики и Фанаты: фильтруйте «Без фото профиля», «Только закрытые» или «Без новых Stories» для поиска ботов.',
          'Совет: удерживайте Shift при клике по двум галочкам, чтобы выделить сразу весь диапазон.',
        ],
      },
      protect: {
        title: '3. Что делает кнопка «Защитить» (Белый список)',
        desc: 'Есть близкий друг, родственник, клиент или автор, который не подписан взаимно, но вы хотите оставить подписку? Нажмите «Защитить».',
        exampleUser: 'close.friend',
        exampleBio: 'Друг или клиент, от которого нельзя случайно отписаться',
        protectedFeedback:
          'Аккаунт под защитой! Он скрыт из списка очистки «Не подписаны в ответ», перенесён во вкладку «Защищённые» и пропускается очередью.',
        unprotectedFeedback:
          'Нажмите кнопку «Защитить» справа, чтобы проверить работу белого списка на примере.',
        bullets: [
          'Защищённый аккаунт сразу исчезает из вкладки очистки невзаимных подписок.',
          'Даже при случайном выделении в другой вкладке очередь автоматически пропустит его.',
          'Список защиты сохраняется локально в браузере для всех будущих проверок.',
        ],
      },
      unfollow: {
        title: '4. Как безопасно отписываться и удалять подписчиков',
        desc: 'Расширение никогда не отправляет мгновенные пачки запросов. Каждое действие идёт через плавную очередь.',
        exampleUser: 'inactive.shop_2021',
        exampleBio: 'Пример невзаимного аккаунта',
        simButtonLabel: 'Проверить отписку на примере',
        simConfirmedText:
          'В реальной работе: расширение запрашивает подтверждение, ждёт случайную паузу (8,5–16,5 с) между аккаунтами и делает перерыв каждые 25 действий.',
        bullets: [
          'Отписаться: доступно во вкладке «Не подписаны в ответ» для плавной отписки.',
          'Удалить подписчиков: доступно во вкладке «Подписчики» — тихо удаляет подписчика без блокировки.',
          'Передумали? Во вкладке «Журнал» всегда есть кнопка «Подписаться снова».',
        ],
      },
      safety: {
        title: '5. Сворачивание, Симуляция и раздел «Инфо / Гид»',
        desc: 'Полный контроль во время фоновой работы очереди.',
        bullets: [
          'Кнопка «Свернуть»: превращает окно в компактную капсулу в углу экрана, чтобы вы могли дальше листать Instagram.',
          'Автозащита (Circuit Breaker): при ответе HTTP 429 очередь мгновенно встаёт на паузу.',
          'В любой момент открывайте вкладку «Инфо / Гид» для подсказки по всем кнопкам.',
        ],
      },
    },
    infoPage: {
      heading: 'Подробный справочник по кнопкам и функциям',
      subheading: 'Как устроен каждый инструмент Insta Unfollow при локальной работе.',
      replayTourBtn: 'Запустить пошаговое обучение заново',
      cards: [
        {
          title: 'Начать безопасную проверку / Новая плавная проверка',
          body: 'Читает списки подписчиков и подписок через текущую сессию браузера со случайными задержками и паузами между пачками страниц.',
          example: 'Пример: при повторной проверке расширение покажет тех, кто отписался, во вкладке «Недавно отписались».',
        },
        {
          title: 'Кнопка «Защитить» (Whitelist / Белый список)',
          body: 'Защищает важные аккаунты от случайной массовой отписки. Они скрываются из списка «Не подписаны в ответ» и игнорируются очередью.',
          example: 'Пример: добавьте друзей и любимых авторов; снять защиту можно во вкладке «Защищённые».',
        },
        {
          title: 'Отписаться (Плавная очередь)',
          body: 'Последовательно выполняет отписку после подтверждения с человеческими интервалами (8,5–16,5 с в бережном режиме) и перерывами.',
        },
        {
          title: 'Удалить подписчиков (Без блокировки)',
          body: 'Во вкладках «Подписчики» и «Фанаты» тихо удаляет ботов или нежелательных подписчиков без добавления в чёрный список.',
        },
        {
          title: 'Фильтры API, поиск и экспорт',
          body: 'Фильтрация по верификации, приватности, наличию фото, активным Stories за 24ч, избранному и сортировке, плюс экспорт в CSV и JSON.',
        },
        {
          title: 'Журнал, отмена и Режим симуляции (Dry run)',
          body: 'Каждое действие пишется в «Журнал» с кнопкой возврата подписки, а режим симуляции в «Безопасности» позволяет протестировать очередь без изменений.',
        },
      ],
    },
  },
};
