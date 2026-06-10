import { useState } from 'react'
import MainScreen from './components/MainScreen/MainScreen'
import GameScreen from './components/GameScreen/GameScreen'
import ResultScreen from './components/ResultScreen/ResultScreen'

type Screen = 'main' | 'game' | 'result'

export default function App() {
  const [screen, setScreen] = useState<Screen>('main')

  return (
    <>
      {screen === 'main'   && <MainScreen onStart={() => setScreen('game')} />}
      {screen === 'game'   && <GameScreen onGoMain={() => setScreen('main')} onGoResult={() => setScreen('result')} onGameOver={() => setScreen('result')} />}
      {screen === 'result' && <ResultScreen onGoMain={() => setScreen('main')} />}
    </>
  )
}
