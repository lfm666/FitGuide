const catalog = require('../data/exercises')
const plansKey = 'trainingPlans'

function getCatalog() {
  return catalog
}

function getCategories() {
  return [...new Set(catalog.exercises.map(({ category }) => category))]
}

function getEquipments() {
  return [...new Set(catalog.exercises.map(({ equipment }) => equipment))]
}

function getExercise(id) {
  if (typeof id !== 'string' || !id) {
    const error = new Error('动作 ID 无效')
    error.code = 'INVALID_EXERCISE_ID'
    throw error
  }
  const exercise = catalog.exercises.find((item) => item.id === id)
  if (!exercise) {
    const error = new Error('动作不存在')
    error.code = 'EXERCISE_NOT_FOUND'
    throw error
  }
  return { version: catalog.version, disclaimer: catalog.disclaimer, exercise }
}

function validatePlan(plan) {
  if (!plan || typeof plan.name !== 'string' || !plan.name.trim() || plan.name.trim().length > 50) {
    throw new Error('计划名称需要 1 到 50 个字符')
  }
  if (!Array.isArray(plan.exercises) || !plan.exercises.length || plan.exercises.length > 50) {
    throw new Error('每个计划需要 1 到 50 个动作')
  }
  const ids = new Set()
  for (const item of plan.exercises) {
    if (!item || typeof item.exerciseId !== 'string' || !item.exerciseId || ids.has(item.exerciseId)) {
      throw new Error('计划中的动作 ID 无效或重复')
    }
    if (!Number.isInteger(item.setCount) || item.setCount < 1 || item.setCount > 99) {
      throw new Error('组数需要是 1 到 99 的整数')
    }
    ids.add(item.exerciseId)
  }
}

function getTrainingPlans() {
  const plans = wx.getStorageSync(plansKey)
  if (plans === '' || plans == null) return []
  if (!Array.isArray(plans)) throw new Error('本机训练计划数据格式错误')
  const ids = new Set()
  for (const plan of plans) {
    validatePlan(plan)
    if (typeof plan.id !== 'string' || !plan.id || ids.has(plan.id)) {
      throw new Error('本机训练计划 ID 无效或重复')
    }
    ids.add(plan.id)
  }
  return plans
}

function savePlan(plans, id, plan) {
  validatePlan(plan)
  const saved = {
    id,
    name: plan.name.trim(),
    exercises: plan.exercises.map(({ exerciseId, setCount }) => ({ exerciseId, setCount }))
  }
  wx.setStorageSync(plansKey, [saved, ...plans])
  return saved
}

function createTrainingPlan(plan) {
  const plans = getTrainingPlans()
  if (plans.length >= 50) throw new Error('最多只能创建 50 个训练计划')
  let id = Date.now()
  while (plans.some((item) => item.id === String(id))) id++
  return savePlan(plans, String(id), plan)
}

function withoutPlan(id) {
  const plans = getTrainingPlans()
  const remaining = plans.filter((item) => item.id !== id)
  if (remaining.length === plans.length) throw new Error('训练计划不存在')
  return remaining
}

function updateTrainingPlan(id, plan) {
  return savePlan(withoutPlan(id), id, plan)
}

function deleteTrainingPlan(id) {
  wx.setStorageSync(plansKey, withoutPlan(id))
  return true
}

module.exports = {
  getCatalog,
  getCategories,
  getEquipments,
  getExercise,
  getTrainingPlans,
  createTrainingPlan,
  updateTrainingPlan,
  deleteTrainingPlan
}
