import { useState } from 'react'
import MainScreen from './components/MainScreen/MainScreen'
import MissionScreen from './components/MissionScreen/MissionScreen'
import GameScreen from './components/GameScreen/GameScreen'
import ResultScreen from './components/ResultScreen/ResultScreen'
import { MISSIONS, MissionConfig } from './game/missionConfig'
import { useSaveData } from './hooks/useSaveData'

type Screen = 'main' | 'mission' | 'game' | 'result'

export interface GameResult {
  score: number
  cleared: boolean
  grade: 'S' | 'A' | 'B' | 'C' | null
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('main')
  const [selectedMission, setSelectedMission] = useState<MissionConfig>(MISSIONS[0])
  const [result, setResult] = useState<GameResult>({ score: 0, cleared: false, grade: null })
  const { saveMission } = useSaveData()

  function handleClear(score: number, grade: 'S' | 'A' | 'B' | 'C') {
    saveMission(selectedMission.id, score, grade)
    setResult({ score, cleared: true, grade })
    setScreen('result')
  }

  function handleGameOver(score: number) {
    setResult({ score, cleared: false, grade: null })
    setScreen('result')
  }

  function handleRetry() {
    setScreen('game')
  }

  return (
    <>
      {screen === 'main' && (
        <MainScreen
          onStart={() => { setSelectedMission(MISSIONS[0]); setScreen('game') }}
          onMission={() => setScreen('mission')}
        />
      )}
      {screen === 'mission' && (
        <MissionScreen
          onSelect={(mission) => { setSelectedMission(mission); setScreen('game') }}
          onBack={() => setScreen('main')}
        />
      )}
      {screen === 'game' && (
        <GameScreen
          key={selectedMission.id}
          mission={selectedMission}
          onGoMain={() => setScreen('main')}
          onClear={handleClear}
          onGameOver={handleGameOver}
        />
      )}
      {screen === 'result' && (
        <ResultScreen
          result={result}
          onGoMain={() => setScreen('main')}
          onRetry={handleRetry}
        />
      )}
    </>
  )
}
