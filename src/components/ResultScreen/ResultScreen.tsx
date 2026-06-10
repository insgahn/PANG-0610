import MenuButton from '../ui/MenuButton'
import styles from './ResultScreen.module.css'

interface ResultScreenProps {
  onGoMain: () => void
}

export default function ResultScreen({ onGoMain }: ResultScreenProps) {
  return (
    <div className={styles.container}>
      <h2 className={styles.title}>RESULT</h2>

      <div className={styles.card}>
        <div className={styles.row}>
          <span className={styles.label}>점수</span>
          <span className={styles.value}>-----</span>
        </div>
        <div className={styles.row}>
          <span className={styles.label}>등급</span>
          <span className={styles.value}>-----</span>
        </div>
      </div>

      <MenuButton label="메인으로" onClick={onGoMain} />
    </div>
  )
}
