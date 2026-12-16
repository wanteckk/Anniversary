const australiaPhoto = new URL("../Asset/Travel Card/travel-card-australia.jpg", import.meta.url).href
const bulgariaPhoto = new URL("../Asset/Travel Card/travel-card-bulgaria.jpg", import.meta.url).href
const japanPhoto = new URL("../Asset/Travel Card/travel-card-japan.jpg", import.meta.url).href
const malaysiaPhoto = new URL("../Asset/Travel Card/travel-card-malaysia.jpg", import.meta.url).href
const maldivesPhoto = new URL("../Asset/Travel Card/travel-card-maldives.jpg", import.meta.url).href
const parisPhoto = new URL("../Asset/Travel Card/travel-card-paris.jpg", import.meta.url).href
const queenstownPhoto = new URL("../Asset/Travel Card/travel-card-queenstown.jpg", import.meta.url).href
const santoriniPhoto = new URL("../Asset/Travel Card/travel-card-santorini.jpg", import.meta.url).href
const singaporePhoto = new URL("../Asset/Travel Card/travel-card-singapore.jpg", import.meta.url).href
const switzerlandPhoto = new URL("../Asset/Travel Card/travel-card-switzerland.jpg", import.meta.url).href
const taiwanPhoto = new URL("../Asset/Travel Card/travel-card-taiwan.jpg", import.meta.url).href
const venicePhoto = new URL("../Asset/Travel Card/travel-card-venice.jpg", import.meta.url).href

export type Memory = {
  month: string
  title: string
  date?: string
  location?: string
  photos: string[]
  note: string
}

export const memories: Memory[] = [
  {
    month: "第 1 个月",
    title: "我们的开始",
    date: "2025.01",
    location: "第一次约会",
    photos: [malaysiaPhoto],
    note: "那时的我们，刚刚在一起。一切都很新鲜，也很甜。",
  },
  {
    month: "第 2 个月",
    title: "海风里的约定",
    date: "2025.02",
    location: "圣托里尼",
    photos: [santoriniPhoto],
    note: "我们把想去的地方写进未来，也把今天的海风好好收藏。",
  },
  {
    month: "第 3 个月",
    title: "在岛屿相遇",
    date: "2025.03",
    location: "台湾",
    photos: [taiwanPhoto],
    note: "一路吃吃走走，平凡的日子因为身边是你而闪闪发光。",
  },
  {
    month: "第 4 个月",
    title: "袋鼠与落日",
    date: "2025.04",
    location: "澳大利亚",
    photos: [australiaPhoto],
    note: "我们在南半球看了一场很大的落日，也笑了一整个下午。",
  },
  {
    month: "第 5 个月",
    title: "湖边慢慢走",
    date: "2025.05",
    location: "皇后镇",
    photos: [queenstownPhoto],
    note: "没有赶行程的那一天，牵着手走很久，就是最好的风景。",
  },
  {
    month: "第 6 个月",
    title: "樱花季的信",
    date: "2025.06",
    location: "日本",
    photos: [japanPhoto],
    note: "花瓣落下的时候，我偷偷许愿，希望以后每个春天都有你。",
  },
  {
    month: "第 7 个月",
    title: "把浪漫寄到巴黎",
    date: "2025.07",
    location: "巴黎",
    photos: [parisPhoto],
    note: "我们在陌生街角分享一块甜点，连迷路都变成了纪念日。",
  },
  {
    month: "第 8 个月",
    title: "夜色刚刚好",
    date: "2025.08",
    location: "新加坡",
    photos: [singaporePhoto],
    note: "城市的灯一盏一盏亮起来，而我最喜欢的是你眼睛里的光。",
  },
  {
    month: "第 9 个月",
    title: "水城的倒影",
    date: "2025.09",
    location: "威尼斯",
    photos: [venicePhoto],
    note: "船桨划开水面，也划开了我们共同生活里新的章节。",
  },
  {
    month: "第 10 个月",
    title: "把夏天留住",
    date: "2025.10",
    location: "马尔代夫",
    photos: [maldivesPhoto],
    note: "蓝色的海和柔软的云，提醒我幸福其实可以这么具体。",
  },
  {
    month: "第 11 个月",
    title: "雪落在肩上",
    date: "2025.11",
    location: "瑞士",
    photos: [switzerlandPhoto],
    note: "天很冷，但我们把手握得很紧，走过的每一步都很温暖。",
  },
  {
    month: "第 12 个月",
    title: "下一站，还是我们",
    date: "2025.12",
    location: "保加利亚",
    photos: [bulgariaPhoto],
    note: "一年只是序章。谢谢你和我一起出发，下一页也请多多指教。",
  },
]
