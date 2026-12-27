/**
 * All placeholder copy lives here.
 * Replace "你的名字", the biography, the email address and the example
 * notes with your own information before publishing.
 */
export const siteConfig = {
  name: "你的名字",
  description:
    "你的名字的个人主页：记录正在学习的技术、读过的书，以及生活里值得驻足的瞬间。",
  email: "hello@example.com",
  nav: [
    { label: "关于", href: "#about" },
    { label: "近况", href: "#now" },
    { label: "文章", href: "#writing" },
    { label: "联系", href: "#contact" },
  ],
  hero: {
    eyebrow: "PERSONAL HOMEPAGE — 2026",
    titleLines: ["在代码与文字之间，", "留一块自留地。"],
    lead: "你好，我是你的名字。这里记录我走过的路、正在学习的事，以及那些值得慢慢说给你听的思考。",
    primaryAction: { label: "认识我", href: "#about" },
    secondaryAction: { label: "看看近况", href: "#now" },
    keywords: ["技术", "阅读", "生活观察"],
    aside: {
      label: "NOW / 此刻",
      index: "01 — 01",
      glyph: "记",
      stamp: "FIELD NOTES",
      note: "正在把脑子里零散的想法，\n整理成可以分享的页面。",
      meta: [
        { label: "状态", value: "持续构建中" },
        { label: "坐标", value: "地球某处" },
      ],
      footer: "缓慢但持续地更新",
    },
  },
  about: {
    label: "01 — ABOUT",
    titleLines: ["你好，", "很高兴在这里", "遇见你。"],
    paragraphs: [
      "这是一段属于你的自我介绍。可以写写你是谁、正在做什么，以及这个博客为什么存在。",
      "我相信好的表达不必喧哗。把复杂的事讲清楚，把真实的感受留下来，就是这片自留地的意义。",
    ],
    facts: [
      { label: "身份", value: "独立开发者 / 写作者" },
      { label: "关注", value: "产品、设计与文字" },
      { label: "坐标", value: "地球某处" },
      { label: "状态", value: "保持好奇，持续构建" },
    ],
  },
  now: {
    label: "02 — NOW",
    titleLines: ["最近在做的", "几件小事。"],
    intro: "一些正在进行的、不必着急完成的小事。",
    items: [
      {
        index: "01",
        tag: "构建",
        title: "搭建这个主页",
        description: "用 Next.js 把想法落成一个轻快、克制的静态页面，安放在 GitHub Pages 上。",
      },
      {
        index: "02",
        tag: "学习",
        title: "把输入变成笔记",
        description: "读完、试过的东西，试着用自己的话重新讲一遍，让它们真正留下来。",
      },
      {
        index: "03",
        tag: "写作",
        title: "准备第一篇文章",
        description: "不急着动笔，先找到一个值得认真回答的问题，然后诚实地写下它。",
      },
    ],
  },
  writing: {
    label: "03 — WRITING",
    titleLines: ["写下来的，", "才算真正想过。"],
    intro: "技术笔记、阅读札记，或者某个普通下午的灵光一闪，都会慢慢收录在这里。",
    empty: {
      tag: "COMING SOON",
      glyph: "待",
      title: "第一篇文章还在路上。",
      description: "等它准备好，会出现在这里。",
    },
  },
  contact: {
    label: "04 — CONTACT",
    titleLines: ["如果你也对这些话题", "感兴趣，欢迎来信。"],
    lead: "无论是交流想法、指出文章里的错误，还是单纯打个招呼，我都很乐意收到你的消息。",
  },
  footer: {
    note: "保持好奇，持续记录。",
    backToTop: "回到顶部",
  },
} as const;
