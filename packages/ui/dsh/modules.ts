// createPartSignature 对既有组件结构和状态的核对结果。编译类名从使用方自己的构建取得。
function sheet(owner: string, path: string, parts: Record<string, string | string[]>) {
  return { package: owner.startsWith('@') ? owner : `@deepseek-ai/dsh-client-ui-${owner}`, file: `${path}.module.css`, parts }
}

export const modules = {
  InputBar: sheet('conversation', 'src/client/skeleton/InputBar', {
    card: 'ZellptDzdEbhFPdhoofH1E',
    cardWorkspaceTrigger: '3finJqNTOh3QX4xuEpW2wJ',
    row: 'OFa1u3gVAWGyjjWkbTXFr2',
    primary: 'f83ObGeQzp6HmFe2GiksD_',
    add: 'rr1JTfVvIRs717AzUlmW_h',
    select: 't4Eg4M5Q5I-d182J4QIZUc',
    notice: 'XoBkm5-o0dPg79zcsDVsOX',
    scroll: '24N1Eb3nX3s59Mf24ca6RE'
  }),
  PermissionSelect: sheet('permission-presets', 'src/client/PermissionSelect', {
    trigger: 'OGnFgOubtl3Oy95wXxgzfd',
    chevronOpen: 'FpBLgMT72dWH407rgl20bM',
    triggerIcon: '0y4z4WrawzRTpGtTtJMbBt'
  }),
  AgentPresetComposerSeat: sheet('agent-preset', 'src/client/AgentPresetComposerSeat', { seat: 'jB4shr8F4XGeMENmxXs88T' }),
  ModelSelect: sheet('model-selection', 'src/client/ModelSelect', {
    trigger: 'zcOrMEm35-UQhN6SHdcdEL',
    triggerLabel: 'fDg-gG3MITGdg98784-JhQ',
    triggerEffort: '7JkkQDVVP1CzPNqhnJe0BY',
    cellValue: 'T20PDsvHoOFdYGRT0iF2PB',
    cell: 'uafIgRVZ99SwN9Ubm9NIy7',
    option: 'hDdZb1JYVulqLMgygprEX2',
    optionActive: 'Z64f38GKq-xAIi-sAlbyU4',
    modelOption: 'iMDwvhcq9Q3QSY1RQh9TMh',
    check: 'jr_osOC7nZfl-7jhi9cMfq',
    searchRow: 'UuAJDgJ5h7g8cprycHl3uH',
    searchClear: 'yJco789wNx-nLPPViQ_qBV',
    groups: 'wCSYpYSE_kCVf8hH2iQvF8'
  }),
  AttachmentRail: sheet('attachment', 'src/AttachmentRail', {
    root: 'K4lv5rR7vDEyBir_u7EuMu',
    rail: 'PSDziEx0j01bNWv035gabl',
    arrow: 'GQxIHi3yiPxJcfC5lDjmqg'
  }),
  FileCard: sheet('attachment', 'src/FileCard', {
    card: 'cJWS9o2f_M2uSRrSyqAz_r',
    failed: 'MpioU9wAm2U1fjeB161ZEG',
    progressTrack: 'gw7EJrweZXgWl4qf3EkJx4',
    progressBar: 'jvjpK_82sAF00pjj8mpk-d',
    remove: 'ZDAoihwcpN0rx9gx6iHZJy',
    removeFailed: 'So2uiF9DzZyoOmjMBRvvBx'
  }),
  ComposerAttachments: sheet('attachment', 'src/client/ComposerAttachments', {
    imageItem: 'ahEdTrE5ykAgz0jJK-Pnxn',
    thumbnail: 'D37e49f4Rhm5QrNC6X_C32',
    thumbnailFailed: 'ihVgTN4uiETHY4j9mBOWFF',
    thumbnailRefused: 'usreGTiJOgVa3D-EWUqrYu',
    progressTrack: 'a6_9k3CYIVOh0onI1iXS1U',
    progressBar: '6gsuMbELH85zOGdl5qeIKr',
    remove: 'aNGyffP3Kub5hEpSTII2eL'
  }),
  QueueDock: sheet('conversation', 'src/client/queue/QueueDock', {
    panel: '099garogYk1or9s0LuPaWf',
    header: 'JbbatDT8Q85nL9S12_sEm3',
    list: 'f98w9ZFQfV0lkQ7PWy207_',
    row: 'ZvrAjU4WA-nS7q9EaXXmko',
    actions: 'a8gGIa9PsxmXD_Z0GrA0BS',
    action: 'nmlWiS76giv9pJO0j3R9Xv'
  }),
  ContextMeter: sheet('conversation', 'src/client/skeleton/ContextMeter', {
    trigger: 'g2rADQlNGL_HWB2jVUWk0a',
    fill: '99TliU1u1e0NXsGqXIaCUa',
    track: 'OdhS0JT9y-QNco8Db9Gd_3',
    panel: 'VubKc4Kz0Hq8Gy3-LK6gXn',
    colorSystem: 'w4MvtcldaJgv68Dm0h4-Qq',
    colorTools: '9ZuCCbPcJJevOLXoGVMEa5',
    colorMessages: 'jilMs7Ibf84NjWAsfK-kXE'
  }),
  PluginManagerPage: sheet('plugin-manager', 'src/client/PluginManagerPage', {
    addGroup: 'kSkW3org5j6cmhwl0_-nYB',
    addPrimary: '-86WLj5lXmkBdgsiKSOOVy',
    addMore: 'y_7-fprXmxseRXRnje5W7W',
    card: 'GSdRPUaXtHjdbqKQwdYOMr',
    rows: 'NV_vKtcHKcZYnYidQqg0NU',
    row: 'dtWA0eVlwnnF_Ln0yd01sb',
    rowFailure: 'B0ChWYuD09a1F5tpldK7hR',
    toolbar: 'ifJF_PpyLwAShpk3Gvh9P0',
    skeletonFill: '9vkem19-TFxIw8MvpfGfKD',
    dangerButton: 'G3RnEqlsLLu6cjISJjGiDb',
    danger: 'aAyt40o3zWcTf-kONUqbRt'
  }),
  Button: sheet('primitives', 'src/client/Button', {
    button: 'nqQvimeIDqhtphOWEfRoO_',
    primary: 'DEsOqufj-NmPZOZt-OH-x9',
    ghost: '7iavIVVv-rTqAf6Jxovq0L',
    outline: 'DYAU-Se5_h_dYJLGOdU9-z',
    toolbar: 'e3eIs3mU-QF52BXe3ppoQ3',
    icon: 'oMoVvfZUfAinkRRawWpvzc'
  }),
  ModelsSection: sheet('settings-models', 'src/client/ModelsSection', {
    editorActions: 'zh06vTAxF0ynf_mOqcVYQM',
    primaryButton: 'zj1l1oQXvxhGe8F3Uq5CS8',
    secondaryButton: 'Tt0ZvUyPRIgi6kFsYip7Pl',
    dangerButton: 'CPh1CS70tCzpYDMy6T1MUT',
    addButton: '0oG06ZFmq5h78CzDwktpnF',
    iconButton: 'dPX-5G_LeCUe1cfviE8Lil',
    iconButtonDanger: 'NK9MDon_2224IKqb0A977h',
    keyInput: 'qUAr_LkfRA-Tczdf0mgjL5',
    keyToggle: 'EAGNfTjzedJOfTtyUJTxeY',
    foldToggle: '9Ym4umTdr0xcM-zovOe846',
    input: '-19ivqQHYD4WqV185coKcI',
    error: '2saYKG_D2hq48wZTmfqrXq'
  }),
  SettingsForm: sheet('primitives', 'src/client/settings-form/SettingsForm', {
    footer: 'lnh6ib32gaRzW4lSBJ16Ze',
    save: '3sBqtFvQZTcKH7g5462DW4',
    form: 'TGXmlWgm4eIZV6U-xkzWV6',
    failed: 'Q76XvB9-IvmbGxDLG0MKwK'
  }),
  InspectButton: sheet('primitives', 'src/client/InspectButton', { button: 'SXrqQsA41pYvVpGz0D4nLT' }),
  CodeCard: sheet('primitives', 'src/client/CodeCard', {
    actions: 'o-vLRXVjdm2NMX5NMPz0Nv',
    action: 'mrCcSRpEjji099QzvST2_3',
    card: '9e59yd7KQtCEme_E3j5YoD',
    header: 'MilcBCtG-RjV1He70hV_Qs'
  }),
  MarkdownText: sheet('primitives', 'src/client/markdown/MarkdownText', { markdown: '7vukt75KSX00HbJ747Cn86', tableScroll: 'gWKLB58IqjrnhT4NdFudHy' }),
  WebBlock: sheet('primitives', 'src/client/WebBlock', { block: 'tqmiAnzCsCFkwJhq6kBV6h', sourceLink: '9sdjf_WaiRvbNRcQl83Cy6' }),
  Input: sheet('primitives', 'src/client/Input', { wrap: 'HPjc8AOFv2Clm3wY1FkGyn', input: 'xybjoDmTS7dfeU_Tl1sdgs', icon: '7ul4Wk4HUVvfw086RLCHC2' }),
  SearchField: sheet('primitives', 'src/client/SearchField', {
    field: 'DE1htFRSRJ10EA9F8YrzX8',
    input: 'GpHKZEjXEo2vOtOlK5wZnG',
    leading: 'rawKNLgDcB2HdcqVAZF-zj',
    clear: 'qeZfg3AhjZKdkXyEpiOMZ3'
  }),
  InlineEditor: sheet('primitives', 'src/client/InlineEditor', { editor: 'T71qR3gZTvQ8blj44Rg1ik' }),
  fields: sheet('primitives', 'src/client/settings-form/fields', {
    field: 'k5yQ585r5uOEnw3SUQL71G',
    input: '80O5igex9s1KxVOrYITjvu',
    head: 'RiaALcJJIVGwid_cfmexi0',
    helpButton: '20kqeAsWV9122qAXGwp7eb',
    invalid: 'xmsx6ReH-JWbEpq3EmSDmd'
  }),
  Checkbox: sheet('primitives', 'src/client/Checkbox', {
    checkbox: 'TZhApSzoXrn2dXMG73xoe0',
    control: 'YM55ztEXKjP4OjfRFc7bYs',
    mark: 'sBDRh78naUMall-wAqQrFY',
    dash: 'PtMCdbDX08CCVY6H69Cpd9'
  }),
  Switch: sheet('primitives', 'src/client/Switch', { switch: 'PibFS4zHxrlcCoHKzpf_z4', thumb: 'YIH9qE6MLgxHDFUil7bowl' }),
  SegmentedControl: sheet('primitives', 'src/client/SegmentedControl', {
    control: 'AufdR44fYUbJtMz4DErweB',
    indicator: 'CidrC5cbjt35iBKvCqMjL7',
    tab: 'M7ixs6NyeFc4r0TtLnj_Pt'
  }),
  AppearanceRow: sheet('theme', 'src/client/AppearanceRow', { themeCube: 'tyAARVjT_2roNKClDcfrB2' }),
  Pill: sheet('primitives', 'src/client/Pill', { pill: 'h8JLn0Mbk0ne963Pk_Rp2z', interactive: 'Fe75_Y7uxtYxH0nAnRbKyL', active: 'ZzrAOVjKYftrHOZemMI_8t' }),
  FeedbackDialog: sheet('message-feedback', 'src/client/FeedbackDialog', { categories: '5pb96HNEWrFMcp7xvArLpk', chip: 'uDo9y3EF4UDiLgMXYQHuJD' }),
  SegmentedTabs: sheet('primitives', 'src/client/SegmentedTabs', {
    tabs: 'JolYoNz6sRaBStSiMxJgWL',
    indicator: '7ztPvNPQxrJz0du5d91ttW',
    tab: 'MPIi8vyymjRmjI8903Nro6'
  }),
  SettingsRoot: sheet('settings-general', 'src/client/SettingsRoot', {
    overlay: 'FZUQVQnSmTZWVJ6NhQYWug',
    panel: '0ZGStp3wqYmlCsnmN3r6ED',
    mask: '6zxhEJxJGifb5FA4aK1uOx',
    close: 'YovfJq9iOMuzEJ0IbrWjPv',
    navList: 'QMWNrFZHOUWgXw1m35zoHw',
    navCell: 'HW2-GJOUMQQ9r_IvD8oM13'
  }),
  AccountMenu: sheet('settings-account', 'src/client/AccountMenu', { root: 'NVHZF9D1PoPz3ddTd0g9JQ', trigger: 'O8UcGdvz_JXhFporPy5Mln' }),
  SidebarRoot: sheet('sidebar', 'src/client/SidebarRoot', {
    newSession: '8IccjGjrdEXeHUgGaqrr-d',
    newSessionRow: 'OjrVQjqRjxT3KbddxDWvO9',
    panelEntry: '4RiIcW8VX4_r5GuI18RCNU',
    panelRow: 'U9GEmGryZ_rDzg4absgYdP',
    panelEntryActive: 'eh_OFSBfEcMzCeGJ67_cwb',
    root: 'sNBemSLJF80mITnErKHpCV',
    logoRow: 'NAtV_gSDAOub1j5UhwkA5F',
    collapsed: 'f5s6DDLTc5DWl-avlq-P43'
  }),
  FileTree: sheet('sidebar-files', 'src/client/FileTree', {
    row: 'RsiPA-1HIR4k2I8kmFE6Q-',
    inactive: 'dFfh73hL_VI1734ewdH5cy',
    current: 'O-JEhVhIWtiFTfHJDGnOT5',
    level: 'PdknfcafCd1yX--aCRQY1V',
    action: 'zEEMCcKqF7Xa7xxEiF4twI',
    name: 'iAcKO1WG5hb278I4JA-ASL'
  }),
  DisclosureRow: sheet('primitives', 'src/client/DisclosureRow', { header: 'lDyrLywbhWu1o2G8pjavlv', row: 'uVGimTa0GN0AkirVYoepnV' }),
  AppFrame: sheet('layout', 'src/client/AppFrame', {
    frame: 'FMqmINKtYZv_iUe7WEJcB3',
    sidebarCol: '-dV458Va_k1flntfz2HLMS',
    mainPanel: 'j_SRI9EYff7B6Zjb4EHKK9',
    handle: 'zlmk46vMXBT_XgFOJ9SHD-',
    drawerMask: 'n93q_7L5TNndQnoCM_Bh0s'
  }),
  ZoomControls: sheet('primitives', 'src/client/ZoomControls', { panel: '6LNhADLmzuKducFNAABwk8' }),
  DropZone: sheet('primitives', 'src/client/DropZone', { zone: 'WtFs8MQOHkgo0pSSxxouvo', card: 'LvTXYYMpPiTJrmJOa7qp7M' }),
  AnimatedRows: sheet('primitives', 'src/client/AnimatedRows', { exits: 'IjXHfKNZBfLEoUgcXpgEYA' }),
  MenuSurface: sheet('primitives', 'src/client/MenuSurface', { surface: 'jfH-KLeSxzeYxYwA2W_SrB', material: 'BwOqViOUhpvbhoKY8nWH7i' }),
  Menu: sheet('primitives', 'src/client/Menu', {
    item: 'hOahakcirYxmouraLSpCDF',
    danger: 'tV1QDcm9m_gX7RDaGILyUs',
    selected: 'bXz6UxlL97PrhJWaQyyyMe',
    selectedFill: '0M44iE7V9jITYdQXR6o8-2',
    check: 's5yn9mIaeuflDa4mGITWxp',
    separator: 'TAwKhk4OUC2EzP6xmBNQAe',
    viewport: 'sFM1lvkmItQgqv9vfyKwAY'
  }),
  MenuView: sheet('input-trigger', 'src/client/MenuView', {
    viewport: '4Heli1r9ZlLKcNsHvepWMd',
    item: '4y4Nq9m8Nuo_zCYnekK4fv',
    groupTitle: 'UzTraZ1CJr-VcJl-u0NqAz',
    sectionTitle: 'C9oxTCRIa9tIrj00xPnLnc',
    crumb: 'y1YlGHGXQ6TG3J75R6QXWB',
    skeletonBar: 'mtD8949FNse52sfMDodA61'
  }),
  PopupSelectView: sheet('commands', 'src/client/PopupSelectView', {
    viewport: '7VchwXu0jEt4Ez-SQNQpoV',
    row: 'TSteb8qCRkdIBw0qpL0EbA',
    check: 'kTwhOp4UQ5gp3ceKG4v5XS',
    search: 'MMm4afzJbrTjecwm8bjgto'
  }),
  MenuGroup: sheet('primitives', 'src/client/MenuGroup', { group: 'v_5gx7APh4ujvW1D47cNL1', heading: 'q-Cpc8oNhX0acxTCncjKqO' }),
  HoverCard: sheet('primitives', 'src/client/HoverCard', { card: '8ABIcGJKTTMmlDl6r1K77Q', surfaceTheme: 'YV75AUIB3EvVaAhdEUuqkr' }),
  Tooltip: sheet('primitives', 'src/client/Tooltip', { bubble: '026bXV1CD0LVsq9hqgFbA5' }),
  Modal: sheet('primitives', 'src/client/Modal', {
    root: 'Hr1fxD4oJr5oov7Zgyro_0',
    dialog: 'fT5Pe4jiUiQLOwnlyA3it-',
    mask: 'matkc6dWt_B5-ImhZla--Q',
    footer: 'sZYdcL_cXMEiMWykOk4Am0',
    header: 'beu6fG2BHsp11PbZACgL4x',
    close: 'acMYSz66IOD7sDSOSyvCF4'
  }),
  ImageLightbox: sheet('primitives', 'src/client/ImageLightbox', { mask: 'NKZ-PP0VV_heISJ0ZPGUOl', close: 'Y7MCgvsASWF4cnrBkopdp0' }),
  Toast: sheet('primitives', 'src/client/Toast', { toast: 'ce1lHH90qQEI8nJEjVUeYl' }),
  LoadingIndicator: sheet('sidebar-documentpreview', 'src/client/LoadingIndicator', { loading: 'GKN6tIkVKKkvRCSi5oxy6p' }),
  TextShimmer: sheet('primitives', 'src/client/TextShimmer', { sweep: 'FM6vOovJ8TZpxCBZMbKR_7' }),
  Tag: sheet('primitives', 'src/client/Tag', { tag: 'tAu3fYHbqHNG7UjOEa1RYW' }),
  StateDot: sheet('primitives', 'src/client/StateDot', { dot: 's25fCvQMA2jPIBXIbZTM26', spinner: 'jDkfZ8jCJzFJMjGOxJgSrF', step: 'MiuHTLYElfonH4qwD5tMPr' }),
  ConnectionIndicator: sheet('primitives', 'src/client/ConnectionIndicator', { indicator: 'iydVJZXdIwnTaZiCAaSsO8' }),
  AccountAvatar: sheet('settings-account', 'src/client/AccountAvatar', { image: 'SvRZA2y9ZXhXJFuL-Pmo9p' }),
  FileTypeIcon: sheet('primitives', 'src/client/FileTypeIcon', { icon: 'olSJDxSYxtGCmUyPBJ08t9' }),
  PathLabel: sheet('primitives', 'src/client/PathLabel', { path: '9yQxlsMCsbLydPpgUBuxQ1', name: '6M__Y6rAamdtnnB7lEtdjB' }),
  ShortcutKeys: sheet('primitives', 'src/client/ShortcutKeys', { key: 'DhhZDLXTwyOuMnOEYqAqU5' }),
  QuotePreview: sheet('primitives', 'src/client/QuotePreview', { quote: 'BUmXx4iFKGqBCjF6V3JihA' }),
  CommandText: sheet('primitives', 'src/client/CommandText', { text: 'B0qUz3YYwxBAHotD71JpsE' }),
  TerminalBlock: sheet('primitives', 'src/client/TerminalBlock', { block: 'pgC5bD2qJ6SfznvQyF-yYu' }),
  JsonTree: sheet('primitives', 'src/client/JsonTree', { root: 'hPOTw-b58v5UGm-GQD5NKu' }),
  ImagePreview: sheet('primitives', 'src/client/ImagePreview', { frame: '4Xu3xxFk5uml4nt0GPY-RB' }),
  Marquee: sheet('primitives', 'src/client/Marquee', { text: 'rl8g6HfFwS_n0MPPDtxTv3' }),
  Rows: sheet('workspace', 'src/client/rows/Rows', {
    sessionRow: 'ea-ivtA2Tzqq77WShgRHZR',
    projectRow: 'skgicZ8Q-ZHmtLng9kky8A',
    renameInput: 'M0aygQWKoNm9xyL7nfAXK9',
    iconButton: '1QTZzNcYRSyDCURcbaedDu'
  }),
  SessionPanel: sheet('session-panel', 'src/client/SessionPanel', { panel: '4xpUZMBrvitPJnLKf2ZnFV', head: 'D20Znk2WBOpEft7ucHHjVD' }),
  dockkit: sheet('dockkit', 'src/client/components/dockkit', {
    pane: '_jP7t3orPhAn-CoROvERV0',
    tabStrip: 'l-ouJfhczYapfQ3qzUQHuf',
    floatHeader: 'eEkyzrKIuzN5qt0-fBocxQ',
    floatTitle: 'BucKhjx7ngiL5KbuL1FRoR',
    dockHint: 'X3CF6ttH0vhOcG309eSuRx',
    dockHintCard: 'jaCb2FB-bPxoCoSXMCipCZ',
    tab: 'ZCjJY6fAj56kcV4wdrlBVy',
    tabActive: 'Ah9eDWBj5B6tsR7_bWorY-',
    iconButton: 'of8LUnw7xVyspFX5aXmajT'
  }),
  UserMessageBubble: sheet('primitives', 'src/client/UserMessageBubble', { bubble: 'mXL9z4Be-afINgbKti7nmB' }),
  MessageItem: sheet('chat', 'src/client/chat/MessageItem', { userRow: 'eEmbG1OnpoTKKtkJ30eFCA' }),
  TurnNavigator: sheet('chat', 'src/client/chat/TurnNavigator', { mark: 'fdqAci02pgQWtoQpAQdh_M' }),
  ReasoningRow: sheet('chat', 'src/client/chat/ReasoningRow', { root: 't0lxHMoNUDJXEfkobvfHmi', title: 'IxEFziOQ7Z76lOYkTNHNV7' }),
  TurnProcessNodeView: sheet('chat', 'src/client/chat/TurnProcessNodeView', { root: 'USkLT0CJaBi7y5aYaE9W1P' }),
  ToolCallTree: sheet('tool', 'src/client/tool/ToolCallTree', { nested: 'kc0w7q5Qp_MeU63qf2ez4e' }),
  ToolRow: sheet('tool', 'src/client/tool/components/ToolRow', { root: 'L_wTTj-M0um7fIvxJDkCTk', title: 'pHl02MdAcfdr85KR4ymtHk' }),
  QuestionComposer: sheet('user-questions', 'src/client/QuestionComposer', {
    frame: '4Xu3xxFk5uml4nt0GPY-RB',
    progress: 'GqDO8Zqrjhg6mdJEQOL18V',
    optionRow: 'NbmwHblq0IeQJgHGTJptL8',
    optionSelected: 'AZ8u__ZAPrP2Lvcgb35au9',
    optionLabel: 'dcsAoNEL9n55yrUL0ev5tf',
    option: 'm-NskPMh33K_FrevwZc3jQ',
    number: 'I7eERAK0S0RwlTb1N-10YK',
    customRow: '4LrjymratMxe3aqvvJs9ol',
    checkbox: 'aUjRPC95bPgFRNhIDdPKBN',
    checkboxChecked: 'UqCd9R_W2AVfMO3uStRacn',
    customBlock: 'VK7NhyrpobJCO3EFsvgpB8',
    fieldInput: 'SFAOa1k6iCldWiz-WcT_PD'
  }),
  QuestionReplyView: sheet('user-questions', 'src/client/QuestionReplyView', { answer: 'E8AdNOOBDE32kmHPbNWohp' }),
  ApprovalPanel: sheet('approval', 'src/client/ApprovalPanel', {
    subject: 'yS_jAl7j3tmmBGJoFNxDGN',
    command: 'VTkx12GMyznQkkE8RRk_49',
    // rc.3 仅为倒计时增加等宽数字，拒绝操作的排除条件仍须精确命中。
    reject: ['toeeXVzW1zTGzr4OjbO-KF', 'FQ0_TYlVykA-bW6znyBN3O']
  }),
  TrajectoryTable: sheet('trajectory', 'src/client/TrajectoryTable', {
    turnLabel: '9IeI7FTUOcXgyHhWk054UD',
    turnLabelActive: 'RmbyX1PV1KyRGpwm4Gvlj_',
    selectionRail: 'zinQxUHzdNy4KbcJaypl0B'
  }),
  TrajectoryTimeline: sheet('trajectory', 'src/client/TrajectoryTimeline', { selection: 'EVYoH4Vfwcltrh28_Jbizm' }),
  TrajectoryToolbar: sheet('trajectory', 'src/client/TrajectoryToolbar', { root: 'GQYlkMrKZOnhlvZQXycGW8', actions: '4-3jSmBUH3NCUB7CNJOCIT' }),
  DiffBlock: sheet('primitives', 'src/client/DiffBlock', { line: 'noA_WTSeOys5AkjBLWEjKq', add: 'bl3TkV3UiALKDZM5bb2yhP', del: 'XCv0USJwlkoISBKcYF-Y2E' }),
  FileDiff: sheet('deliverables', 'src/client/FileDiff', {
    add: 'O4K7tNWM1PWyUGiESiX51T',
    empty: 'ABbNTOJ6RmZaVuQ95-dkaO',
    del: 'LlEF7WXm3QeGNtMghrJyD6',
    context: 'tZFYP-0uKdyQ_WZ2n55g-i',
    number: '8dn6VhmK464YjFjhoooe3e'
  }),
  TextPreview: sheet('sidebar-documentpreview', 'src/client/TextPreview', { preview: 'AcVmM-R0VPha2b0sQJsfuR', header: '8dMMTXeQTxYsKmZzCY-1bi' }),
  ZoomViewport: sheet('sidebar-documentpreview', 'src/client/zoom/ZoomViewport', { frame: 'qZtPAJQp8VyUw86fhcL49W' }),
  Browser: sheet('sidebar-browser', 'src/client/view/Browser', {
    addressBox: 'fVIwJIl6FxqiVLQaTKDuWO',
    toolbar: 'I42m40KGqe2c_fDxNvO4e-',
    tool: 'Nfp1r-4CPn3hBYKVaXysIF'
  }),
  terminal: sheet('sidebar-terminal', 'src/client/terminal', { root: 'nHYmMNC2vq4HTcGUQ64IEo', status: 'nEwpCCEpO3fOTl9BGwshz4' }),
  DatePicker: sheet('schedule', 'src/client/DatePicker', { calendar: 'joJ9x2B12vULx86b32Fbmv', cell: 'UC_Yjnv3idQXe402YTzovM', nav: 'XYoEhYqj8sxxRN0IouT7s4' }),
  ClockPicker: sheet('schedule', 'src/client/ClockPicker', { column: '1lhf80DnPiFRovWQfnkglz', option: 'erfdd909c_IHtSjoBjsTa6' }),
  SecretText: sheet('secret-mask', 'src/client/SecretText', {
    secret: 'TYz2i86Na8pWjkHlJNWJZr',
    mask: '6zxhEJxJGifb5FA4aK1uOx',
    toggle: 'HHPHw2vMdnDbRQ0IWYWkM4'
  }),
  VoiceInput: sheet('@deepseek-ai/dsh-experimental-client-ui-voice-input', 'src/client/VoiceInput', {
    waveform: '64rCj3rsatFYYO-xGLavcw',
    activityMessage: '8fH7JMQg81Bsl9ndULD3JM'
  }),
  CustomServers: sheet('connectors', 'src/client/CustomServers', { dangerButton: 'ZY5hm2w6WGjdjUK1z8rI0h' })
}
export type Module = keyof typeof modules
export type ModuleRef = (typeof modules)[Module]
