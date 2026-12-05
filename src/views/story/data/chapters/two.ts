import { say, type Passage } from '../../types.ts'

const chapter = { chapter: 2, section: '门上旧痕' } as const
const lantern = { chapter: 2, section: '西门来信' } as const

export const second: Passage[] = [
  { ...chapter, id: 'evening', place: 'garden', beats: [
    '回琇坤宫的路上，我把舜华夹进书页，扭头问阿酿那位北宁五王子的事。',
    say('maid', 0, '听说他打小身子弱，北宁王就挑了他来南安为质。'),
    say('princess', 0, '他说起十一岁那年的事，倒像才过去没多久。'),
    say('maid', 0, '过了好几年啦，他来的那天我记得真切，那时殿下还够不着西门的门环呢。'),
    '阿酿比画了一下我的旧身高，我试着想象那个先我一步长大的枝枝。',
  ], next: 'order' },
  { ...chapter, id: 'order', musicCue: 'night', place: 'palace', beats: [
    '第二日午后，娘亲坐在窗下核对迎使的座次，顺手把最末一颗玉露团推到了案边。',
    say('queen', 1, '回来得正好，替娘吃掉它，省得太医念叨。'),
    '我刚咬下一口，一封盖着朱印的门帖从纸堆里滑到脚下。',
    say('princess', 0, '明日北宁使团从东门入城，为什么西门今晚就要换值？'),
    say('queen', 0, '我午后批过的是东门的名册，西门没有更鼓换班的规矩。'),
    '门帖上的「西」字墨色稍深，纸背还有被刮起的细毛。',
    say('queen', 2, '枝枝，这封帖子的事，先只和信得过的人讲。'),
    '她把信封收进袖中，指腹沾了一点红，像初见那日替我擦掉的点心印。',
  ], next: 'garden-return' },
  { ...chapter, id: 'garden-return', place: 'garden', beats: [
    '日头还剩一线，我从花窗探出脸，树下那个人果然还在。',
    say('prince', 1, '九公主昨日说罩着我，今日倒先躲到了窗后。'),
    say('princess', 1, '我这是来巡视自己罩着的地盘。'),
  ], next: { decision: 'garden', routes: { flower: 'kept-petal', north: 'kept-chestnut' } } },
  { ...chapter, id: 'kept-petal', place: 'garden', beats: [
    '他从书里取出半片压平的舜华，给我看花梗旁一枚水滴似的小斑。',
    say('prince', 1, '这是我们合过的半天，我想留着。'),
    '我的那半片也在袖中的书里，两片拼起来，还真能对得上。',
  ], next: 'who' },
  { ...chapter, id: 'kept-chestnut', place: 'garden', beats: [
    '尉迟纵摸出一个油纸包，三颗糖栗子还带着热气。',
    say('prince', 1, '这里没有结冰的河，先欠你半桩约。'),
    '我把最圆的一颗塞回他手里，他剥得很慢，嘴角却一直扬着。',
  ], next: 'who' },
  { ...lantern, id: 'who', musicCue: 'night', place: 'garden', beats: [
    '远处传来关市的梆子，我的胃忽然缩紧，梦里那道城门也是这个颜色。',
    '廊另一头，阿酿提着灯笼等我，尉迟纵也顺着我的目光看向西边。',
    { kind: 'choice', decision: 'confide', text: '天快黑了，我得让一个人知道我在担心什么。', options: [
      { id: 'map', text: '向尉迟纵说起城门的梦', next: 'old-map' },
      { id: 'register', text: '托阿酿回宫求一份名册', next: 'old-register' },
    ] },
  ] },
  { ...lantern, id: 'old-map', musicCue: 'night', place: 'garden', beats: [
    say('princess', 2, '我梦见西门出了事，想亲眼看一眼那里的百姓。'),
    '说到梦里的白马时我停了停，总觉得当着他提另一个人的名字，有点奇怪。',
    say('prince', 2, '你在梦里走得出去吗？'),
    say('princess', 0, '我醒得太早，还不知道。'),
    '他摊开一张画满小鸟的旧纸，翻过来，背面竟是西市的街巷。',
    say('prince', 0, '画鸟得等，我没事就把看得见的路也画下来了。'),
    say('prince', 1, '带上它，三更前我在石阶下等你。'),
    '他仔细折了两道，把纸图放进我摊开的手心。',
  ], next: 'ink' },
  { ...lantern, id: 'old-register', musicCue: 'night', place: 'palace', beats: [
    say('princess', 2, '阿酿，替我问娘亲借午后那本值册，我想对一对名字。'),
    say('maid', 0, '我陪殿下去，借册子总得有个人记得还。'),
    '娘亲听完没问我又做了什么怪梦，只把那份盖过印的底册卷好。',
    say('queen', 0, '只看门上的人，起了争执便把这册子举给他们的领班看。'),
    say('queen', 1, '还有一件，带阿酿回来吃早饭。'),
    say('maid', 1, '我就知道娘娘舍不得她那碟玉露团。'),
    '阿酿把灯芯挑亮，说她会先到西门石阶下等我。',
  ], next: 'ink' },
  { ...lantern, id: 'ink', musicCue: 'night', place: 'palace', beats: [
    '我在掌心写了一个小小的「西」，免得自己一觉醒来又只顾着赶早读。',
    '拉开殿门前，我回头看了一眼，窗纸上还映着娘亲坐在灯边的影子。',
    '这回我想让她知道，我出去做什么，也一定会回来。',
  ], next: 'nightfall' },
]
