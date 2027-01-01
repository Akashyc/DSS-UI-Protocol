// createPartSignature 对既有组件结构和状态的核对结果。编译类名从使用方自己的构建取得。
function sheet(owner: string, path: string, parts: Record<string, string | string[]>) {
  return { package: owner.startsWith('@') ? owner : `@deepseek-ai/dsh-client-ui-${owner}`, file: `${path}.module.css`, parts }
}

export const modules = {
  InputBar: sheet('conversation', 'src/client/skeleton/InputBar', {
    card: ['ZellptDzdEbhFPdhoofH1E', 'kZNc487TxONYSqZ2m-A6WS', 'zzYZZwW-jyqaM2TY0M4oej', 'QjySW54hO16cbjnDc5jkUd'],
    cardWorkspaceTrigger: ['3finJqNTOh3QX4xuEpW2wJ', '9QsVshu4jEP5UBg8V2CVav', '40oK96QaT5WNVrU4WPdDrh', 'LYOi095ygCy7ywgH52JXjl'],
    row: ['OFa1u3gVAWGyjjWkbTXFr2', 'XB5fEzStQdvUqRCAL-lpej', 'LceIHCsFdQwAfn6rYpmTbX', 'Sqqd_CBPHOEigeKxPBlOGq'],
    primary: ['f83ObGeQzp6HmFe2GiksD_', 'HhJ0un3SujjRsZ8wm74P7U', 'iDdr7Fy9fS2Ke207kHJV5e', '6S01Z1Hz1FsJ_YLzw2sXfk'],
    add: ['rr1JTfVvIRs717AzUlmW_h', '6Dz9YyJX6gUt9uDwyy7E-s', 'sIgXL8FiLyqjmpCBn4Ocqe', '7hyYlJnyGmUeCUbIJwMHxv'],
    select: 't4Eg4M5Q5I-d182J4QIZUc',
    notice: ['XoBkm5-o0dPg79zcsDVsOX', '4Mfp0aT1iRjukmxbfyqn4f', 'C4dq8xpD8xHag4sTmhM23Q', 'nH4JcThg5APpiP4KF-nqkB'],
    scroll: ['24N1Eb3nX3s59Mf24ca6RE', '0ykuxyv1SRiqLsCbBsFpXX', 'CogeuHDW4KALZqR08Ivruk'],
    modes: ['uSBnNQkuBDDjxlIidqq9WY', 'OJmuWx52S6HssCXpmuPpw8', 'T_UEDuB7b7MCxyAa2XpMBL', 'r-hPgYAHlSZLaI7eE1EB54'],
    tools: ['NKq1snp5SY04jSq0wgW3NS', '2KRVbcFq8udg53t4T0OzI1', 'x703REOUh_pl2zOVKkJxNQ', '7aOmICYhNfrt3DBZ7jAFzs']
  }),
  PermissionSelect: sheet('permission-presets', 'src/client/PermissionSelect', {
    trigger: ['OGnFgOubtl3Oy95wXxgzfd', 'BJ4k0nzafOnaQ0nAfL5QuX'],
    chevronOpen: ['FpBLgMT72dWH407rgl20bM', 'Xo-oJ0kKkYT_tZMtDKxUZf'],
    triggerIcon: ['0y4z4WrawzRTpGtTtJMbBt', 'yDY9TxUhNV2jYFSS1odIZQ'],
    chevron: ['sT6F0ikxa-sPryffA_63YO', 'kR0ILC5mlScEcdm0ARnteL']
  }),
  AgentPresetComposerSeat: sheet('agent-preset', 'src/client/AgentPresetComposerSeat', { seat: ['jB4shr8F4XGeMENmxXs88T', '_wcsWW6tH8x0XeE0LGm-Sw'] }),
  ModelSelect: sheet('model-selection', 'src/client/ModelSelect', {
    trigger: ['zcOrMEm35-UQhN6SHdcdEL', 'mavCLn7ZeflrdI0LorzrBL'],
    triggerLabel: ['fDg-gG3MITGdg98784-JhQ', 'zdq4shW4CxtTUPoYnby6Hi'],
    triggerCaption: 'nXzuhJ8cu9WV4GOkyy7TEF',
    cellValue: ['T20PDsvHoOFdYGRT0iF2PB', 'oqdQ8nPBqaK54rLEoe0_J-'],
    cell: ['uafIgRVZ99SwN9Ubm9NIy7', '43Adz0WVyoWLdq7YqlW6F4'],
    option: ['hDdZb1JYVulqLMgygprEX2', 'So77zkGLy3rRP6cp0DQ05c'],
    optionActive: ['Z64f38GKq-xAIi-sAlbyU4', 'aUGtebN4-dQ8MeBeTlLB94'],
    modelOption: ['iMDwvhcq9Q3QSY1RQh9TMh', 'B04P0bUjp7xXEhRxZUuAMY'],
    check: ['jr_osOC7nZfl-7jhi9cMfq', 'Nky4tmmJ3o7uyhslTuWZwq'],
    searchRow: ['UuAJDgJ5h7g8cprycHl3uH', 'n2IccFsBVO3E3luMWvj7eV'],
    searchClear: ['yJco789wNx-nLPPViQ_qBV', '5AxcWxuNtyRXEdMDnyl2DD'],
    groups: ['wCSYpYSE_kCVf8hH2iQvF8', 'nNoKAKyDrrwFA7QzQU7UyI'],
    cellChevron: ['e7M_bhA8z4f_9xcyWeRFPk', 'brkM06WMC-kGZ0KXL3WLNW'],
    chevron: ['kmwOvuH8uQgXbiyAysgGL8', '9dmnFs7e__0Q6kfWaKyp-f'],
    menu: ['kaNpJs99U_SUpiIsdlv7CR', '_3KcgfixWsICXddmVE3jlY'],
    root: ['2L_ktabxmW4Zee0gn3POuk', 'bTCUq94zz4gfyKL0DkUXm9'],
    search: ['72iGakXC1C3IL9v3xeWUvq', 'sIoZe4wI2kO8cW6gNId5pv']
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
  HeroShell: sheet('conversation', 'src/client/skeleton/HeroShell', { previewBadge: ['9-BolO_UD175PGZ4jOniXU', 'Nb6CudBe1zOQMXDLP7Cyzh'] }),
  ContextMeter: sheet('conversation', 'src/client/skeleton/ContextMeter', {
    trigger: 'g2rADQlNGL_HWB2jVUWk0a',
    fill: '99TliU1u1e0NXsGqXIaCUa',
    track: 'OdhS0JT9y-QNco8Db9Gd_3',
    panel: 'VubKc4Kz0Hq8Gy3-LK6gXn',
    colorSystem: 'w4MvtcldaJgv68Dm0h4-Qq',
    colorTools: '9ZuCCbPcJJevOLXoGVMEa5',
    colorMessages: 'jilMs7Ibf84NjWAsfK-kXE',
    bar: 'owdpsVckfD9YUIksTXxAvj',
    rows: 'Xckt7Y6Be5FMT08b4wp9Oa'
  }),
  PluginManagerPage: sheet('plugin-manager', 'src/client/PluginManagerPage', {
    addGroup: 'kSkW3org5j6cmhwl0_-nYB',
    addPrimary: '-86WLj5lXmkBdgsiKSOOVy',
    addMore: 'y_7-fprXmxseRXRnje5W7W',
    card: 'GSdRPUaXtHjdbqKQwdYOMr',
    rows: 'NV_vKtcHKcZYnYidQqg0NU',
    row: 'dtWA0eVlwnnF_Ln0yd01sb',
    rowFailure: 'B0ChWYuD09a1F5tpldK7hR',
    toolbar: ['ifJF_PpyLwAShpk3Gvh9P0', 's-x3GAgCGj4OOBsx7G7yKG'],
    skeletonFill: ['9vkem19-TFxIw8MvpfGfKD', 'y9ZqjTb89zJZSmocRtOA21'],
    dangerButton: 'G3RnEqlsLLu6cjISJjGiDb',
    danger: 'aAyt40o3zWcTf-kONUqbRt',
    addButton: ['IOex3LwBsAacmtUZK2L9kx', 'Jxu6o7-59x7iXPOnNCFz6U'],
    bundleToggle: 'FM80b78G33s0p7AQGVYXXO',
    detailActions: '3KwynYk0tEqJC7pvwCIMIC',
    optionsRow: 'DODOaiZQJAUYBccUmlLHAl'
  }),
  Button: sheet('primitives', 'src/client/Button', {
    button: 'nqQvimeIDqhtphOWEfRoO_',
    primary: 'DEsOqufj-NmPZOZt-OH-x9',
    ghost: '7iavIVVv-rTqAf6Jxovq0L',
    outline: 'DYAU-Se5_h_dYJLGOdU9-z',
    toolbar: 'e3eIs3mU-QF52BXe3ppoQ3',
    icon: 'oMoVvfZUfAinkRRawWpvzc',
    sm: 'IO3utwzmOQq3Idb-fp21Kp'
  }),
  ModelsSection: sheet('settings-models', 'src/client/ModelsSection', {
    editorActions: 'zh06vTAxF0ynf_mOqcVYQM',
    primaryButton: 'zj1l1oQXvxhGe8F3Uq5CS8',
    secondaryButton: 'Tt0ZvUyPRIgi6kFsYip7Pl',
    dangerButton: 'CPh1CS70tCzpYDMy6T1MUT',
    addButton: '0oG06ZFmq5h78CzDwktpnF',
    iconButton: ['dPX-5G_LeCUe1cfviE8Lil', 'Z0tbD6k5PDaAHFgT3s_iRM'],
    iconButtonDanger: ['NK9MDon_2224IKqb0A977h', 'FlgyLbEJERpQW0Vk6YENAi'],
    keyInput: 'qUAr_LkfRA-Tczdf0mgjL5',
    keyToggle: 'EAGNfTjzedJOfTtyUJTxeY',
    foldToggle: '9Ym4umTdr0xcM-zovOe846',
    input: ['-19ivqQHYD4WqV185coKcI', 'GGulADG9aaOa9VSDMBTRNG'],
    error: ['2saYKG_D2hq48wZTmfqrXq', 'xFN9xtlYZYZIshFUzBMwT1'],
    addActions: 'RAEM7Gw4beZLpWGmzlqEmX',
    addBlock: 'PQqDW5qYXFPKDiWftMbvKX',
    addModelButton: ['KGq6QBmtmpabAY2mgY3ovu', 'uGep7L1EuYIH_lv5Shw4OZ'],
    candidateSearch: 'Het7eVm1pznctenD7pmtaD',
    editor: 'Gx6t3jMVzNzIYggm4w8jeZ',
    fold: 'GGvPjeZ0BRCBIlZw5jOM5c',
    foldBody: 'yCiaW6Cyv7mIiBEkaQ6q4q',
    helpButton: ['B6xJEm0OP7Ds5MvaIlaTB5', '9621l8hxjKxfooNbThe6IJ'],
    modelReasoningHead: ['mWCjlErVpvCtm8aWLfbvlx', 'aXMTz_eWkBOMl9FJuaRH05'],
    modelReasoningLabel: ['RZB3wSdQ9KO5cRt9Yd3K3d', '34WoKGpGeai9qNOmKPKdgy'],
    rowActions: 'iD-VOa_HEziK7YDjBaQK0b',
    section: '0ALdjMLzNiz2L1yxbS5Q8R',
    selectInput: ['OHm2Si5EGEy9CFgqPsnwkC', 'gtzxjg1n4om8kbwZAmyPbu']
  }),
  SettingsForm: sheet('primitives', 'src/client/settings-form/SettingsForm', {
    footer: ['lnh6ib32gaRzW4lSBJ16Ze', 'Kf7HCchrJphzQZQwV3SvZP'],
    save: ['3sBqtFvQZTcKH7g5462DW4', 'Ms44gNrzUbXSKuAN-lc00g'],
    form: ['TGXmlWgm4eIZV6U-xkzWV6', 'MXohbqN77NU5wQqHYLYxnu'],
    failed: ['Q76XvB9-IvmbGxDLG0MKwK', 'Bu8vhDwDVcH527H4Bq8OEd']
  }),
  InspectButton: sheet('primitives', 'src/client/InspectButton', { button: 'SXrqQsA41pYvVpGz0D4nLT' }),
  SearchBlock: sheet('primitives', 'src/client/SearchBlock', {
    block: 'mM9s0DrEybPUu9gkzjC6Zd',
    header: '8rjohM3sctOqP4_uBszInh',
    copyButton: 'LbYxz4c06miBW6-ATQiF9x',
    lineNumber: '5fM2sEwAHcOVjyWH0vufYk',
    fileCount: '8dwBq2vWLaYj0ROANTmAXx'
  }),
  JsonBlock: sheet('primitives', 'src/client/markdown/JsonBlock', { body: 'lscaq-x2p-lyLroyJaNkcZ', toggle: 'rtHr0NWkFg9Tx0-NOTxZsm' }),
  CodeCard: sheet('primitives', 'src/client/CodeCard', {
    body: 'W-eztsMvIBUZFonQLmqkUm',
    actions: 'o-vLRXVjdm2NMX5NMPz0Nv',
    action: 'mrCcSRpEjji099QzvST2_3',
    card: '9e59yd7KQtCEme_E3j5YoD',
    header: 'MilcBCtG-RjV1He70hV_Qs'
  }),
  MarkdownText: sheet('primitives', 'src/client/markdown/MarkdownText', {
    markdown: ['7vukt75KSX00HbJ747Cn86', 'jNWTe3YiSeKwyqqdzO4kfL'],
    tableScroll: 'gWKLB58IqjrnhT4NdFudHy'
  }),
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
    invalid: 'xmsx6ReH-JWbEpq3EmSDmd',
    labelGroup: 'ZB90IRrVpSDZakDADft0fS',
    reset: 'P5kQIzlsxItOtcUr_NEsmv'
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
  FeedbackDialog: sheet('message-feedback', 'src/client/FeedbackDialog', {
    categories: '5pb96HNEWrFMcp7xvArLpk',
    chip: 'uDo9y3EF4UDiLgMXYQHuJD',
    detail: 'MN_wCpgu5q1y7O2Nhu888K',
    dialog: 'tdYRJuklejYFR6PVGIiGm5'
  }),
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
    navCell: 'HW2-GJOUMQQ9r_IvD8oM13',
    options: '6MDxjnvcS67tNkgOLJPdqv',
    triggerRow: 'ZHllLWXiZ2bWbLG1zMkBVh'
  }),
  AccountMenu: sheet('settings-account', 'src/client/AccountMenu', {
    root: 'NVHZF9D1PoPz3ddTd0g9JQ',
    trigger: 'O8UcGdvz_JXhFporPy5Mln',
    signedOutMenu: 'ulMWusoQ9yWfvgJgg8ufRb'
  }),
  SidebarRoot: sheet('sidebar', 'src/client/SidebarRoot', {
    newSession: ['8IccjGjrdEXeHUgGaqrr-d', 'NkF0FG0HNeyqn7Bbh_lkhA', 'aPxSPWvCZMy36u_lZV7j8-', 'Y_s8oRhljOZY11mboo1Fxn'],
    newSessionRow: ['OjrVQjqRjxT3KbddxDWvO9', 'AH6YOzyCQQ2n6RDi9vUBO_', '56BzkrM9JDzKlll3cH02nt', 'nnJNM852cGfEDCzG8a2xVG'],
    panelEntry: '4RiIcW8VX4_r5GuI18RCNU',
    panelRow: 'U9GEmGryZ_rDzg4absgYdP',
    panelEntryActive: 'eh_OFSBfEcMzCeGJ67_cwb',
    root: ['sNBemSLJF80mITnErKHpCV', 'yr_ISn47eiLsG0SQ7qZ_qo', 'Jkt_e0QVb57jJOrOm_9W9-', 'HlUBfe__Y1pIlshsaEMkNJ'],
    logoRow: ['NAtV_gSDAOub1j5UhwkA5F', 'NEGmaETnt8Kn95wvbk8_ip', 'wkwGabe73UD2DHvt9uJ2EQ', 'd0yFZEsN9oOounylcyAn93'],
    collapsed: ['f5s6DDLTc5DWl-avlq-P43', 'k3a_rHf0kLRWUKxsRF-tFK', '0U77YfHhQyNAyOG6fNGsGz', 'o-u1iUzqf4mKdyK5CjWdCB'],
    brand: ['HVPshFP58NepbLNCcZedXy', '5n5hrFN5JHNGidRThbwDCl', 'pFIMpguwwLhqh7fub-mPvt', 'kar2iMZwIkuPW6evwhtckg'],
    buildVersion: ['BvyvoKwxEqJyIFdGM6kxeP', 'y5yHF0qxwBjCrDXYg3IYxS', 'hpao2T1tFJa1uFgfkk9NEz', 'fnoFmvzwDQchAACv7zOYkf'],
    fading: ['KX7slJYKQC_NUohEzk1wCF', 'HcrBzbeU1TlyNd7DEPr-kW', 'xV0DEHuOR4wSboV0YVKsOX', 'Tc-VyyNS1qujAronBrzhh1'],
    footArea: ['_jDwuIahalz9MLfJH3dPeu', 'X9ITF5Bfoj1w6bU5F-Nk4L', '3IYklzbyi9KIlgOE9hlx9S', 'la9huw06LpXzP96m_E-_z-'],
    iconButton: ['qk68ypG5lkHVHRJSVhaG57', 'bopo3wWhT5BfnbPG9JSDjT', 'OCUlUQX2ePzMcM0uPvPW3T', 'IqYDrUD9v61RSyPU29sbqC'],
    localBuildBrand: ['LEveAlm6mP8R44gnxoNq9t', '7-pkH9C1IrZsZXkLHIgROL', 'dnFXpuqlNM5JQXwFAV3LJ_', 'UeioAZkvTFFc93N6xmuCj2'],
    moreAnchor: 'kahoUKvU0DOYfIOJp0hYMR',
    panelEntryWide: 'gVgo_aJxJlrEV3kDX11oQe',
    panelList: ['eM9E_yON61QH45N1pctKf7', 'OS12xaR8BxrUH8kZSh-tjN', 'us1IRtrjJVcYQVVAfOUiIJ', 'p1K3x--2qa6Ts7ZyDg0s08'],
    railIn: ['BQYoz4v-mgy6Puu3CZ_2x1', 'G7XCWwnC0LnQzjxnmDlkfz', 'DXJ8Cui_UkXyuWULy10DSV', 'XMvMGT1fgbRbwjKrVuWY1l'],
    railMark: ['85nF3DbTXfVytp9bIv5MAU', 'ktLf58RXslJ4HDSLo8QNDA', '3lbLgEAJQ-X2f3s4itj3ov', 'Yb7TWlaPfvfGJbBAuyaLwp'],
    regionArea: ['oDeaH-FVTNnTirGsOl4l-V', 'i2Ett_6AcXmaJ2ndLSbJBK', '3KbwmgIe3dXmWVOaTcR16i', '1x6zngfbS4y5H5C2YcUqKi'],
    scrollArea: ['rB8Lyq2lDo6qxxdnkvC2Ls', 'eC70kqC55u3EzdjnBJ2P1k', 'faLnFfj5oS8e48hCH5dk55', 'n-ySoEA31c2_8jshBGdP7o'],
    scrollRegion: ['271NFOowG6PoATGxdNSFqR', 'Z6ngEJ6qfk7WJdbwA4CBP5', '6GRV4W8iHagljBO6sNQ_pA', '4zHjJpAP4NX7F_ohwolA5d'],
    settingsArea: ['atuB5IbtsomrkFrdXFjHPY', 'gbHdBc4EjtaahkohDvutEk', '8vHSJ7dEsGjbTNt2qXIRXs', 'hIBb8tC3iT41-Z13SW-_5U'],
    wide: ['CTQRmZyWZokZuZpdGBehmZ', '-WAX9KiFR_6_w7n5BoFRr3', 'MLJxukdl5XCWRFbqRHQv8u', 'rBXBzhakOxlEln4C_IXUHY']
  }),
  FileTree: sheet('sidebar-files', 'src/client/FileTree', {
    row: 'RsiPA-1HIR4k2I8kmFE6Q-',
    inactive: 'dFfh73hL_VI1734ewdH5cy',
    current: 'O-JEhVhIWtiFTfHJDGnOT5',
    level: 'PdknfcafCd1yX--aCRQY1V',
    action: 'zEEMCcKqF7Xa7xxEiF4twI',
    name: 'iAcKO1WG5hb278I4JA-ASL'
  }),
  DisclosureRow: sheet('primitives', 'src/client/DisclosureRow', {
    header: ['lDyrLywbhWu1o2G8pjavlv', 'BBACXonq8Px44Wftpv9aA9', 'vbvBly7Jzh1By5I_bYwtEm'],
    row: ['uVGimTa0GN0AkirVYoepnV', 'vW9vRdSRRz-gAtrq82OQSJ', 'j2DEd4SNiXQfFBUSt9k52T']
  }),
  AppFrame: sheet('layout', 'src/client/AppFrame', {
    frame: ['FMqmINKtYZv_iUe7WEJcB3', 'pw33Bc_UTfwWMS2J5emHE7'],
    sidebarCol: ['-dV458Va_k1flntfz2HLMS', 'HHXOKaj-h2DO0QFjgpQHNM'],
    mainPanel: 'j_SRI9EYff7B6Zjb4EHKK9',
    handle: 'zlmk46vMXBT_XgFOJ9SHD-',
    drawerMask: ['n93q_7L5TNndQnoCM_Bh0s', '0EQ6-VXS2yj53noQ8j4p0k'],
    centerCol: 'EruQLW1wDsK5GEOQa7tJdH'
  }),
  ZoomControls: sheet('primitives', 'src/client/ZoomControls', { panel: '6LNhADLmzuKducFNAABwk8', percent: 'RHxxycyR8-ThX6-rf9ukYi' }),
  DropZone: sheet('primitives', 'src/client/DropZone', { zone: 'WtFs8MQOHkgo0pSSxxouvo', card: 'LvTXYYMpPiTJrmJOa7qp7M' }),
  AnimatedRows: sheet('primitives', 'src/client/AnimatedRows', { exits: 'IjXHfKNZBfLEoUgcXpgEYA' }),
  MenuSurface: sheet('primitives', 'src/client/MenuSurface', {
    surface: 'jfH-KLeSxzeYxYwA2W_SrB',
    material: 'BwOqViOUhpvbhoKY8nWH7i',
    backing: 'fCevOdyKyUQb3_VbWZJGLT'
  }),
  Menu: sheet('primitives', 'src/client/Menu', {
    item: 'hOahakcirYxmouraLSpCDF',
    danger: 'tV1QDcm9m_gX7RDaGILyUs',
    selected: 'bXz6UxlL97PrhJWaQyyyMe',
    selectedFill: '0M44iE7V9jITYdQXR6o8-2',
    check: 's5yn9mIaeuflDa4mGITWxp',
    separator: 'TAwKhk4OUC2EzP6xmBNQAe',
    viewport: 'sFM1lvkmItQgqv9vfyKwAY',
    itemIcon: '0OO3HjJrBaBw2I8OwG29oU',
    itemWrap: 'C-GzBrhNAmGWAypSj0vOCW',
    list: 'IS7mH0Axy0yNCw9yqZyIuS',
    portal: 'FznTjWXf2upo3jXQMUz8RC',
    root: 'M2UufrkyCVW2hYhsg23Rii',
    submenu: '6Nh3ZFDDsJGb3cJj_30SsK'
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
  HoverCard: sheet('primitives', 'src/client/HoverCard', {
    card: '8ABIcGJKTTMmlDl6r1K77Q',
    surfaceTheme: 'YV75AUIB3EvVaAhdEUuqkr',
    media: 'GDZ4_MCdL3-BJnc-4bgxP1',
    preview: 'p0Y4emcUL1g68EsUUIg8E5'
  }),
  Tooltip: sheet('primitives', 'src/client/Tooltip', { bubble: '026bXV1CD0LVsq9hqgFbA5' }),
  Modal: sheet('primitives', 'src/client/Modal', {
    root: 'Hr1fxD4oJr5oov7Zgyro_0',
    dialog: 'fT5Pe4jiUiQLOwnlyA3it-',
    mask: 'matkc6dWt_B5-ImhZla--Q',
    footer: 'sZYdcL_cXMEiMWykOk4Am0',
    header: 'beu6fG2BHsp11PbZACgL4x',
    close: 'acMYSz66IOD7sDSOSyvCF4',
    body: 'QZLHr3EDG4wiwVSeXzC8ca',
    content: 'iyBA9UkyE2-Ac8KF4QQfPH'
  }),
  ImageLightbox: sheet('primitives', 'src/client/ImageLightbox', { mask: 'NKZ-PP0VV_heISJ0ZPGUOl', close: 'Y7MCgvsASWF4cnrBkopdp0' }),
  Toast: sheet('primitives', 'src/client/Toast', { toast: 'ce1lHH90qQEI8nJEjVUeYl' }),
  LoadingIndicator: sheet('sidebar-documentpreview', 'src/client/LoadingIndicator', { loading: 'GKN6tIkVKKkvRCSi5oxy6p' }),
  TextShimmer: sheet('primitives', 'src/client/TextShimmer', { sweep: 'FM6vOovJ8TZpxCBZMbKR_7' }),
  Tag: sheet('primitives', 'src/client/Tag', { tag: 'tAu3fYHbqHNG7UjOEa1RYW' }),
  StateDot: sheet('primitives', 'src/client/StateDot', { dot: 's25fCvQMA2jPIBXIbZTM26', spinner: 'jDkfZ8jCJzFJMjGOxJgSrF', step: 'MiuHTLYElfonH4qwD5tMPr' }),
  ConnectionIndicator: sheet('primitives', 'src/client/ConnectionIndicator', {
    indicator: 'iydVJZXdIwnTaZiCAaSsO8',
    icon: 'E_1YyLleqmr6Cu6Vf8M7Jq',
    success: 'A2rzIfuLCXWhnwXkTLUT4Z',
    warning: '9zPKMmduLeZbqxKCUQJDC0'
  }),
  AccountAvatar: sheet('settings-account', 'src/client/AccountAvatar', { image: 'SvRZA2y9ZXhXJFuL-Pmo9p' }),
  FileTypeIcon: sheet('primitives', 'src/client/FileTypeIcon', { icon: 'olSJDxSYxtGCmUyPBJ08t9' }),
  PathLabel: sheet('primitives', 'src/client/PathLabel', { path: '9yQxlsMCsbLydPpgUBuxQ1', name: '6M__Y6rAamdtnnB7lEtdjB' }),
  ShortcutKeys: sheet('primitives', 'src/client/ShortcutKeys', { key: 'DhhZDLXTwyOuMnOEYqAqU5' }),
  QuotePreview: sheet('primitives', 'src/client/QuotePreview', { quote: 'BUmXx4iFKGqBCjF6V3JihA' }),
  CommandText: sheet('primitives', 'src/client/CommandText', { text: 'B0qUz3YYwxBAHotD71JpsE' }),
  TerminalBlock: sheet('primitives', 'src/client/TerminalBlock', { copyButton: 'B5FlZOXb5WRMT1uYxOqxsq', block: 'pgC5bD2qJ6SfznvQyF-yYu' }),
  JsonTree: sheet('primitives', 'src/client/JsonTree', { root: 'hPOTw-b58v5UGm-GQD5NKu' }),
  ImagePreview: sheet('primitives', 'src/client/ImagePreview', { frame: '4Xu3xxFk5uml4nt0GPY-RB' }),
  Marquee: sheet('primitives', 'src/client/Marquee', { text: 'rl8g6HfFwS_n0MPPDtxTv3' }),
  Rows: sheet('workspace', 'src/client/rows/Rows', {
    sessionRow: 'ea-ivtA2Tzqq77WShgRHZR',
    projectRow: 'skgicZ8Q-ZHmtLng9kky8A',
    renameInput: 'M0aygQWKoNm9xyL7nfAXK9',
    iconButton: ['1QTZzNcYRSyDCURcbaedDu', 'EcmC4Izc14kgUzksF4s-jB'],
    searchResultRow: ['sV2kohzkbIgENlAgmb3K-W', 'Gv4xSGRqeEiPx2TIO8jVkv'],
    searchResultTitle: ['rCf3TvQ-JbiWY5PQtqBXEJ', 'D-XI0C8WljuKxB8d9JotiN'],
    title: 'rpcywuD6i1SHPg3ElZ1xfg'
  }),
  SessionPanel: sheet('session-panel', 'src/client/SessionPanel', {
    panel: ['4xpUZMBrvitPJnLKf2ZnFV', 'L_nHByuyfY8drId-q21gKf'],
    head: ['D20Znk2WBOpEft7ucHHjVD', 'rc9JG_D3H8UordTGv8_pBD']
  }),
  dockkit: sheet('dockkit', 'src/client/components/dockkit', {
    pane: '_jP7t3orPhAn-CoROvERV0',
    tabStrip: ['l-ouJfhczYapfQ3qzUQHuf', 'dpbox_DdiRNM9qYs3VfaDJ'],
    floatHeader: ['eEkyzrKIuzN5qt0-fBocxQ', 'V5q7e2KqsJSKyuXL6Y8pBp'],
    floatTitle: ['BucKhjx7ngiL5KbuL1FRoR', 'yyU_t0rPNrKl6tDNm8Q_mx'],
    dockHint: 'X3CF6ttH0vhOcG309eSuRx',
    dockHintCard: 'jaCb2FB-bPxoCoSXMCipCZ',
    tab: ['ZCjJY6fAj56kcV4wdrlBVy', 'S-fWS2VaHziD21kD7Y8Mu1'],
    tabActive: ['Ah9eDWBj5B6tsR7_bWorY-', 'YvWPoXV9es1d9zHPHV4cGt'],
    iconButton: ['of8LUnw7xVyspFX5aXmajT', 'JI51b1Z5ZkPn1kpIN5mIcG'],
    tabHostBody: '-L3Z12O6AYhnBytf95OfRr',
    tabLayout: 'Pk2ddItiD8vKIcP4U13Kwf',
    tabQuiet: ['aww66gi0e0Qzjgb5tzEoUm', 'nL40dPDt6Vml59vDs1XNwf'],
    tabTitle: ['jpe1JMoqMTkdkn1Gof05Ue', 'Ibr-ODuhFFbVkN4G5ydy8T']
  }),
  UserMessageBubble: sheet('primitives', 'src/client/UserMessageBubble', { bubble: ['mXL9z4Be-afINgbKti7nmB', 'svtjSJJ2-pKRfxY1pP_8wr'] }),
  MessageItem: sheet('chat', 'src/client/chat/MessageItem', {
    userRow: 'eEmbG1OnpoTKKtkJ30eFCA',
    userStack: ['hs82-JHUV2e_Q5p5YbQUO-', 'iQg_K9hCNec-3xwPh7XrkU']
  }),
  TurnNavigator: sheet('chat', 'src/client/chat/TurnNavigator', { mark: 'fdqAci02pgQWtoQpAQdh_M' }),
  ReasoningRow: sheet('chat', 'src/client/chat/ReasoningRow', {
    root: 't0lxHMoNUDJXEfkobvfHmi',
    title: 'IxEFziOQ7Z76lOYkTNHNV7',
    thinkBody: '6SnK54jMRkd7E9xJRUZDIu'
  }),
  TurnProcessNodeView: sheet('chat', 'src/client/chat/TurnProcessNodeView', { root: 'USkLT0CJaBi7y5aYaE9W1P' }),
  ToolCallTree: sheet('tool', 'src/client/tool/ToolCallTree', { nested: 'kc0w7q5Qp_MeU63qf2ez4e' }),
  ToolRow: sheet('tool', 'src/client/tool/components/ToolRow', {
    root: ['L_wTTj-M0um7fIvxJDkCTk', 'RHRM82EA94sj3o-iPsNNX5'],
    title: ['pHl02MdAcfdr85KR4ymtHk', 'owQYJp6Onx8lvokeDkGIe6']
  }),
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
  QuestionReplyView: sheet('user-questions', 'src/client/QuestionReplyView', {
    answer: ['E8AdNOOBDE32kmHPbNWohp', 'uEkBMTLPk_chJ0Kl_6eeXk'],
    bubble: ['MZEtjDbZrVOchfwZGuxG2G', 'Tquo8UcLqCATAYAt0_RoHy']
  }),
  ApprovalPanel: sheet('approval', 'src/client/ApprovalPanel', {
    subject: 'yS_jAl7j3tmmBGJoFNxDGN',
    command: 'VTkx12GMyznQkkE8RRk_49',
    reject: ['toeeXVzW1zTGzr4OjbO-KF', 'FQ0_TYlVykA-bW6znyBN3O']
  }),
  TrajectoryTable: sheet('trajectory', 'src/client/TrajectoryTable', {
    turnLabel: '9IeI7FTUOcXgyHhWk054UD',
    turnLabelActive: 'RmbyX1PV1KyRGpwm4Gvlj_',
    selectionRail: 'zinQxUHzdNy4KbcJaypl0B'
  }),
  TrajectoryTimeline: sheet('trajectory', 'src/client/TrajectoryTimeline', { selection: 'EVYoH4Vfwcltrh28_Jbizm' }),
  TrajectoryToolbar: sheet('trajectory', 'src/client/TrajectoryToolbar', {
    root: 'GQYlkMrKZOnhlvZQXycGW8',
    actions: '4-3jSmBUH3NCUB7CNJOCIT',
    search: '-VRlU9_QTSqC56detQr5AC',
    searchInput: 'c6yAHWpYdVsFKfL6VvrZDj'
  }),
  DiffBlock: sheet('primitives', 'src/client/DiffBlock', { line: 'noA_WTSeOys5AkjBLWEjKq', add: 'bl3TkV3UiALKDZM5bb2yhP', del: 'XCv0USJwlkoISBKcYF-Y2E' }),
  FileDiff: sheet('deliverables', 'src/client/FileDiff', {
    add: 'O4K7tNWM1PWyUGiESiX51T',
    empty: 'ABbNTOJ6RmZaVuQ95-dkaO',
    del: 'LlEF7WXm3QeGNtMghrJyD6',
    context: 'tZFYP-0uKdyQ_WZ2n55g-i',
    number: '8dn6VhmK464YjFjhoooe3e'
  }),
  TextPreview: sheet('sidebar-documentpreview', 'src/client/TextPreview', {
    preview: ['AcVmM-R0VPha2b0sQJsfuR', '2bfY4PFlRhiqVEoe9dJAWF'],
    header: ['8dMMTXeQTxYsKmZzCY-1bi', 'lDeF44W8F2iusHM4BxyPMv']
  }),
  ZoomViewport: sheet('sidebar-documentpreview', 'src/client/zoom/ZoomViewport', { frame: ['qZtPAJQp8VyUw86fhcL49W', 'iEd9hNLUUFoJKHKLTpfQjw'] }),
  Browser: sheet('sidebar-browser', 'src/client/view/Browser', {
    addressBox: 'fVIwJIl6FxqiVLQaTKDuWO',
    toolbar: 'I42m40KGqe2c_fDxNvO4e-',
    tool: 'Nfp1r-4CPn3hBYKVaXysIF',
    address: 'uF6l_7eOOgco2gU1K-WbuD',
    viewport: 'hUujGbfnIlDaWrknuEMDgf'
  }),
  terminal: sheet('sidebar-terminal', 'src/client/terminal', { root: 'nHYmMNC2vq4HTcGUQ64IEo', status: 'nEwpCCEpO3fOTl9BGwshz4' }),
  DatePicker: sheet('schedule', 'src/client/DatePicker', { calendar: 'joJ9x2B12vULx86b32Fbmv', cell: 'UC_Yjnv3idQXe402YTzovM', nav: 'XYoEhYqj8sxxRN0IouT7s4' }),
  ClockPicker: sheet('schedule', 'src/client/ClockPicker', {
    column: '1lhf80DnPiFRovWQfnkglz',
    option: 'erfdd909c_IHtSjoBjsTa6',
    clock: 'uMHIGwKCIyDjpoGCGNBG_W'
  }),
  SecretText: sheet('secret-mask', 'src/client/SecretText', {
    secret: 'TYz2i86Na8pWjkHlJNWJZr',
    mask: '6zxhEJxJGifb5FA4aK1uOx',
    toggle: 'HHPHw2vMdnDbRQ0IWYWkM4'
  }),
  VoiceInput: sheet('@deepseek-ai/dsh-experimental-client-ui-voice-input', 'src/client/VoiceInput', {
    waveform: '64rCj3rsatFYYO-xGLavcw',
    activityMessage: '8fH7JMQg81Bsl9ndULD3JM',
    preferences: 'ip26-AodpeAvfTVrO2lPNN',
    preparation: 'Bd54lOzzQxDJUmmLt5fyoP',
    setupEstimate: 'La7mVDXhfGKr73P2eiCQu_',
    progress: 'GqDO8Zqrjhg6mdJEQOL18V',
    sourceChoice: 'P9IK-uFQo_RqoRoLl7xuo0'
  }),
  CustomServers: sheet('connectors', 'src/client/CustomServers', {
    dangerButton: ['ZY5hm2w6WGjdjUK1z8rI0h', 'aNuDIRm3dAdIGMETt8TvV7'],
    danger: ['EnLQ6fhQ3N5lUV3kiYcj9n', 'KAGV2-j52V7G4w3Z-rK3Ca']
  }),
  AccountNotifications: sheet('account-notifications', 'src/client/AccountNotifications', { actions: 'djRndqCsvLNbpq4j3R7GtB' }),
  ActionSettingsRow: sheet('action-cards', 'src/client/SettingsRow', { row: 'h8ysR7O8De2uqkBY0HXhEv' }),
  AgentPresetSection: sheet('agent-preset', 'src/client/AgentPresetSection', {
    brokenBadge: ['kCBAyDVIXfZRnB3rLgEzsv', 'aCYA9UEmSPlgfV_vUW7pQd'],
    card: ['uXpiJ4mP6Gzfs7-Nb9lJ7o', 'p_F3KmFklm0TvhPtZUpUvB'],
    cardBroken: ['23ZxD9FmpJLvwFRMb3cG9g', 'rkG0-_MUZUx8GKOl3rsoF9'],
    cardHead: ['LJ2o5tThmOek7tM9AfM9_w', '4-ZLoFP4GwNUEpXQTAe6WW'],
    cardIdentity: ['_rDHgbxZWbpP2klUX2riF0', 'Cjhr6I2wxChmPWAovCkLca'],
    cardMain: ['ggWJI9NW8lJn5NyHTS4pH_', 'tOi0XQgXBxHU2NMV6vmjIj']
  }),
  AssistantMarkdown: sheet('chat', 'src/client/chat/AssistantMarkdown', { body: 'ipRxOt3KP_wp7lP4Ao71P5' }),
  ChatView: sheet('chat', 'src/client/chat/ChatView', {
    toBottom: ['DxMMLieyoTjTEYw5xJdtBK', 'sCz3zZTFtBZbV7-dG9ICXC', 'tJ8_VHnNEf8K7I3IS5zXNG', 'J7fLYQmSTr0WhlqJamBxx3'],
    toBottomSlot: ['6If5VSPcxsYSHJSKB1Y0vD', 'XbgTeC-38YdT5UHmKkVIQW', 'FJ7mROOHaISJeaOhx6xYob', 'YkdMLp9jUD31PzK-r0Ti5p']
  }),
  CodeBlock: sheet('primitives', 'src/client/markdown/CodeBlock', {
    block: ['JlqcnURNUV4A9zvzgPfkHK', 'pHvkLfxLMftp-KGPBej43Y'],
    action: 'zEEMCcKqF7Xa7xxEiF4twI',
    diffFence: ['rtOjTPu47WKPwvgg0vX8tB', 'P6O8tqTRPFs6V8HxMh_nov']
  }),
  ConversationRoot: sheet('conversation', 'src/client/skeleton/ConversationRoot', {
    crumb: 'qSERoXoOwsCvRsB6GAuEUI',
    embeddedBody: ['PMVT17138fZlb2-CPfGAVF', 'SWMPdFG7Q2N4S_9OxQMChV'],
    headerActions: 'L2VoeidRfa5UwDNJOeVF0F',
    headerUtilities: 'OiVhEEVrrc6yeryra7YWUg',
    root: ['-0tVLjvjwEQT0_v78TbViq', 'lhOp9-xmXNWRSvzejx_BPE'],
    scrollBody: ['c63IClhWcuNHe69Ej1X0bc', 'G9bXsKXo_PP_Rlgt3HqFz9', 'l2kf5Jr_hkS5mjc67Nd79S'],
    titleRow: 'xAalZLFO9eZYiD5nONMi-H'
  }),
  DesktopChannelRow: sheet('settings-general', 'src/client/DesktopChannelRow', { row: 'fDx-iAdQPDbkkhOGctxNiu', selector: 'LYJnHFtWCq2Xb2xe8i85gZ' }),
  DeveloperToolsRow: sheet('settings-general', 'src/client/DeveloperToolsRow', { row: 'v50ksBL-vF1n1AgEBfSmtc' }),
  DirectoryBrowser: sheet('directory-picker-browse', 'src/client/DirectoryBrowser', {
    createInput: 'sV_dFlL1JU7tQBorK-XVF2',
    crumbBar: 'uCbw1uv9G9w8igmaABWiUi',
    loadingFloat: '4N7t2ZhZstYu599Wm-VWjU',
    pathInput: 'VOKywGv0yd9nqbcGJojH7E'
  }),
  DiscoverSection: sheet('plugin-market', 'src/client/DiscoverSection', { toolbar: 'GB3OOTvAmNm3q_DKSN3WqV' }),
  Editor: sheet('office-frame-forwarding', 'src/client/Editor', { playbackControls: 'AEQHlxTz3wVtlGHdhJwnzX', viewport: 'Xit25K7HgDcnAW9k5q7c48' }),
  EnterBehaviorRow: sheet('conversation', 'src/client/settings/EnterBehaviorRow', { row: 'ZE5xhCxPy5rSBB-LdZ40uM', selector: 'hZk5PFyXiHfs7P6hdaRw1j' }),
  FontFamilyRow: sheet('theme', 'src/client/FontFamilyRow', { field: '7kZNtQy2exST4WNX-ORlvG' }),
  WarningNotice: sheet('sidebar-documentpreview', 'src/client/WarningNotice', { panel: 'BRijbtTk4umBxaC-apZQ-v' }),
  FontSizeRow: sheet('theme', 'src/client/FontSizeRow', {
    arrow: 'FPBNq-E-Ao45JCa4V0R-_p',
    arrows: '_oY3Dtxaqf6ml6I7p9A2Sx',
    control: 'tGIH5rQV1t-lyAEbX_KwN_',
    expander: 'B8qCn21uPiis-dDWrMr8Nm',
    row: 'aXQl7-m9dyQ5OLYO2psY-4',
    stacked: 'g3qCKuJdaKYbVyC9DJrzvA',
    stepper: '_HnJy3RlF00U8w6ruqlKC6',
    unit: 'hVKfsLugKHHfTPyv5j2fs4',
    value: '0p6NVOgqJCRiQjipkK-iev'
  }),
  GoalBar: sheet('goal', 'src/client/GoalBar', { bar: 'wEv-CpzqcsqbiUCSf1nfLa' }),
  GuideBody: sheet('sidebar-right', 'src/client/tabs/guide/GuideBody', {
    entry: 'SB60RSstwGPpbv2kwvs6br',
    entryCell: 'U3wnBz7Mq8LH4DSCkf9rMR',
    entryText: 'tW2LsA8MiAkgJNHUd9457t',
    hero: 'zNYb_17dK7u6ecL3AJw7Pg',
    moreAnchor: 'rvT7Hby-tYUIno7aFRpIZw'
  }),
  HeaderLeadingControls: sheet('sidebar', 'src/client/HeaderLeadingControls', { controls: 'PxS37i1lWxmkomJZuw0DEu', iconButton: 'zrAzBLvoWq-P8NhWScG5nK' }),
  Inspector: sheet('@deepseek-ai/dsh-experimental-session-inspector', 'src/client/views/inspector', { typeFilterInput: '3KqkwxnhWqsBs7_zoCm6QX' }),
  LanguageRow: sheet('@deepseek-ai/dsh-client-locale', 'src/client/LanguageRow', { row: '2R3JLn_j9joRa_nYDgspUP', selector: 'I0K9Py-WYXg1NNQkUEBYD0' }),
  OnboardingModal: sheet('settings-models', 'src/client/OnboardingModal', { body: 'EHl2yxEYrbOgt5p3Rb4Q8T', content: 'hIm5k5ddAtJLaQ61DC24SW' }),
  PermissionRow: sheet('permission-presets', 'src/client/PermissionRow', {
    desc: ['wA1NTXa7E0QLSl617Bc2ws', 'IQxeefVU4SrefxLP4is_IM'],
    row: ['nUxj-RXbiSA7hpCcDFaj8x', '5WE2VUTuifneJsCQhu1Xdv'],
    rowText: ['0thJK_RM-iVCqW8Ni0-1dL', 'KHhAr_cmXhU3_hfQe1AycB'],
    selector: ['tNiGyOw4wqPFWwjjJTfbKM', '9tc2swcFJQseuQuRmYhSj4']
  }),
  PickerPopover: sheet('schedule', 'src/client/PickerPopover', { panel: 'sjdip8IxGVjQDrz-4QJL00' }),
  PlanModeControl: sheet('plan', 'src/client/PlanModeControl', { chip: '-Lvj5eUvbxgu0GOVMuQtbh' }),
  PlatformOverlay: sheet('settings-account', 'src/client/PlatformOverlay', { viewport: 'j3Oe4ds148W42ODihztszA' }),
  PreferenceRow: sheet('chat', 'src/client/settings/PreferenceRow', { row: '6utmK6Z_kU351aAhf3BREM', selector: 'iuTD9ZB5wpPl6Gg_oNnj4N' }),
  PresetGuideDialog: sheet('agent-preset', 'src/client/PresetGuideDialog', { guideClose: 'uQ_HX0NDgsWhJjfJ1jmByd' }),
  RecoveryCard: sheet('@deepseek-ai/dsh-session-auto-resume', 'src/client/RecoveryCard', { panel: 'qwm7apUNCRZ7c1KCR3vuX1' }),
  Reference: sheet('shortcuts', 'src/client/Reference', {
    invalid: 'TEsQmth8yWC7n1ispNFJ3x',
    recorder: 'Ffsg50rc7zNiHs_0k8oi1N',
    searchField: 'RhbxQqpz01uvgpperAx5MS',
    setting: 'TCx32oVJX66wxGlQUPm4mD'
  }),
  ScheduleCatalogAction: sheet('schedule', 'src/client/ScheduleCatalogAction', { menu: 'sCp3bb0p2xkLZOojUztat4' }),
  SettingsDocumentAction: sheet('settings-general', 'src/client/SettingsDocumentAction', { action: 'J4cSRm_H756S9FyufPjNZ2' }),
  SidebarRight: sheet('sidebar-right', 'src/client/shell/SidebarRight', { panelBody: 'G1IzBjnm0KRrMlhQBCl3zm' }),
  StatDialog: sheet('chat', 'src/client/chat/stat-dialog', { panel: 'tltOhmJfZRkDhgBpnL-P3X' }),
  SubagentLimitsFields: sheet('settings-subagent', 'src/client/SubagentLimitsFields', { limit: '0XDeCRgb4UZuVi-XrZ-zPF', limits: '9iGN1wVYRXJHvI0NfRpX43' }),
  SubagentModelSelectionFields: sheet('settings-subagent', 'src/client/SubagentModelSelectionFields', {
    toggleLabel: ['cE5EJgtFjB8br0a4WJ8FiU', 'pIEON0jZQAhhA6YXuvUSai', 'Z5PhlEKFfGjFUjHk3r7cu6'],
    toggleRow: ['zUJsU6BUyySCiIhJkOfsUB', 'KM_5or0BRqz32JdQsLdwvQ', '_bzuLq266BI27rR-OJZaqg']
  }),
  TaskManagerPage: sheet('schedule', 'src/client/TaskManagerPage', {
    confirmActions: '8tieh-GnKMkWOXhj6IHb4e',
    confirmContent: 'Iy7UgrtJ-eeqt9AznF630h',
    confirmDialog: 'axyxdTQx77xt_7e4V6xDJb',
    confirmPrompt: 'fUkchJollPA_yo5aox661e',
    createGroup: 'bIzkdqb5QGB4qbTVi7x2oM',
    createMore: 'HiwaliJJIYwSxCbHT2B2LE',
    createPrimary: 'Q7yn8e3QDADAEZ0vk_MDAN',
    deleteButton: 'G5peFg9DYYyJP9tUTQKeBz',
    detail: '6aVOztG3lDokUPfUdoKntE',
    detailHeader: '2ykC1L0a4ZvPoPjWJ_wBrr',
    editorField: ['m1tPOJbUsFrQYNvXUssh5A', '31AOoMGrmGNyDp9l_2NVLA'],
    editorHeld: ['ZNLM5nRDtfrmheOGY0IJry', '-_2ep7z4QhxwGisbBSi2df'],
    empty: 'vBa5zNIW711s_vIA_g1Sgl',
    filterTab: 'M0YVf-eD5gHfo2MxvfRZ05',
    instruction: ['TGDQ8mc1yV_BWLWq3OV0gl', 'nv9-tAM_fjLILBnMmGJpNZ'],
    nextRun: '1kWDVP1KB9ul-1n0Nfkcwi',
    pickerTrigger: ['jrXxJMkbi4VFmh4ssoEcST', 'hRtgNmiZDcEZtIX57etann'],
    recommendation: 'Jdj9IYQCllLCECVcgDx1Yj',
    row: 'RsiPA-1HIR4k2I8kmFE6Q-',
    ruleInput: ['2yifDK8FDQmSdiUe3RMFc_', 'Spq9oO547lyR6M-b1W8w4T'],
    ruleIntervalStepper: '801nVinUhilgvkeyBCn33n',
    ruleRows: ['lGc3vetwh0w2BYaI2kiiXb', 'ejRh-lV6ofOUgbLFUp3cRs'],
    ruleValue: 'HuNPeuHaUBxMPwHJv5rM6c',
    ruleValueFace: 'HkefRlqgzIgmImpAYIjOtY',
    saveNotice: 'xhvw1ozTLKfOfn6ocCharj',
    searchField: 'jgkW1pWdMfoHpI52szW6vJ',
    tabBody: 'ibj3LhlxVK0zOh7K8DT1M6',
    taskEditor: ['hQ3uQeygxgRYb14aykzGoe', 'JwalkDwcgL4Y-Z16wI28YO']
  }),
  TaskMenu: sheet('schedule', 'src/client/TaskMenu', { list: 'JK8rNtTP694hptasYhACTu', viewport: 'VyIbgKgDaZv5yAufCvw-lw' }),
  TerminalGuide: sheet('sidebar-terminal', 'src/client/TerminalGuide', {
    entry: 'ugy1DwoRnfalC38hv2QTLJ',
    main: 'BoD0UHI4WWrc1sYEhDoBOT',
    menu: 'qqYU5zLFRlqMEItlW2kyTn',
    text: 'y3lGMDwOVgIS3V61HAzbGg',
    titleRow: 'wm2Z9KARLNlZ565RbDJEAh',
    trigger: 'TRW2hDR7WdOdkub5Pj9uhS'
  }),
  ToolDetails: sheet('tool', 'src/client/tool/components/ToolDetails', { badge: 'dcA1zET0Mn2U9SBK272O8x' }),
  Translation: sheet('@deepseek-ai/dsh-experimental-client-ui-cot-translation', 'src/client/Translation', {
    toolbar: ['-cSY4LMWVxwe5_-D3mam30', 'B-cze3RBK0gSSzVpHJsn3n'],
    viewToggle: 't5wzj_KTM3MGAhO98p3Ju4'
  }),
  UploadRow: sheet('settings-session-log', 'src/client/UploadRow', { row: 'L8fqUDoQEGZOZC_m1aCSq0' }),
  WelcomeNotice: sheet('settings-models', 'src/client/WelcomeNotice', {
    actions: 'H6g4-FmTFTEgE2vLZAdAzb',
    copy: ['HtCGZGm7Yk92EYSsKA40XJ', 'DASWtcXAUPbWPxpcO7VIm8']
  }),
  WorkspaceBrowser: sheet('workspace', 'src/client/rows/WorkspaceBrowser', {
    archiveActivity: ['8RvbSGLVx9X_hiecjJJ_Si', 'MKiMoIBy2z6N7swbI_1kWH'],
    deleteAction: ['ELMtwFuRZihKcudubn_ldP', '_E_9F__S2nanY8IWd2L52m', 'rD3eb77eLzPvgL6iFPmDHs'],
    iconButton: ['66GStBetjSGZPviF1K6tXl', 'ms67rjBJwl9s9i0JGV_-_g', 'q_SYwyOuJNLaTK3HCpVqz5', 'hO9a0tzOFUUdOfZpYdy3Y0', '5AxrysJcJLr5KzW-ssi4tc'],
    listArea: ['96AVSwpvEVf2-UKCuiJmx9', 'K3aA6mMFbCWJIafasZCEhu', 'I301TGUld84HtU3k0hqTQJ', 'cXef0tTAYbNEQ6aYfQChbS', 'ghmm3sYjFdwTNzTvsh7ODy'],
    renameInput: ['1UnmhiCL4rYSI2ONrn6ruf', 'lETNdib5NNMW9-S9-lKg0A'],
    search: ['PpV4HKYGSCJST8rr-3-0FZ', '5bFFfw25djlP--3uYn4ess', 'bRTOv08tArXf59-EyBt7BQ', 'aGQ-CDwKlDtSA6ZhXQTi62', 'Oez1OTnrp3mEwU5GdIN_4Q'],
    searchExpanded: ['xTJA8gPZR7A66uSUPbFC3a', 'rIJhzfu9rOKrNhluD9uJsR', 'bX2WpPhPb0cdaxeou5iOCF', 'RzmzhYOcjHCnY8RozQ2u7z', 'jSwfgsATpiLb7EmplWVJpz'],
    searchInput: ['Gk4gTHfqtVBd6RAFGWa5_j', 'ixy4u_r7IuVd8qGNdDQ-92', 'jd8Sb0IWZan-cvIckMjCyx', 'aCO__XCzlAuYiOJNB3mT7d', 'CIwiRUJ3YkB1l9NLumJAGI'],
    searchTree: 'FxNE4TzX0RrCPq2f1Nm9lL',
    wide: ['2-Fxvq77Z5XcGApiw_MqnU', 'cFl9I7Qsvg9P3fEGAsmoGr', 'q8zhv3Z0_EGrvQnkfx16zt', 'mNKx9GN4-ijjftaYe4q3m_', 'zvZR2wrL0NgD94eVqUG2E7']
  }),
  WorktreeProgress: sheet('worktree', 'src/client/WorktreeProgress', { card: '9cejM8VPGRYuc7hB2okHMR' })
}
export type Module = keyof typeof modules
export type ModuleRef = (typeof modules)[Module]
