const { getTrainingPlans, getExercise } = require('./api')

// Live only for the current app process. Editing a plan never alters a running session.
const sessions = new Map()

function openWorkout(id) {
  wx.navigateTo({ url: '/pages/workout/workout?id=' + encodeURIComponent(id) })
}

function hasWorkout(plan) {
  return sessions.has(plan.id)
}

function discardWorkout(id) {
  sessions.delete(id)
}

function startWorkout(id) {
  if (sessions.has(id)) return sessions.get(id)
  const plan = getTrainingPlans().find(item => item.id === id)
  if (!plan) throw new Error('计划不存在或已删除')
  const items = plan.exercises.map(({ exerciseId, setCount }) => {
    const { name, equipment } = getExercise(exerciseId).exercise
    return { exerciseId, name, equipment, setCount }
  })
  const session = { id, name: plan.name, items, logs: [], restUntil: 0, weight: '', reps: '' }
  sessions.set(id, session)
  return session
}

// Derive the cursor from completed sets so undo also works across exercise boundaries.
function cursor(session) {
  let offset = session.logs.length
  for (let index = 0; index < session.items.length; index++) {
    const item = session.items[index]
    if (offset < item.setCount) return { item, index, set: offset + 1 }
    offset -= item.setCount
  }
  return null
}

function completeSet(session, now) {
  const current = cursor(session)
  if (!current || session.restUntil > now) return
  const { index, set, item } = current
  const { weight, reps } = session
  if (weight !== '' && !/^\d{1,3}(\.\d{1,2})?$/.test(weight)) throw new Error('重量请填 0 至 999.99 kg，或留空')
  if (reps !== '' && (!/^\d{1,3}$/.test(reps) || Number(reps) < 1)) throw new Error('次数请填 1 至 999，或留空')
  session.logs.push({ index, set, weight, reps })
  if (item.setCount === set) {
    session.weight = ''
    session.reps = ''
  }
  session.restUntil = cursor(session) ? now + 60000 : 0
}

function undoSet(session) {
  const last = session.logs.pop()
  if (!last) return
  session.weight = last.weight
  session.reps = last.reps
  session.restUntil = 0
}

module.exports = { openWorkout, hasWorkout, discardWorkout, startWorkout, cursor, completeSet, undoSet }
