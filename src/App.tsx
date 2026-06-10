import { useState } from 'react'
import MainScreen from './components/MainScreen/MainScreen'
import GameScreen from './components/GameScreen/GameScreen'
import ResultScreen from './components/ResultScreen/ResultScreen'

type Screen = 'main' | 'game' | 'result'

export interface GameResult {
  score: number
  cleared: boolean
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('main')
  const [result, setResult] = useState<GameResult>({ score: 0, cleared: false })

  return (
    <>
      {screen === 'main' && (
        <MainScreen onStart={() => setScreen('game')} />
      )}
      {screen === 'game' && (
        <GameScreen
          onGoMain={() => setScreen('main')}
          onClear={(score) => { setResult({ score, cleared: true }); setScreen('result') }}
          onGameOver={(score) => { setResult({ score, cleared: false }); setScreen('result') }}
        />
      )}
      {screen === 'result' && (
        <ResultScreen result={result} onGoMain={() => setScreen('main')} />
      )}
    </>
  )
}
