import { say, type Passage } from '../../types.ts'

const night = { chapter: 3, section: '第三声钟' } as const
const dawn = { chapter: 3, section: '城门未开' } as const

export const third: Passage[] = [
  { ...night, id: 'nightfall', place: 'west', beats: [
    { kind: 'scene' },
    '西市的店门已落闩，檐下的鱼灯却还亮着，半截尾巴在风里扑腾。',
    '我踩到一级矮石阶，手心里那个西字被汗水晕成了一小片青。',
  ], next: { decision: 'confide', routes: { map: 'map-aid', register: 'register-aid' } } },
  { ...night, id: 'map-aid', place: 'west', beats: [
    say('prince', 0, '我在这里。'),
    '他从屋檐下走出来，把袖口干净的一角递到我掌边。',
    say('princess', 0, '写得不大好看，你还认得这个字？'),
    say('prince', 1, '路是我画的，你走到了这里，我就认得。'),
    '图上原是茶摊的位置新支起一张长桌，两个生面孔正在那里查验门帖。',
    say('prince', 2, '我下午来过，那时这里只有卖凉茶的阿婆。'),
  ], next: 'listen' },
  { ...night, id: 'register-aid', place: 'west', beats: [
    say('maid', 2, '殿下，这边，娘娘让我再带一句话。'),
    say('maid', 0, '她说想不明白就回来一起想，一晚上用不完一辈子的聪明。'),
    '这话太像妈妈了，我抿着嘴，还是笑出了一点声音。',
    '阿酿借灯摊开值册，照着长桌前挂的木牌一一核对。',
    say('maid', 2, '该来当值的两个人都在卖茶的摊子边坐着，倒是生人占了他们的位子。'),
  ], next: 'listen' },
  { ...night, id: 'listen', place: 'west', beats: [
    '城头一声钟响，石桥上卖夜粥的人家也开始收拾摊子。',
  ], next: { decision: 'dream', routes: { bell: 'recall-bell', route: 'recall-route' } } },
  { ...night, id: 'recall-bell', place: 'west', beats: [
    '我等到第三声，果然听见那个熟悉的、略带嘶哑的尾音。',
    '可钟楼上的灯一直熄着，声音竟是从檐下的长桌后传出来的。',
    say('princess', 2, '我在梦里听过它，这次有人拿小锣学城钟。'),
  ], next: 'commotion' },
  { ...night, id: 'recall-route', place: 'west', beats: [
    '我顺着梦里那位将军看过的方向望去，缺尾的鱼灯刚刚被人吹灭。',
    '灯影一空，送帖人便从小巷探出头，朝长桌那边招了招手。',
    say('princess', 2, '我知道那条巷子通到哪儿，梦里有人怕我看见它。'),
  ], next: 'commotion' },
  { ...night, id: 'commotion', place: 'west', beats: [
    '一个跑腿的少年从长桌边转身就跑，带得桌角的小锣直往地上滚。',
    '收摊的人听错了信号，一齐往城门边挤，卖粥的小姑娘被挡在了车后。',
    { kind: 'choice', decision: 'night', text: '一盏灯的光只照得到一边。', options: [
      { id: 'people', text: '先把孩子和百姓带离人群', next: 'witness' },
      { id: 'letter', text: '跟上那个送帖的少年', next: 'seal' },
    ] },
  ] },
  { ...dawn, id: 'witness', place: 'west', beats: [
    say('princess', 2, '牵住我的手，咱们先去石阶上找你娘。'),
    '小姑娘攥着我的小指，一边走一边回头，说那面小锣是她爹卖粥用的。',
    '等卖粥人把女儿抱稳，我蹲下来，才听完她急着说的另一桩事。',
    '天还亮着的时候，长桌边的人给了她一文钱，请她把原来的白门帖拿去包粥碗。',
    '她从筐底摸出那张沾了米粒的白帖，日期正是今天，西门一栏明明写着照旧。',
    say('princess', 1, '谢谢你，这回是你帮了我的忙。'),
    '她把一颗热栗子塞进我的手心，要我也快回家。',
  ], next: 'settle' },
  { ...dawn, id: 'seal', place: 'west', beats: [
    '我叫身边的人帮忙引开人群，自己追着少年的鞋声拐进巷里。',
    '他在卖灯的摊前摔了一跤，一叠门帖和几只竹骨灯滚作一团。',
    say('princess', 0, '你先站起来，膝盖都磕破了。'),
    '他不敢抬头，只把攥皱的纸塞给我，说有人给了铜钱，让他跑这一趟。',
    '半张纸是昨日的迎使座次，另一半却成了今晚临时换值的调令。',
    '纸边的宫印恰好从中断开，朱色还蹭在少年的拇指上。',
    say('princess', 2, '走吧，回家把伤洗一洗。'),
    '他跑出两步，回头替我扶正了欲倒的鱼灯。',
  ], next: 'settle' },
  { ...dawn, id: 'settle', place: 'west', beats: [
    '原本当值的门官收走了长桌，城门依旧紧闭，赶早市的人陆续在石阶下摆起摊子。',
  ], next: { decision: 'confide', routes: { map: 'goodnight-prince', register: 'goodnight-maid' } } },
  { ...dawn, id: 'goodnight-prince', place: 'west', beats: [
    '尉迟纵陪我走到宫墙外才松开一直替我托着的灯。',
    say('prince', 0, '今夜这一段路，要我补在图上吗？'),
    say('princess', 1, '留着吧，明天我们一起画。'),
    say('prince', 1, '好，我等你。'),
  ], next: 'morning' },
  { ...dawn, id: 'goodnight-maid', place: 'west', beats: [
    '阿酿合上值册，扯了扯我的袖口，悄悄打了个长长的哈欠。',
    say('maid', 1, '答应娘娘带我回去吃早饭，这回可算没食言。'),
    say('princess', 1, '走快点，首功该吃头一个玉露团。'),
    '她往前跑了两步，又回来拉住了我的手。',
  ], next: 'morning' },
  { ...dawn, id: 'morning', musicCue: 'night', place: 'palace', beats: [
    '我回到琇坤宫时，灯芯已经结了一朵小小的花。',
  ], next: { decision: 'night', routes: { people: 'report-witness', letter: 'report-seal' } } },
  { ...dawn, id: 'report-witness', musicCue: 'night', place: 'palace', beats: [
    '娘亲接过沾着米粒的白帖，将它和昨日收到的调令并排放好。',
    say('queen', 0, '两张都是真的宫纸，有人趁黄昏收帖的时候，换走了原来那张。'),
  ], next: 'doubt' },
  { ...dawn, id: 'report-seal', musicCue: 'night', place: 'palace', beats: [
    '娘亲把那半张残令移到迎使座次的缺口边，两道纸纹丝丝合拢。',
    say('queen', 0, '这枚印出自宫中，换帖的人能碰到我的书案。'),
  ], next: 'doubt' },
  { ...dawn, id: 'doubt', musicCue: 'dream', place: 'palace', beats: [
    say('queen', 1, '余下的天亮再查，先把手伸出来给娘暖暖。'),
    '我摊开手，那个西字只剩一点淡墨了。',
    '窗外送来真正的晨钟，第三声也带着那个熟悉的、碎开的小尾巴。',
    '也许梦里城破的那一天，还在我们前头。',
    '我想起那个丢了鞋的孩子，她今晚应当还睡在自己的床上。',
    '指尖一热，娘亲把一个刚蒸好的玉露团放进了我的掌心。',
    '我忽然想再去见见那位自称张扬的将军，问他那一句好久不见，究竟是多久。',
    { kind: 'ending' },
  ] },
]
