import { GameResult } from '../../App'
import MenuButton from '../ui/MenuButton'
import styles from './ResultScreen.module.css'

interface ResultScreenProps {
  result: GameResult
  onGoMain: () => void
  onRetry: () => void
}

const GRADE_CLASS: Record<string, string> = {
  S: styles.gradeS,
  A: styles.gradeA,
  B: styles.gradeB,
  C: styles.gradeC,
}

export default function ResultScreen({ result, onGoMain, onRetry }: ResultScreenProps) {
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
        {result.cleared && result.grade && (
          <div className={styles.row}>
            <span className={styles.label}>등급</span>
            <span className={GRADE_CLASS[result.grade] ?? styles.gradeC}>{result.grade}</span>
          </div>
        )}
      </div>

      <div className={styles.actions}>
        <MenuButton label="재도전" onClick={onRetry} />
        <MenuButton label="메인으로" onClick={onGoMain} />
      </div>
    </div>
  )
}
