/**
 * Insta Unfollow — Multilingual Copy System (EN, PT-BR, ES, ZH-CN, RU)
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 */

import type { Locale } from '../core/types';

export const LOCALE_OPTIONS: Array<{ code: Locale; label: string }> = [
  { code: 'pt_BR', label: 'Português' },
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'zh_CN', label: '简体中文' },
  { code: 'ru', label: 'Русский' },
];

export function detectBrowserLocale(): Locale {
  if (typeof navigator === 'undefined') return 'en';
  const lang = (navigator.language || '').toLowerCase();
  if (lang.startsWith('pt')) return 'pt_BR';
  if (lang.startsWith('es')) return 'es';
  if (lang.startsWith('zh')) return 'zh_CN';
  if (lang.startsWith('ru')) return 'ru';
  return 'en';
}

export interface TranslationSchema {
  brand: string;
  subtitle: string;
  onboarding: {
    welcomeTitle: string;
    welcomeLead: string;
    termsTab: string;
    privacyTab: string;
    termsPoints: string[];
    privacyPoints: string[];
    agreeLabel: string;
    continueBtn: string;
    stepTerms: string;
    stepOnIg: string;
    stepLoggedIn: string;
    stepReady: string;
    notOnIgTitle: string;
    notOnIgBody: string;
    openIgBtn: string;
    notLoggedTitle: string;
    notLoggedBody: string;
    recheckLoginBtn: string;
    readyBadge: string;
  };
  scan: {
    gradualMode: string;
    standardMode: string;
    scanGradualBtn: string;
    rescanBtn: string;
    cancelScan: string;
    importJsonBtn: string;
    scanningFollowers: (n: number, p: number) => string;
    scanningFollowing: (n: number, p: number) => string;
    scanningCooldown: (sec: number, n: number) => string;
    savePartialBtn: string;
    emptyScanTitle: string;
    emptyScanBody: string;
    lostSinceLast: (n: number) => string;
  };
  tabs: {
    non_followers: string;
    followers: string;
    fans: string;
    mutuals: string;
    whitelisted: string;
    lost_followers: string;
    pending_requests: string;
    history: string;
    settings: string;
  };
  metrics: {
    following: string;
    followers: string;
    mutuals: string;
    nonFollowers: string;
    fans: string;
    whitelisted: string;
    actions24h: string;
  };
  filters: {
    searchPlaceholder: string;
    verifiedAll: string;
    hideVerified: string;
    onlyVerified: string;
    privacyAll: string;
    publicOnly: string;
    privateOnly: string;
    avatarAll: string;
    onlyNoAvatar: string;
    withAvatarOnly: string;
    storyAll: string;
    activeStoryOnly: string;
    noStoryOnly: string;
    hideFavorites: string;
    onlyNoFullName: string;
    sortIgRecent: string;
    sortIgOldest: string;
    sortUserAsc: string;
    sortUserDesc: string;
    sortNameAsc: string;
    resetFilters: string;
    selectVisible: string;
    clearSelection: string;
    protectSelected: string;
    unprotectSelected: string;
    copyUsernames: string;
    copiedToast: string;
  };
  badges: {
    verified: string;
    private: string;
    favorite: string;
    noAvatar: string;
    activeStory: string;
    protected: string;
  };
  rowActions: {
    protect: string;
    unprotect: string;
    openProfile: string;
    undoFollow: string;
  };
  queue: {
    selectedCountLabel: (n: number) => string;
    unfollowSelected: (n: number) => string;
    removeFollowersSelected: (n: number) => string;
    followBackSelected: (n: number) => string;
    confirmUnfollowTitle: string;
    confirmRemoveFollowerTitle: string;
    confirmBody: (n: number, mode: string, dryRun: boolean) => string;
    startConfirm: string;
    cancel: string;
    running: string;
    paused: string;
    cooldown: string;
    circuitBroken: string;
    completed: string;
    nextIn: (sec: string) => string;
    progress: (done: number, total: number, ok: number, err: number) => string;
    pauseBtn: string;
    resumeBtn: string;
    stopBtn: string;
    minimizeBtn: string;
    expandBtn: string;
    dryRunTag: string;
  };
  settings: {
    scanSectionTitle: string;
    scanSectionDesc: string;
    presetLabel: string;
    presetDesc: string;
    conservative: string;
    balanced: string;
    custom: string;
    minDelay: string;
    maxDelay: string;
    batchSize: string;
    batchPause: string;
    autoShieldsTitle: string;
    autoShieldsDesc: string;
    protectVerifiedLabel: string;
    protectVerifiedDesc: string;
    protectFavoritesLabel: string;
    protectFavoritesDesc: string;
    dryRunLabel: string;
    dryRunDesc: string;
    privacyTitle: string;
    privacyBody: string;
    reviewTermsBtn: string;
  };
  coffee: {
    button: string;
    bannerTitle: (n: number) => string;
    bannerBody: string;
    dismiss: string;
  };
  popup: {
    openStudio: string;
    goToInstagram: string;
    lastScan: string;
    noScanYet: string;
    activeQueue: string;
  };
  history: {
    emptyTitle: string;
    emptyBody: string;
    actionUnfollow: string;
    actionRemoveFollower: string;
    actionFollow: string;
  };
  footer: {
    credit: string;
    source: string;
  };
}

