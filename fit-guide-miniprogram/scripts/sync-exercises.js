const fs = require('node:fs')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const source = path.resolve(root, '../assets/exercises-dataset/data/exercises-zh.json')
const target = path.join(root, 'data', 'exercises.js')
const data = JSON.parse(fs.readFileSync(source, 'utf8'))
const required = [
  'id',
  'name',
  'category',
  'equipment',
  'primaryMuscles',
  'secondaryMuscles',
  'image',
  'gif',
  'steps'
]
const isMediaAddress = (value) => (
  typeof value === 'string' && (value.startsWith('cloud://') || /^https?:\/\//i.test(value))
)

if (!Array.isArray(data.exercises) || !data.exercises.length) {
  throw new Error('exercises-zh.json 中没有动作数据')
}
if (!Number.isInteger(data.version) || data.version < 1) {
  throw new Error('动作目录 version 必须是正整数')
}

const ids = new Set()
for (const [index, exercise] of data.exercises.entries()) {
  const missing = required.filter((key) => exercise[key] === undefined || exercise[key] === '')
  if (missing.length) throw new Error(`第 ${index + 1} 个动作缺少字段：${missing.join(', ')}`)
  if (typeof exercise.id !== 'string' || exercise.id.length > 64
      || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(exercise.id)) {
    throw new Error(`动作 id 格式不合法：${exercise.id}`)
  }
  if (ids.has(exercise.id)) throw new Error(`动作 id 重复：${exercise.id}`)
  if (!isMediaAddress(exercise.image) || !isMediaAddress(exercise.gif)) {
    throw new Error(`动作媒体必须使用 HTTP(S) 地址或 CloudBase fileID：${exercise.id}`)
  }
  ids.add(exercise.id)
}

// Keep a single copy of each media directory, with a fallback for mixed hosts.
function commonDirectory(field) {
  const url = data.exercises[0][field]
  const prefix = url.slice(0, url.lastIndexOf('/') + 1)
  return data.exercises.every(item => item[field].startsWith(prefix)) ? prefix : ''
}

const imageBase = commonDirectory('image')
const gifBase = commonDirectory('gif')
const { exercises, ...metadata } = data
const rows = exercises.map(item => JSON.stringify({
  ...item,
  image: item.image.slice(imageBase.length),
  gif: item.gif.slice(gifBase.length)
}))
const output = `// 由 scripts/sync-exercises.js 从 assets/exercises-dataset/data/exercises-zh.json 生成。
const exercises = [
${rows.join(',\n')}
]
const imageBase = ${JSON.stringify(imageBase)}
const gifBase = ${JSON.stringify(gifBase)}
for (const item of exercises) {
  item.image = imageBase + item.image
  item.gif = gifBase + item.gif
}
module.exports = ${JSON.stringify(metadata)}
module.exports.exercises = exercises
`

if (process.argv.includes('--check')) {
  if (fs.readFileSync(target, 'utf8').replace(/\r\n/g, '\n') !== output) {
    throw new Error('小程序动作目录未同步，请运行 scripts/sync-exercises.js')
  }
  console.log(`动作目录检查通过：${data.exercises.length} 个动作`)
} else {
  fs.writeFileSync(target, output)
  console.log(`已同步 ${data.exercises.length} 个动作到 ${path.relative(root, target)}`)
}
