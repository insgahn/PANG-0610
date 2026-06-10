import { GameResult } from '../../App'
import MenuButton from '../ui/MenuButton'
import styles from './ResultScreen.module.css'

interface ResultScreenProps {
  result: GameResult
  onGoMain: () => void
}

export default function ResultScreen({ result, onGoMain }: ResultScreenProps) {
  return (
    <div className={styles.container}>
      <h2 className={result.cleared ? styles.titleClear : styles.titleGameOver}>
        {result.cleared ? 'CLEAR' : 'GAME OVER'}
      </h2>

      <div className={styles.card}>
        <div className={styles.row}>
          <span className={styles.label}>점수</span>
          <span className={styles.scoreValue}>{result.score.toLocaleString()}</span>
        </div>
      </div>

      <MenuButton label="메인으로" onClick={onGoMain} />
    </div>
  )
}