export const COPY: Record<Locale, TranslationSchema> = {
  pt_BR: {
    brand: 'Insta Unfollow',
    subtitle: 'Gerenciador seguro e local de conexões',
    onboarding: {
      welcomeTitle: 'Bem-vindo ao Insta Unfollow',
      welcomeLead:
        'Ferramenta gratuita e de código aberto para analisar conexões, filtrar contas e remover não-seguidores ou seguidores de forma gradual e segura diretamente no seu navegador.',
      termsTab: 'Termos de Uso',
      privacyTab: 'Política de Privacidade',
      termsPoints: [
        'Projeto independente criado e desenvolvido por Diego Oris (diegooris.ch), sem afiliação com a Meta Platforms ou Instagram.',
        'Todas as consultas e remoções são iniciadas exclusivamente por você, usando intervalos graduais para respeitar os limites da plataforma.',
        'O uso de ferramentas sobre rotas web do Instagram está sujeito às regras da plataforma; utilize sempre o modo gradual recomendado e interrompa caso receba aviso de limite temporário.',
        'Distribuído gratuitamente sob licença GNU GPL-3.0, sem garantias expressas ou implícitas.',
      ],
      privacyPoints: [
        'Processamento 100% local: nenhuma senha, cookie, token de sessão ou lista de seguidores é enviado para servidores externos.',
        'A extensão detecta apenas a sessão já autenticada no seu próprio navegador ao acessar www.instagram.com.',
        'Snapshots, lista de protegidos (Whitelist) e histórico ficam salvos unicamente no IndexedDB local do seu dispositivo.',
        'Zero anúncios, zero rastreadores analíticos e zero código remoto.',
      ],
      agreeLabel: 'Li e concordo com os Termos de Uso e com a Política de Privacidade.',
      continueBtn: 'Concordar e continuar',
      stepTerms: 'Termos aceitos',
      stepOnIg: 'No Instagram',
      stepLoggedIn: 'Conta conectada',
      stepReady: 'Checagem segura liberada',
      notOnIgTitle: 'Abra o Instagram para continuar',
      notOnIgBody:
        'Os termos já estão aceitos. Agora acesse www.instagram.com para que a extensão detecte sua sessão ativa com segurança.',
      openIgBtn: 'Abrir Instagram agora',
      notLoggedTitle: 'Instagram detectado · Faça login na sua conta',
      notLoggedBody:
        'Você já está no domínio do Instagram, mas nenhuma sessão autenticada foi identificada. Entre na sua conta e a extensão liberará a checagem automaticamente.',
      recheckLoginBtn: 'Verificar login novamente',
      readyBadge: 'Sessão verificada',
    },
    scan: {
      gradualMode: 'Checagem gradual anti-limite (recomendado)',
      standardMode: 'Checagem padrão',
      scanGradualBtn: 'Iniciar checagem segura',
      rescanBtn: 'Nova checagem gradual',
      cancelScan: 'Parar leitura',
      importJsonBtn: 'Importar JSON',
      scanningFollowers: (n, p) => `Lendo seguidores gradualmente · ${n} contas (pág. ${p})`,
      scanningFollowing: (n, p) => `Lendo seguindo gradualmente · ${n} contas (pág. ${p})`,
      scanningCooldown: (sec, n) => `Pausa preventiva anti-rate-limit (${sec}s) · ${n} contas lidas`,
      savePartialBtn: 'Usar leitura parcial',
      emptyScanTitle: 'Sessão pronta para checagem segura',
      emptyScanBody:
        'Inicie a checagem gradual (com pausas automáticas entre lotes de páginas para evitar rate limit) ou importe os arquivos JSON oficiais do Instagram.',
      lostSinceLast: (n) => `−${n} deixaram de seguir desde a última checagem`,
    },
    tabs: {
      non_followers: 'Não seguem de volta',
      followers: 'Seguidores',
      fans: 'Fãs',
      mutuals: 'Mútuos',
      whitelisted: 'Protegidos',
      lost_followers: 'Saíram recentemente',
      pending_requests: 'Pedidos pendentes',
      history: 'Histórico',
      settings: 'Segurança',
    },
    metrics: {
      following: 'Seguindo',
      followers: 'Seguidores',
      mutuals: 'Mútuos',
      nonFollowers: 'Não te seguem',
      fans: 'Só seguem você',
      whitelisted: 'Protegidos',
      actions24h: 'Ações (24h)',
    },
    filters: {
      searchPlaceholder: 'Buscar por @usuário, nome ou ID...',
      verifiedAll: 'Verificados: todos',
      hideVerified: 'Ocultar verificados',
      onlyVerified: 'Só verificados',
      privacyAll: 'Privacidade: todas',
      publicOnly: 'Só públicas',
      privateOnly: 'Só privadas',
      avatarAll: 'Foto: todas',
      onlyNoAvatar: 'Sem foto de perfil',
      withAvatarOnly: 'Com foto de perfil',
      storyAll: 'Story: todos',
      activeStoryOnly: 'Com Story ativo (24h)',
      noStoryOnly: 'Sem Story recente',
      hideFavorites: 'Ocultar favoritos',
      onlyNoFullName: 'Sem nome no perfil',
      sortIgRecent: 'Ordem: mais recentes',
      sortIgOldest: 'Ordem: mais antigos',
      sortUserAsc: '@usuário (A → Z)',
      sortUserDesc: '@usuário (Z → A)',
      sortNameAsc: 'Nome (A → Z)',
      resetFilters: 'Limpar filtros',
      selectVisible: 'Selecionar visíveis',
      clearSelection: 'Desmarcar tudo',
      protectSelected: 'Proteger seleção',
      unprotectSelected: 'Remover proteção',
      copyUsernames: 'Copiar @',
      copiedToast: 'Lista copiada para a área de transferência.',
    },
    badges: {
      verified: 'Verificado',
      private: 'Privada',
      favorite: 'Favorito',
      noAvatar: 'Sem foto',
      activeStory: 'Story ativo',
      protected: 'Protegido',
    },
    rowActions: {
      protect: 'Proteger',
      unprotect: 'Protegido',
      openProfile: 'Abrir perfil',
      undoFollow: 'Seguir de volta',
    },
    queue: {
      selectedCountLabel: (n) => `${n} selecionadas`,
      unfollowSelected: (n) => `Deixar de seguir (${n})`,
      removeFollowersSelected: (n) => `Remover seguidores (${n})`,
      followBackSelected: (n) => `Seguir selecionados (${n})`,
      confirmUnfollowTitle: 'Confirmar fila gradual de unfollow',
      confirmRemoveFollowerTitle: 'Confirmar remoção gradual de seguidores',
      confirmBody: (n, mode, dryRun) =>
        dryRun
          ? `Modo simulação ativo: ${n} contas serão percorridas sem enviar alterações reais ao Instagram.`
          : `${n} contas serão processadas gradualmente (${mode}) com pausas automáticas para evitar rate limit.`,
      startConfirm: 'Iniciar fila segura',
      cancel: 'Cancelar',
      running: 'Executando fila segura',
      paused: 'Fila pausada',
      cooldown: 'Pausa preventiva entre lotes',
      circuitBroken: 'Proteção anti-limite ativada',
      completed: 'Fila concluída com sucesso',
      nextIn: (sec) => `Próxima em ${sec}s`,
      progress: (done, total, ok, err) => `${done}/${total} · ${ok} concluídas · ${err} falhas`,
      pauseBtn: 'Pausar',
      resumeBtn: 'Retomar',
      stopBtn: 'Encerrar',
      minimizeBtn: 'Minimizar',
      expandBtn: 'Abrir painel',
      dryRunTag: 'Simulação',
    },
    settings: {
      scanSectionTitle: 'Cadência da leitura de listas (Scan)',
      scanSectionDesc:
        'Controla o ritmo de paginação das listas de seguidores e seguindo para evitar bloqueios de leitura.',
      presetLabel: 'Cadência da fila de remoção (Unfollow / Seguidores)',
      presetDesc:
        'Intervalos variáveis e pausas automáticas entre lotes evitam padrões robóticos e protegem sua conta.',
      conservative: 'Conservador (8,5s–16,5s + pausa a cada 25) — Recomendado',
      balanced: 'Moderado (5s–10s + pausa a cada 35)',
      custom: 'Personalizado',
      minDelay: 'Atraso mínimo (ms)',
      maxDelay: 'Atraso máximo (ms)',
      batchSize: 'Contas por lote antes da pausa',
      batchPause: 'Pausa entre lotes (seg)',
      autoShieldsTitle: 'Proteções automáticas',
      autoShieldsDesc: 'Aplicadas antes de cada ação da fila.',
      protectVerifiedLabel: 'Ignorar contas verificadas no unfollow em lote',
      protectVerifiedDesc: 'Evita deixar de seguir criadores, artistas e figuras públicas por engano.',
      protectFavoritesLabel: 'Proteger automaticamente seus Favoritos',
      protectFavoritesDesc: 'Contas marcadas como favoritas no Instagram nunca sofrem unfollow.',
      dryRunLabel: 'Modo simulação (Dry run)',
      dryRunDesc: 'Executa toda a fila sem modificar sua conta real no Instagram.',
      privacyTitle: 'Privacidade, Termos e Código Aberto',
      privacyBody:
        '100% local no seu navegador. Nenhum dado ou credencial é coletado ou transmitido.',
      reviewTermsBtn: 'Rever Termos de Uso e Privacidade',
    },
    coffee: {
      button: 'Buy me a coffee',
      bannerTitle: (n) => `${n} conexões processadas com segurança.`,
      bannerBody:
        'O Insta Unfollow é 100% gratuito e de código aberto. Se ele poupou seu tempo, apoie o criador Diego Oris com um café.',
      dismiss: 'Ocultar aviso por 30 dias',
    },
    popup: {
      openStudio: 'Abrir painel completo no Instagram',
      goToInstagram: 'Ir para o Instagram Web',
      lastScan: 'Última checagem salva',
      noScanYet: 'Nenhuma checagem realizada nesta conta ainda.',
      activeQueue: 'Fila gradual em andamento',
    },
    history: {
      emptyTitle: 'Nenhuma ação registrada ainda',
      emptyBody: 'Todas as remoções e simulações feitas na conta aparecerão aqui com horário exato.',
      actionUnfollow: 'Unfollow',
      actionRemoveFollower: 'Seguidor removido',
      actionFollow: 'Seguido',
    },
    footer: {
      credit: 'Criado e desenvolvido por Diego Oris',
      source: 'Código aberto (GPL-3.0)',
    },
  },

  en: {
    brand: 'Insta Unfollow',
    subtitle: 'Safe local relationship manager',
    onboarding: {
      welcomeTitle: 'Welcome to Insta Unfollow',
      welcomeLead:
        'Free, open-source browser extension to audit connections, filter accounts, and gradually unfollow or remove followers safely inside your browser.',
      termsTab: 'Terms of Use',
      privacyTab: 'Privacy Policy',
      termsPoints: [
        'Independent software created and developed by Diego Oris (diegooris.ch), not affiliated with Meta Platforms or Instagram.',
        'Every scan and removal action is explicitly initiated by you using gradual, human-paced intervals to respect platform limits.',
        'Automating actions on Instagram Web carries platform rate-limit risks; keep the recommended gradual mode enabled and pause immediately if rate-limited.',
        'Provided free of charge under the GNU GPL-3.0 license without warranty of any kind.',
      ],
      privacyPoints: [
        '100% local execution: zero passwords, cookies, session tokens, or follower lists ever leave your browser.',
        'The extension only reads your active browser session while you are on www.instagram.com.',
        'Snapshots, protected accounts (Whitelist), and audit history remain strictly inside your local IndexedDB.',
        'Zero ads, zero analytics trackers, and zero remotely hosted code.',
      ],
      agreeLabel: 'I have read and agree to the Terms of Use and Privacy Policy.',
      continueBtn: 'Agree and continue',
      stepTerms: 'Terms accepted',
      stepOnIg: 'On Instagram',
      stepLoggedIn: 'Signed in',
      stepReady: 'Safe scan unlocked',
      notOnIgTitle: 'Open Instagram to continue',
      notOnIgBody:
        'Terms accepted. Navigate to www.instagram.com so the extension can verify your active session.',
      openIgBtn: 'Open Instagram now',
      notLoggedTitle: 'Instagram detected · Please sign in',
      notLoggedBody:
        'You are on www.instagram.com, but no authenticated session was found yet. Sign in to your account and safe scanning will unlock automatically.',
      recheckLoginBtn: 'Check login status again',
      readyBadge: 'Session verified',
    },
    scan: {
      gradualMode: 'Gradual anti-rate-limit scan (recommended)',
      standardMode: 'Standard scan',
      scanGradualBtn: 'Start safe scan',
      rescanBtn: 'New gradual scan',
      cancelScan: 'Stop scan',
      importJsonBtn: 'Import JSON',
      scanningFollowers: (n, p) => `Reading followers gradually · ${n} accounts (page ${p})`,
      scanningFollowing: (n, p) => `Reading following gradually · ${n} accounts (page ${p})`,
      scanningCooldown: (sec, n) => `Anti-rate-limit breather (${sec}s) · ${n} accounts read`,
      savePartialBtn: 'Use partial scan',
      emptyScanTitle: 'Session verified and ready',
      emptyScanBody:
        'Start a gradual safe scan (with automatic breathers between page batches to prevent rate limits) or import official Instagram JSON files.',
      lostSinceLast: (n) => `−${n} unfollowed you since the previous scan`,
    },
    tabs: {
      non_followers: "Don't follow back",
      followers: 'Followers',
      fans: 'Fans',
      mutuals: 'Mutuals',
      whitelisted: 'Protected',
      lost_followers: 'Recently lost',
      pending_requests: 'Pending requests',
      history: 'Audit log',
      settings: 'Safety',
    },
    metrics: {
      following: 'Following',
      followers: 'Followers',
      mutuals: 'Mutuals',
      nonFollowers: "Don't follow back",
      fans: 'Fans only',
      whitelisted: 'Protected',
      actions24h: 'Actions (24h)',
    },
    filters: {
      searchPlaceholder: 'Search @username, full name, or ID...',
      verifiedAll: 'Verified: all',
      hideVerified: 'Hide verified',
      onlyVerified: 'Verified only',
      privacyAll: 'Privacy: all',
      publicOnly: 'Public only',
      privateOnly: 'Private only',
      avatarAll: 'Photo: all',
      onlyNoAvatar: 'No profile photo',
      withAvatarOnly: 'Has profile photo',
      storyAll: 'Story: all',
      activeStoryOnly: 'Active Story (24h)',
      noStoryOnly: 'No recent Story',
      hideFavorites: 'Hide favorites',
      onlyNoFullName: 'Empty display name',
      sortIgRecent: 'Order: most recent',
      sortIgOldest: 'Order: oldest first',
      sortUserAsc: '@username (A → Z)',
      sortUserDesc: '@username (Z → A)',
      sortNameAsc: 'Name (A → Z)',
      resetFilters: 'Reset filters',
      selectVisible: 'Select visible',
      clearSelection: 'Clear selection',
      protectSelected: 'Protect selected',
      unprotectSelected: 'Remove protection',
      copyUsernames: 'Copy @',
      copiedToast: 'Usernames copied to clipboard.',
    },
    badges: {
      verified: 'Verified',
      private: 'Private',
      favorite: 'Favorite',
      noAvatar: 'No photo',
      activeStory: 'Active Story',
      protected: 'Protected',
    },
    rowActions: {
      protect: 'Protect',
      unprotect: 'Protected',
      openProfile: 'Open profile',
      undoFollow: 'Follow back',
    },
    queue: {
      selectedCountLabel: (n) => `${n} selected`,
      unfollowSelected: (n) => `Unfollow selected (${n})`,
      removeFollowersSelected: (n) => `Remove followers (${n})`,
      followBackSelected: (n) => `Follow selected (${n})`,
      confirmUnfollowTitle: 'Confirm gradual unfollow queue',
      confirmRemoveFollowerTitle: 'Confirm gradual follower removal',
      confirmBody: (n, mode, dryRun) =>
        dryRun
          ? `Dry run enabled: ${n} accounts will be simulated without sending real changes to Instagram.`
          : `${n} accounts will be processed gradually (${mode}) with automatic cooldowns to avoid rate limits.`,
      startConfirm: 'Start safe queue',
      cancel: 'Cancel',
      running: 'Running safe queue',
      paused: 'Queue paused',
      cooldown: 'Batch cooldown break',
      circuitBroken: 'Rate-limit protection triggered',
      completed: 'Queue completed safely',
      nextIn: (sec) => `Next in ${sec}s`,
      progress: (done, total, ok, err) => `${done}/${total} · ${ok} done · ${err} failed`,
      pauseBtn: 'Pause',
      resumeBtn: 'Resume',
      stopBtn: 'Stop',
      minimizeBtn: 'Minimize',
      expandBtn: 'Open studio',
      dryRunTag: 'Dry run',
    },
    settings: {
      scanSectionTitle: 'List scanning cadence',
      scanSectionDesc:
        'Controls pagination speed and automatic breathers while reading followers and following lists.',
      presetLabel: 'Removal queue cadence (Unfollow / Remove follower)',
      presetDesc:
        'Non-linear human jitter and automatic batch breaks keep request patterns natural and protect your account.',
      conservative: 'Conservative (8.5s–16.5s + break every 25) — Recommended',
      balanced: 'Balanced (5s–10s + break every 35)',
      custom: 'Custom',
      minDelay: 'Minimum delay (ms)',
      maxDelay: 'Maximum delay (ms)',
      batchSize: 'Accounts per batch before break',
      batchPause: 'Cooldown between batches (sec)',
      autoShieldsTitle: 'Automatic shields',
      autoShieldsDesc: 'Checked right before every queue action.',
      protectVerifiedLabel: 'Skip verified accounts during bulk unfollow',
      protectVerifiedDesc: 'Prevents accidentally unfollowing creators, bands, and public figures.',
      protectFavoritesLabel: 'Automatically protect Favorites',
      protectFavoritesDesc: 'Accounts starred as Favorites on Instagram are never unfollowed.',
      dryRunLabel: 'Simulation mode (Dry run)',
      dryRunDesc: 'Simulates the queue and logs actions locally without modifying your account.',
      privacyTitle: 'Privacy, Terms & Open Source',
      privacyBody: '100% local in your browser. Zero data or credentials are collected or transmitted.',
      reviewTermsBtn: 'Review Terms of Use & Privacy Policy',
    },
    coffee: {
      button: 'Buy me a coffee',
      bannerTitle: (n) => `${n} connections processed safely.`,
      bannerBody:
        'Insta Unfollow is 100% free and open source. If it saved you time, support creator Diego Oris with a coffee.',
      dismiss: 'Hide notice for 30 days',
    },
    popup: {
      openStudio: 'Open full studio on Instagram',
      goToInstagram: 'Go to Instagram Web',
      lastScan: 'Latest saved scan',
      noScanYet: 'No scan saved for this account yet.',
      activeQueue: 'Active gradual queue',
    },
    history: {
      emptyTitle: 'No actions logged yet',
      emptyBody: 'Every unfollow, follower removal, or dry-run action will appear here with timestamps.',
      actionUnfollow: 'Unfollowed',
      actionRemoveFollower: 'Follower removed',
      actionFollow: 'Followed',
    },
    footer: {
      credit: 'Created & developed by Diego Oris',
      source: 'Open source (GPL-3.0)',
    },
  },

  es: {
    brand: 'Insta Unfollow',
    subtitle: 'Gestor local y seguro de conexiones',
    onboarding: {
      welcomeTitle: 'Bienvenido a Insta Unfollow',
      welcomeLead:
        'Extensión gratuita y de código abierto para analizar conexiones, filtrar cuentas y dejar de seguir o eliminar seguidores de forma gradual y segura en tu navegador.',
      termsTab: 'Términos de Uso',
      privacyTab: 'Política de Privacidad',
      termsPoints: [
        'Proyecto independiente creado y desarrollado por Diego Oris (diegooris.ch), sin afiliación con Meta Platforms ni Instagram.',
        'Todas las lecturas y acciones son iniciadas por ti usando intervalos graduales para respetar los límites de la plataforma.',
        'El uso excesivo puede activar límites temporales en Instagram; mantén el modo gradual recomendado y detén la cola ante cualquier aviso.',
        'Distribuido gratuitamente bajo licencia GNU GPL-3.0, sin garantías expresas ni implícitas.',
      ],
      privacyPoints: [
        'Procesamiento 100% local: ninguna contraseña, cookie, token de sesión ni lista sale jamás de tu navegador.',
        'La extensión solo detecta tu sesión activa cuando estás dentro de www.instagram.com.',
        'Los análisis, cuentas protegidas (Whitelist) y el historial se guardan únicamente en el IndexedDB local de tu equipo.',
        'Cero anuncios, cero rastreadores y cero código remoto.',
      ],
      agreeLabel: 'He leído y acepto los Términos de Uso y la Política de Privacidad.',
      continueBtn: 'Aceptar y continuar',
      stepTerms: 'Términos aceptados',
      stepOnIg: 'En Instagram',
      stepLoggedIn: 'Sesión activa',
      stepReady: 'Revisión segura lista',
      notOnIgTitle: 'Abre Instagram para continuar',
      notOnIgBody:
        'Has aceptado los términos. Entra en www.instagram.com para que la extensión detecte tu sesión de forma segura.',
      openIgBtn: 'Abrir Instagram ahora',
      notLoggedTitle: 'Instagram detectado · Inicia sesión',
      notLoggedBody:
        'Estás en www.instagram.com, pero aún no hay una cuenta conectada. Inicia sesión y el análisis gradual se habilitará automáticamente.',
      recheckLoginBtn: 'Comprobar sesión de nuevo',
      readyBadge: 'Sesión verificada',
    },
    scan: {
      gradualMode: 'Escaneo gradual anti-límite (recomendado)',
      standardMode: 'Escaneo estándar',
      scanGradualBtn: 'Iniciar revisión segura',
      rescanBtn: 'Nueva revisión gradual',
      cancelScan: 'Detener lectura',
      importJsonBtn: 'Importar JSON',
      scanningFollowers: (n, p) => `Leyendo seguidores gradualmente · ${n} cuentas (pág. ${p})`,
      scanningFollowing: (n, p) => `Leyendo seguidos gradualmente · ${n} cuentas (pág. ${p})`,
      scanningCooldown: (sec, n) => `Pausa preventiva anti-rate-limit (${sec}s) · ${n} cuentas leídas`,
      savePartialBtn: 'Usar lectura parcial',
      emptyScanTitle: 'Sesión lista para revisión segura',
      emptyScanBody:
        'Inicia la revisión gradual (con pausas automáticas entre páginas para evitar bloqueos) o importa tus archivos JSON oficiales.',
      lostSinceLast: (n) => `−${n} dejaron de seguirte desde la revisión anterior`,
    },
    tabs: {
      non_followers: 'No te siguen',
      followers: 'Seguidores',
      fans: 'Fans',
      mutuals: 'Mutuos',
      whitelisted: 'Protegidos',
      lost_followers: 'Dejaron de seguir',
      pending_requests: 'Solicitudes pendientes',
      history: 'Historial',
      settings: 'Seguridad',
    },
    metrics: {
      following: 'Siguiendo',
      followers: 'Seguidores',
      mutuals: 'Mutuos',
      nonFollowers: 'No te siguen',
      fans: 'Solo te siguen',
      whitelisted: 'Protegidos',
      actions24h: 'Acciones (24h)',
    },
    filters: {
      searchPlaceholder: 'Buscar por @usuario, nombre o ID...',
      verifiedAll: 'Verificados: todos',
      hideVerified: 'Ocultar verificados',
      onlyVerified: 'Solo verificados',
      privacyAll: 'Privacidad: todas',
      publicOnly: 'Solo públicas',
      privateOnly: 'Solo privadas',
      avatarAll: 'Foto: todas',
      onlyNoAvatar: 'Sin foto de perfil',
      withAvatarOnly: 'Con foto de perfil',
      storyAll: 'Story: todos',
      activeStoryOnly: 'Con Story activo (24h)',
      noStoryOnly: 'Sin Story reciente',
      hideFavorites: 'Ocultar favoritos',
      onlyNoFullName: 'Sin nombre completo',
      sortIgRecent: 'Orden: más recientes',
      sortIgOldest: 'Orden: más antiguos',
      sortUserAsc: '@usuario (A → Z)',
      sortUserDesc: '@usuario (Z → A)',
      sortNameAsc: 'Nombre (A → Z)',
      resetFilters: 'Limpiar filtros',
      selectVisible: 'Seleccionar visibles',
      clearSelection: 'Limpiar selección',
      protectSelected: 'Proteger selección',
      unprotectSelected: 'Quitar protección',
      copyUsernames: 'Copiar @',
      copiedToast: 'Lista copiada al portapapeles.',
    },
    badges: {
      verified: 'Verificado',
      private: 'Privada',
      favorite: 'Favorito',
      noAvatar: 'Sin foto',
      activeStory: 'Story activo',
      protected: 'Protegido',
    },
    rowActions: {
      protect: 'Proteger',
      unprotect: 'Protegido',
      openProfile: 'Abrir perfil',
      undoFollow: 'Seguir de vuelta',
    },
    queue: {
      selectedCountLabel: (n) => `${n} seleccionadas`,
      unfollowSelected: (n) => `Dejar de seguir (${n})`,
      removeFollowersSelected: (n) => `Eliminar seguidores (${n})`,
      followBackSelected: (n) => `Seguir seleccionados (${n})`,
      confirmUnfollowTitle: 'Confirmar cola gradual de unfollow',
      confirmRemoveFollowerTitle: 'Confirmar eliminación gradual de seguidores',
      confirmBody: (n, mode, dryRun) =>
        dryRun
          ? `Modo simulación activo: se recorrerán ${n} cuentas sin enviar cambios reales a Instagram.`
          : `${n} cuentas se procesarán gradualmente (${mode}) con pausas automáticas para evitar límites.`,
      startConfirm: 'Iniciar cola segura',
      cancel: 'Cancelar',
      running: 'Ejecutando cola segura',
      paused: 'Cola en pausa',
      cooldown: 'Pausa preventiva de lote',
      circuitBroken: 'Protección anti-límite activada',
      completed: 'Cola completada con seguridad',
      nextIn: (sec) => `Siguiente en ${sec}s`,
      progress: (done, total, ok, err) => `${done}/${total} · ${ok} listas · ${err} fallos`,
      pauseBtn: 'Pausar',
      resumeBtn: 'Reanudar',
      stopBtn: 'Detener',
      minimizeBtn: 'Minimizar',
      expandBtn: 'Abrir panel',
      dryRunTag: 'Simulación',
    },
    settings: {
      scanSectionTitle: 'Cadencia de lectura de listas (Scan)',
      scanSectionDesc: 'Controla el ritmo de paginación al leer seguidores y seguidos.',
      presetLabel: 'Cadencia de la cola de eliminación',
      presetDesc: 'Intervalos variables y pausas entre lotes protegen tu cuenta contra bloqueos.',
      conservative: 'Conservador (8,5s–16,5s + pausa cada 25) — Recomendado',
      balanced: 'Moderado (5s–10s + pausa cada 35)',
      custom: 'Personalizado',
      minDelay: 'Retraso mínimo (ms)',
      maxDelay: 'Retraso máximo (ms)',
      batchSize: 'Cuentas por lote antes de pausa',
      batchPause: 'Pausa entre lotes (seg)',
      autoShieldsTitle: 'Protecciones automáticas',
      autoShieldsDesc: 'Evaluadas justo antes de cada acción.',
      protectVerifiedLabel: 'Omitir cuentas verificadas en unfollow masivo',
      protectVerifiedDesc: 'Evita dejar de seguir a creadores, artistas y figuras públicas por error.',
      protectFavoritesLabel: 'Proteger automáticamente Favoritos',
      protectFavoritesDesc: 'Las cuentas marcadas como favoritas nunca se dejan de seguir.',
      dryRunLabel: 'Modo simulación (Dry run)',
      dryRunDesc: 'Prueba toda la cola sin modificar tu cuenta en Instagram.',
      privacyTitle: 'Privacidad, Términos y Código Abierto',
      privacyBody: '100% local en tu navegador. Ningún dato ni credencial se envía al exterior.',
      reviewTermsBtn: 'Revisar Términos de Uso y Privacidad',
    },
    coffee: {
      button: 'Buy me a coffee',
      bannerTitle: (n) => `${n} conexiones procesadas con seguridad.`,
      bannerBody:
        'Insta Unfollow es 100% gratuito y de código abierto. Si te ahorró tiempo, apoya a su creador Diego Oris con un café.',
      dismiss: 'Ocultar aviso por 30 días',
    },
    popup: {
      openStudio: 'Abrir panel completo en Instagram',
      goToInstagram: 'Ir a Instagram Web',
      lastScan: 'Última revisión guardada',
      noScanYet: 'Aún no hay revisiones guardadas en esta cuenta.',
      activeQueue: 'Cola gradual en curso',
    },
    history: {
      emptyTitle: 'Sin acciones registradas todavía',
      emptyBody: 'Cada acción o simulación realizada aparecerá aquí con su fecha y hora.',
      actionUnfollow: 'Unfollow',
      actionRemoveFollower: 'Seguidor eliminado',
      actionFollow: 'Seguido',
    },
    footer: {
      credit: 'Creado y desarrollado por Diego Oris',
      source: 'Código abierto (GPL-3.0)',
    },
  },

  zh_CN: {
    brand: 'Insta Unfollow',
    subtitle: '本地安全关注关系管理器',
    onboarding: {
      welcomeTitle: '欢迎使用 Insta Unfollow',
      welcomeLead:
        '免费开源的浏览器扩展，完全在本地浏览器中渐进式安全检测未回关账号、多维筛选，并支持批量取消关注或移除粉丝。',
      termsTab: '使用条款',
      privacyTab: '隐私政策',
      termsPoints: [
        '本项目由 Diego Oris (diegooris.ch) 独立创建与开发，与 Meta Platforms 或 Instagram 官方无关。',
        '所有扫描与批量操作均由您主动发起，并采用拟人化渐进延迟以降低触发平台频率限制的风险。',
        '频繁操作仍可能触发 Instagram 临时限制（Rate Limit）；请保持推荐的渐进安全模式，如遇限制提示请立即暂停。',
        '本软件依据 GNU GPL-3.0 开源协议免费提供，不附带任何明示或暗示担保。',
      ],
      privacyPoints: [
        '100% 本地运行：绝不收集或上传任何密码、Cookie、会话令牌或关注列表至外部服务器。',
        '扩展仅在您访问 www.instagram.com 时于本地读取浏览器当前已登录会话。',
        '快照对比、白名单保护列表与操作日志仅保存在您本机浏览器的 IndexedDB 中。',
        '零广告、零统计追踪器、零远程加载脚本。',
      ],
      agreeLabel: '我已阅读并同意《使用条款》与《隐私政策》。',
      continueBtn: '同意并继续',
      stepTerms: '已同意条款',
      stepOnIg: '已进入 Instagram',
      stepLoggedIn: '已检测登录',
      stepReady: '安全检测已就绪',
      notOnIgTitle: '请先打开 Instagram 网页版',
      notOnIgBody: '您已同意条款。请前往 www.instagram.com，以便扩展安全检测当前会话状态。',
      openIgBtn: '立即打开 Instagram',
      notLoggedTitle: '已进入 Instagram · 请登录您的账号',
      notLoggedBody:
        '当前位于 www.instagram.com，但尚未检测到已登录会话。完成登录后，渐进式安全检测将自动解锁。',
      recheckLoginBtn: '重新检测登录状态',
      readyBadge: '会话已验证',
    },
    scan: {
      gradualMode: '渐进防限流扫描（推荐）',
      standardMode: '标准速度扫描',
      scanGradualBtn: '开始安全渐进检测',
      rescanBtn: '重新渐进检测',
      cancelScan: '停止读取',
      importJsonBtn: '导入官方 JSON',
      scanningFollowers: (n, p) => `正在渐进读取粉丝列表 · 已获取 ${n} 个账号（第 ${p} 页）`,
      scanningFollowing: (n, p) => `正在渐进读取关注列表 · 已获取 ${n} 个账号（第 ${p} 页）`,
      scanningCooldown: (sec, n) => `防限流自动休眠缓冲中（${sec} 秒）· 已读取 ${n} 个账号`,
      savePartialBtn: '使用已读取结果',
      emptyScanTitle: '账号已就绪，可开始安全检测',
      emptyScanBody:
        '点击启动渐进式安全检测（分页之间自动加入随机间隔与批次缓冲以防限流），或直接导入 Instagram 官方导出的 JSON 文件。',
      lostSinceLast: (n) => `较上次检测减少了 ${n} 位粉丝`,
    },
    tabs: {
      non_followers: '未回关我的',
      followers: '全部粉丝',
      fans: '单向粉丝',
      mutuals: '互相关注',
      whitelisted: '白名单保护',
      lost_followers: '近期取关',
      pending_requests: '待处理请求',
      history: '操作记录',
      settings: '安全设置',
    },
    metrics: {
      following: '正在关注',
      followers: '粉丝总数',
      mutuals: '互相关注',
      nonFollowers: '未回关',
      fans: '仅关注我',
      whitelisted: '已保护',
      actions24h: '24h 操作数',
    },
    filters: {
      searchPlaceholder: '搜索 @用户名、昵称或 ID...',
      verifiedAll: '认证状态：全部',
      hideVerified: '隐藏蓝标认证',
      onlyVerified: '仅看认证账号',
      privacyAll: '隐私状态：全部',
      publicOnly: '仅看公开账号',
      privateOnly: '仅看私密账号',
      avatarAll: '头像：全部',
      onlyNoAvatar: '无头像账号',
      withAvatarOnly: '有头像账号',
      storyAll: '快拍动态：全部',
      activeStoryOnly: '24h 内有快拍',
      noStoryOnly: '近期无快拍',
      hideFavorites: '隐藏特别关注',
      onlyNoFullName: '未填写昵称',
      sortIgRecent: '排序：默认最新',
      sortIgOldest: '排序：最早优先',
      sortUserAsc: '@用户名 (A → Z)',
      sortUserDesc: '@用户名 (Z → A)',
      sortNameAsc: '昵称 (A → Z)',
      resetFilters: '重置筛选',
      selectVisible: '全选当前列表',
      clearSelection: '取消选择',
      protectSelected: '加入保护',
      unprotectSelected: '移出保护',
      copyUsernames: '复制 @',
      copiedToast: '用户名列表已复制到剪贴板。',
    },
    badges: {
      verified: '已认证',
      private: '私密',
      favorite: '特别关注',
      noAvatar: '无头像',
      activeStory: '有快拍',
      protected: '受保护',
    },
    rowActions: {
      protect: '保护',
      unprotect: '已保护',
      openProfile: '打开主页',
      undoFollow: '重新关注',
    },
    queue: {
      selectedCountLabel: (n) => `已选 ${n} 个账号`,
      unfollowSelected: (n) => `批量取消关注 (${n})`,
      removeFollowersSelected: (n) => `批量移除粉丝 (${n})`,
      followBackSelected: (n) => `批量回关 (${n})`,
      confirmUnfollowTitle: '确认启动渐进式取消关注队列',
      confirmRemoveFollowerTitle: '确认启动渐进式移除粉丝队列',
      confirmBody: (n, mode, dryRun) =>
        dryRun
          ? `模拟模式已开启：将演示处理 ${n} 个账号，不会向 Instagram 发送真实修改请求。`
          : `将按渐进安全节奏（${mode}）依次处理 ${n} 个账号，并在批次间自动休息以防限流。`,
      startConfirm: '启动安全队列',
      cancel: '取消',
      running: '安全队列执行中',
      paused: '队列已暂停',
      cooldown: '批次防限流休息中',
      circuitBroken: '已触发防封熔断保护',
      completed: '队列安全执行完毕',
      nextIn: (sec) => `${sec} 秒后下一项`,
      progress: (done, total, ok, err) => `${done}/${total} · 成功 ${ok} · 失败 ${err}`,
      pauseBtn: '暂停',
      resumeBtn: '继续',
      stopBtn: '终止',
      minimizeBtn: '最小化',
      expandBtn: '展开面板',
      dryRunTag: '模拟运行',
    },
    settings: {
      scanSectionTitle: '列表分页扫描节奏',
      scanSectionDesc: '控制读取关注与粉丝分页时的请求间隔与自动缓冲休息。',
      presetLabel: '批量移除队列节奏',
      presetDesc: '非线性随机间隔与批次休息可模拟真实人类操作，降低账号受限概率。',
      conservative: '保守安全（8.5s–16.5s + 每 25 个休息）— 推荐',
      balanced: '均衡模式（5s–10s + 每 35 个休息）',
      custom: '自定义参数',
      minDelay: '最小间隔 (毫秒)',
      maxDelay: '最大间隔 (毫秒)',
      batchSize: '每批处理数量',
      batchPause: '批次休息时长 (秒)',
      autoShieldsTitle: '自动保护规则',
      autoShieldsDesc: '在每次执行队列动作前自动校验。',
      protectVerifiedLabel: '批量取关时自动跳过蓝标认证账号',
      protectVerifiedDesc: '避免误取关创作者、名人或品牌官方号。',
      protectFavoritesLabel: '自动保护“特别关注”账号',
      protectFavoritesDesc: '在 Instagram 标星的特别关注账号绝不会被取消关注。',
      dryRunLabel: '模拟运行模式 (Dry run)',
      dryRunDesc: '完整演示队列流程并记录日志，但不修改真实账号关系。',
      privacyTitle: '隐私、条款与开源说明',
      privacyBody: '100% 本地浏览器运行，绝不收集或外传任何个人数据与会话凭证。',
      reviewTermsBtn: '查看使用条款与隐私政策',
    },
    coffee: {
      button: 'Buy me a coffee',
      bannerTitle: (n) => `已安全处理 ${n} 个账号关系。`,
      bannerBody:
        'Insta Unfollow 完全免费且开源。如果它为您节省了宝贵时间，欢迎请开发者 Diego Oris 喝杯咖啡。',
      dismiss: '30 天内不再提示',
    },
    popup: {
      openStudio: '在 Instagram 中打开完整面板',
      goToInstagram: '前往 Instagram 网页版',
      lastScan: '最近一次本地检测',
      noScanYet: '当前账号暂无本地检测记录。',
      activeQueue: '进行中的安全队列',
    },
    history: {
      emptyTitle: '暂无操作记录',
      emptyBody: '每次取消关注、移除粉丝或模拟运行都会在此记录详细时间。',
      actionUnfollow: '已取关',
      actionRemoveFollower: '已移除粉丝',
      actionFollow: '已关注',
    },
    footer: {
      credit: '由 Diego Oris 创建与开发',
      source: '开源协议 (GPL-3.0)',
    },
  },

  ru: {
    brand: 'Insta Unfollow',
    subtitle: 'Безопасный локальный менеджер подписок',
    onboarding: {
      welcomeTitle: 'Добро пожаловать в Insta Unfollow',
      welcomeLead:
        'Бесплатное расширение с открытым кодом для постепенной проверки невзаимных подписок, умной фильтрации и безопасной массовой отписки или удаления подписчиков прямо в браузере.',
      termsTab: 'Условия использования',
      privacyTab: 'Политика конфиденциальности',
      termsPoints: [
        'Независимый проект, созданный и разработанный Diego Oris (diegooris.ch), не связанный с Meta Platforms или Instagram.',
        'Все проверки и действия запускаются исключительно вами с постепенными паузами для соблюдения лимитов платформы.',
        'Частые запросы могут вызвать временные ограничения Instagram (Rate Limit); используйте рекомендуемый плавный режим и останавливайте очередь при предупреждениях.',
        'Распространяется бесплатно по лицензии GNU GPL-3.0 без каких-либо гарантий.',
      ],
      privacyPoints: [
        '100% локальная работа: пароли, cookie, токены сессии и списки аккаунтов никогда не покидают ваш браузер.',
        'Расширение определяет только текущую авторизованную сессию на вкладке www.instagram.com.',
        'Снимки списков, защищённые аккаунты (Whitelist) и журнал действий хранятся только в локальной базе IndexedDB вашего устройства.',
        'Никакой рекламы, трекеров аналитики и внешнего удалённого кода.',
      ],
      agreeLabel: 'Я прочитал(а) и принимаю Условия использования и Политику конфиденциальности.',
      continueBtn: 'Принять и продолжить',
      stepTerms: 'Условия приняты',
      stepOnIg: 'Открыт Instagram',
      stepLoggedIn: 'Вход выполнен',
      stepReady: 'Проверка доступна',
      notOnIgTitle: 'Откройте Instagram для продолжения',
      notOnIgBody:
        'Условия приняты. Перейдите на www.instagram.com, чтобы расширение могло безопасно проверить активную сессию.',
      openIgBtn: 'Открыть Instagram сейчас',
      notLoggedTitle: 'Instagram открыт · Войдите в аккаунт',
      notLoggedBody:
        'Вы находитесь на www.instagram.com, но активная сессия ещё не обнаружена. Войдите в свой аккаунт — доступ к проверке откроется автоматически.',
      recheckLoginBtn: 'Проверить вход снова',
      readyBadge: 'Сессия подтверждена',
    },
    scan: {
      gradualMode: 'Плавная проверка без лимитов (рекомендуется)',
      standardMode: 'Стандартная проверка',
      scanGradualBtn: 'Начать безопасную проверку',
      rescanBtn: 'Новая плавная проверка',
      cancelScan: 'Остановить чтение',
      importJsonBtn: 'Импорт JSON',
      scanningFollowers: (n, p) => `Плавное чтение подписчиков · ${n} акк. (стр. ${p})`,
      scanningFollowing: (n, p) => `Плавное чтение подписок · ${n} акк. (стр. ${p})`,
      scanningCooldown: (sec, n) => `Пауза защиты от rate-limit (${sec} с) · прочитано ${n} акк.`,
      savePartialBtn: 'Использовать прочитанное',
      emptyScanTitle: 'Сессия проверена и готова к работе',
      emptyScanBody:
        'Запустите плавную безопасную проверку (с автоматическими передышками между страницами для защиты от лимитов) или импортируйте официальные JSON-файлы Instagram.',
      lostSinceLast: (n) => `−${n} отписались с прошлой проверки`,
    },
    tabs: {
      non_followers: 'Не подписаны в ответ',
      followers: 'Подписчики',
      fans: 'Фанаты',
      mutuals: 'Взаимные',
      whitelisted: 'Защищённые',
      lost_followers: 'Недавно отписались',
      pending_requests: 'Ожидающие запросы',
      history: 'Журнал',
      settings: 'Безопасность',
    },
    metrics: {
      following: 'Подписки',
      followers: 'Подписчики',
      mutuals: 'Взаимные',
      nonFollowers: 'Невзаимные',
      fans: 'Только на вас',
      whitelisted: 'Под защитой',
      actions24h: 'Действий (24ч)',
    },
    filters: {
      searchPlaceholder: 'Поиск по @username, имени или ID...',
      verifiedAll: 'Верификация: все',
      hideVerified: 'Скрыть верифицированные',
      onlyVerified: 'Только верифицированные',
      privacyAll: 'Приватность: все',
      publicOnly: 'Только открытые',
      privateOnly: 'Только закрытые',
      avatarAll: 'Фото: все',
      onlyNoAvatar: 'Без фото профиля',
      withAvatarOnly: 'С фото профиля',
      storyAll: 'Stories: все',
      activeStoryOnly: 'Есть Story (24ч)',
      noStoryOnly: 'Без новых Stories',
      hideFavorites: 'Скрыть избранные',
      onlyNoFullName: 'Без имени профиля',
      sortIgRecent: 'Порядок: сначала новые',
      sortIgOldest: 'Порядок: сначала старые',
      sortUserAsc: '@username (A → Z)',
      sortUserDesc: '@username (Z → A)',
      sortNameAsc: 'Имя (A → Z)',
      resetFilters: 'Сбросить фильтры',
      selectVisible: 'Выбрать видимые',
      clearSelection: 'Снять выделение',
      protectSelected: 'Защитить выбранные',
      unprotectSelected: 'Снять защиту',
      copyUsernames: 'Копировать @',
      copiedToast: 'Список скопирован в буфер обмена.',
    },
    badges: {
      verified: 'Проверен',
      private: 'Закрытый',
      favorite: 'Избранный',
      noAvatar: 'Без фото',
      activeStory: 'Story 24ч',
      protected: 'Под защитой',
    },
    rowActions: {
      protect: 'Защитить',
      unprotect: 'Под защитой',
      openProfile: 'Профиль',
      undoFollow: 'Подписаться снова',
    },
    queue: {
      selectedCountLabel: (n) => `Выбрано: ${n}`,
      unfollowSelected: (n) => `Отписаться (${n})`,
      removeFollowersSelected: (n) => `Удалить подписчиков (${n})`,
      followBackSelected: (n) => `Подписаться (${n})`,
      confirmUnfollowTitle: 'Подтвердите плавную очередь отписки',
      confirmRemoveFollowerTitle: 'Подтвердите плавное удаление подписчиков',
      confirmBody: (n, mode, dryRun) =>
        dryRun
          ? `Режим симуляции: ${n} аккаунтов будут проверены без отправки изменений в Instagram.`
          : `${n} аккаунтов будут обработаны постепенно (${mode}) с паузами для защиты от блокировок.`,
      startConfirm: 'Запустить очередь',
      cancel: 'Отмена',
      running: 'Выполняется безопасная очередь',
      paused: 'Очередь на паузе',
      cooldown: 'Профилактическая пауза между пачками',
      circuitBroken: 'Сработала защита от лимитов',
      completed: 'Очередь безопасно завершена',
      nextIn: (sec) => `След. через ${sec} с`,
      progress: (done, total, ok, err) => `${done}/${total} · успешно ${ok} · ошибок ${err}`,
      pauseBtn: 'Пауза',
      resumeBtn: 'Продолжить',
      stopBtn: 'Стоп',
      minimizeBtn: 'Свернуть',
      expandBtn: 'Открыть панель',
      dryRunTag: 'Симуляция',
    },
    settings: {
      scanSectionTitle: 'Скорость чтения списков (Scan)',
      scanSectionDesc: 'Регулирует задержки между страницами и автоматические передышки при чтении списков.',
      presetLabel: 'Ритм очереди удаления / отписки',
      presetDesc: 'Случайные задержки и паузы между пачками имитируют действия человека и берегут аккаунт.',
      conservative: 'Бережный (8,5–16,5 с + пауза каждые 25) — Рекомендуется',
      balanced: 'Умеренный (5–10 с + пауза каждые 35)',
      custom: 'Свои настройки',
      minDelay: 'Мин. задержка (мс)',
      maxDelay: 'Макс. задержка (мс)',
      batchSize: 'Аккаунтов в пачке до паузы',
      batchPause: 'Пауза между пачками (сек)',
      autoShieldsTitle: 'Автоматическая защита',
      autoShieldsDesc: 'Проверяется перед каждым действием очереди.',
      protectVerifiedLabel: 'Пропускать верифицированные аккаунты при массовой отписке',
      protectVerifiedDesc: 'Помогает случайно не отписаться от авторов, музыкантов и брендов.',
      protectFavoritesLabel: 'Автоматически защищать Избранное',
      protectFavoritesDesc: 'Аккаунты из списка избранных Instagram никогда не будут удалены.',
      dryRunLabel: 'Режим симуляции (Dry run)',
      dryRunDesc: 'Тестирует очередь и пишет лог без реальных изменений в аккаунте.',
      privacyTitle: 'Приватность, условия и открытый код',
      privacyBody: '100% локально в вашем браузере. Никакие данные или токены никуда не передаются.',
      reviewTermsBtn: 'Открыть Условия и Политику конфиденциальности',
    },
    coffee: {
      button: 'Buy me a coffee',
      bannerTitle: (n) => `Безопасно обработано аккаунтов: ${n}.`,
      bannerBody:
        'Insta Unfollow полностью бесплатен и открыт. Если расширение сэкономило вам время, поддержите автора Diego Oris чашкой кофе.',
      dismiss: 'Скрыть на 30 дней',
    },
    popup: {
      openStudio: 'Открыть полную панель в Instagram',
      goToInstagram: 'Перейти в Instagram Web',
      lastScan: 'Последняя сохранённая проверка',
      noScanYet: 'Для этого аккаунта ещё нет сохранённых проверок.',
      activeQueue: 'Активная плавная очередь',
    },
    history: {
      emptyTitle: 'Журнал пока пуст',
      emptyBody: 'Каждая отписка, удаление подписчика или симуляция появится здесь с точным временем.',
      actionUnfollow: 'Отписка',
      actionRemoveFollower: 'Подписчик удалён',
      actionFollow: 'Подписка',
    },
    footer: {
      credit: 'Создано и разработано Diego Oris',
      source: 'Открытый код (GPL-3.0)',
    },
  },
};
