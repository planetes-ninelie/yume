export const places = {
  gate: '扬枝城门', tunnel: '宫墙密道', dorm: '学生宿舍', school: '高三教室',
  palace: '琇坤宫', study: '南安学堂', garden: '朝华苑', west: '扬枝西门',
} as const

export const cast = {
  general: { name: '北宁将军', moods: ['从容', '冷峻', '轻笑'] },
  prince: { name: '尉迟纵', moods: ['沉静', '浅笑', '忧虑'] },
  princess: { name: '刘楚九', moods: ['平静', '欣喜', '坚定'] },
  student: { name: '枝枝', moods: ['出神', '莞尔', '惊讶'] },
  queen: { name: '王后', moods: ['端庄', '温柔', '担忧'] },
  maid: { name: '阿酿', moods: ['认真', '欢喜', '焦急'] },
} as const

export type Actor = keyof typeof cast
export type Place = keyof typeof places
export const chapters = ['扬枝城下', '朝华暮落', '灯下疑城'] as const
export const numerals = ['一', '二', '三'] as const
