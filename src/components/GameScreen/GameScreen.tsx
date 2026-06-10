import MenuButton from '../ui/MenuButton'
import styles from './GameScreen.module.css'

interface GameScreenProps {
  onGoMain: () => void
  onGoResult: () => void  // TODO: Phase 8에서 실제 클리어/게임오버 로직으로 대체 후 제거
}

export default function GameScreen({ onGoMain, onGoResult }: GameScreenProps) {
  return (
    <div className={styles.container}>
      <div className={styles.hud}>
        <MenuButton label="메인으로" onClick={onGoMain} />
        {/* TODO: Phase 8에서 제거 — 화면 전환 테스트용 임시 버튼 */}
        <MenuButton label="결과보기 (임시)" onClick={onGoResult} />
      </div>

      <div className={styles.canvas}>
        <p className={styles.placeholder}>준비 중...</p>
      </div>
    </div>
  )
}
