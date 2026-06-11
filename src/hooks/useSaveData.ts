type Grade = 'S' | 'A' | 'B' | 'C'

interface MissionSave {
  cleared: boolean
  bestScore: number
  bestGrade: Grade | null
}

interface SaveData {
  missions: Record<number, MissionSave>
}

const SAVE_KEY = 'pang_save'

function defaultMissionSave(): MissionSave {
  return { cleared: false, bestScore: 0, bestGrade: null }
}

function loadRaw(): SaveData {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (raw) return JSON.parse(raw) as SaveData
  } catch {
    // 파싱 실패 시 초기값
  }
  return { missions: {} }
}

function persist(data: SaveData): void {
  localStorage.setItem(SAVE_KEY, JSON.stringify(data))
}

const GRADE_ORDER: Grade[] = ['C', 'B', 'A', 'S']

function betterGrade(a: Grade | null, b: Grade | null): Grade | null {
  if (!a) return b
  if (!b) return a
  return GRADE_ORDER.indexOf(a) >= GRADE_ORDER.indexOf(b) ? a : b
}

export function useSaveData() {
  function getMission(id: number): MissionSave {
    const data = loadRaw()
    return data.missions[id] ?? defaultMissionSave()
  }

  function saveMission(id: number, score: number, grade: Grade): void {
    const data = loadRaw()
    const prev = data.missions[id] ?? defaultMissionSave()
    data.missions[id] = {
      cleared: true,
      bestScore: Math.max(prev.bestScore, score),
      bestGrade: betterGrade(prev.bestGrade, grade),
    }
    persist(data)
  }

  function isUnlocked(id: number): boolean {
    if (id === 1) return true
    const data = loadRaw()
    return data.missions[id - 1]?.cleared === true
  }

  return { getMission, saveMission, isUnlocked }
}
