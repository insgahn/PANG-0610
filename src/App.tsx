import { useState } from 'react'
import MainScreen from './components/MainScreen/MainScreen'
import GameScreen from './components/GameScreen/GameScreen'
import ResultScreen from './components/ResultScreen/ResultScreen'

type Screen = 'main' | 'game' | 'result'

export interface GameResult {
  score: number
  cleared: boolean
  grade: 'S' | 'A' | 'B' | 'C' | null
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('main')
  const [result, setResult] = useState<GameResult>({ score: 0, cleared: false, grade: null })

  return (
    <>
      {screen === 'main' && (
        <MainScreen onStart={() => setScreen('game')} />
      )}
      {screen === 'game' && (
        <GameScreen
          onGoMain={() => setScreen('main')}
          onClear={(score, grade) => { setResult({ score, cleared: true, grade }); setScreen('result') }}
          onGameOver={(score) => { setResult({ score, cleared: false, grade: null }); setScreen('result') }}
        />
      )}
      {screen === 'result' && (
        <ResultScreen result={result} onGoMain={() => setScreen('main')} />
      )}
    </>
  )
}
