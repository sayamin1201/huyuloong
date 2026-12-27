/**
 * All visible copy lives here.
 * Replace "你的名字", the biography, the email address and the example
 * notes with your own information before publishing.
 */
export const siteConfig = {
  name: "筱梦saya",
  brand: "筱梦saya",
  description:
    "筱梦saya的个人主页：记录正在学习的技术、读过的书，以及生活里值得驻足的瞬间。",
  email: "huyulong2000@qq.com",
  github: "https://github.com/sayamin1201/huyuloong",
  githubHandle: "@sayamin1201",
  nav: [
    { label: "关于", href: "/about/" },
    { label: "近况", href: "/now/" },
    { label: "文章", href: "/writing/" },
    { label: "联系", href: "/contact/" },
  ],
  hero: {
    bootLines: [
      { prompt: ">", text: "personal_site.exe --boot" },
      { prompt: ">", text: "loading curiosity........", status: "[ok]" },
      { prompt: ">", text: "mounting notebooks......", status: "[ok]" },
      { prompt: ">", text: "connecting ideas........", status: "[ok]" },
      { prompt: ">", text: "welcome, visitor." },
    ],
    titleLines: [
      { text: "CODE", variant: "outline" },
      { text: "BLOG.", variant: "fill" },
    ],
    lead: "你好，我是筱梦saya。这里记录我走过的路、正在学习的事，以及那些值得慢慢说给你听的思考。",
    primaryAction: { label: "认识我", href: "/about/" },
    secondaryAction: { label: "看看近况", href: "/now/" },
    aside: {
      label: "// NOW_CARD.LOG",
      stamp: "NOW_PLAYING",
      glyph: "记",
      note: "正在把脑子里零散的想法，\n整理成可以分享的页面。",
      badge: "持续构建中",
      meta: [
        { label: "STATE", value: "BUILDING" },
        { label: "MODE", value: "SLOW & STEADY" },
      ],
    },
  },
  ticker: [
    { text: "[ NOW BUILDING ]", tone: "lime" },
    { text: "CODE / NOTES / IDEAS", tone: "default" },
    { text: "STAY CURIOUS", tone: "orange" },
    { text: "PERSONAL SPACE — EST. 2026", tone: "default" },
    { text: "UPDATE IN PROGRESS", tone: "lime" },
    { text: "READ / THINK / MAKE", tone: "orange" },
  ],
  about: {
    eyebrow: "01 — ABOUT / 关于",
    titleLines: ["你好，", "很高兴在这里", "遇见你。"],
    paragraphs: [
      "这是一段属于筱梦saya的自我介绍。可以写写我是谁、正在做什么，以及这个博客为什么存在。",
      "我相信好的表达不必喧哗。把复杂的事讲清楚，把真实的感受留下来，就是这片自留地的意义。",
    ],
    tags: ["TECH / 技术", "READING / 阅读", "LIFE / 观察"],
    facts: [
      { label: "身份 / ROLE", value: "独立开发者 / 写作者" },
      { label: "关注 / FOCUS", value: "产品、设计与文字" },
      { label: "坐标 / BASE", value: "地球某处" },
      { label: "状态 / STATUS", value: "保持好奇，持续构建" },
    ],
  },
  now: {
    eyebrow: "02 — NOW / 近况",
    titleLatin: "NOW",
    titleCn: "近况",
    intro: "一些正在进行的、不必着急完成的小事。",
    items: [
      {
        index: "01",
        tag: "构建",
        tone: "orange",
        meta: "BUILDING · IN PROGRESS",
        title: "搭建这个主页",
        description: "用 Next.js 把想法落成一个轻快、克制的静态页面，安放在 GitHub Pages 上。",
        code: "// ship small, learn slowly",
      },
      {
        index: "02",
        tag: "学习",
        tone: "teal",
        meta: "LEARNING · ONGOING",
        title: "把输入变成笔记",
        description: "读完、试过的东西，试着用自己的话重新讲一遍，让它们真正留下来。",
        code: "// read, rebuild, remember",
      },
      {
        index: "03",
        tag: "写作",
        tone: "pink",
        meta: "WRITING · SOON",
        title: "准备第一篇文章",
        description: "不急着动笔，先找到一个值得认真回答的问题，然后诚实地写下它。",
        code: "// waiting for the first entry",
      },
    ],
  },
  writing: {
    eyebrow: "03 — WRITING / 写作",
    titleLines: ["写下来的，", "才算真正想过。"],
    intro: "技术笔记、阅读札记，或者某个普通下午的灵光一闪，都会慢慢收录在这里。",
    empty: {
      tag: "COMING SOON",
      glyph: "待",
      title: "第一篇文章还在路上。",
      description: "等它准备好，会出现在这里。",
      code: "// writing_buffer: waiting for the first entry",
    },
  },
  contact: {
    eyebrow: "04 — CONTACT / 联系",
    titleLines: ["如果你也对这些", "话题感兴趣，", "欢迎来信。"],
    lead: "无论是交流想法、指出文章里的错误，还是单纯打个招呼，我都很乐意收到你的消息。",
    status: "OPEN TO NEW THOUGHTS",
  },
  footer: {
    status: "connection closed.",
    note: "保持好奇，持续记录。",
    noteEn: "STAY CURIOUS. KEEP BUILDING.",
    backToTop: "回到顶部",
  },
} as const;
