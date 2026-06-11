import { useState, useEffect } from 'react'
import { MISSIONS, MissionConfig } from '../../game/missionConfig'
import { useSaveData } from '../../hooks/useSaveData'
import MenuButton from '../ui/MenuButton'
import styles from './MissionScreen.module.css'

interface MissionScreenProps {
  onSelect: (mission: MissionConfig) => void
  onBack: () => void
}

export default function MissionScreen({ onSelect, onBack }: MissionScreenProps) {
  const [focusedIndex, setFocusedIndex] = useState(0)
  const { getMission, isUnlocked } = useSaveData()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setFocusedIndex(i => (i + 1) % MISSIONS.length)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setFocusedIndex(i => (i + MISSIONS.length - 1) % MISSIONS.length)
      } else if (e.key === 'Enter') {
        const mission = MISSIONS[focusedIndex]
        if (isUnlocked(mission.id)) onSelect(mission)
      } else if (e.key === 'Escape') {
        onBack()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [focusedIndex, onSelect, onBack, isUnlocked])

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>MISSION SELECT</h2>

      <div className={styles.list}>
        {MISSIONS.map((mission, index) => {
          const unlocked = isUnlocked(mission.id)
          const save = getMission(mission.id)
          const focused = focusedIndex === index

          return (
            <button
              key={mission.id}
              className={[
                styles.card,
                focused ? styles.cardFocused : '',
                !unlocked ? styles.cardLocked : '',
              ].join(' ')}
              onClick={() => unlocked && onSelect(mission)}
              disabled={!unlocked}
            >
              <div className={styles.cardHeader}>
                <span className={styles.missionTitle}>
                  {!unlocked && <span className={styles.lockIcon}>🔒 </span>}
                  {mission.title}
                </span>
                {save.cleared ? (
                  <span className={styles.clearedBadge}>CLEAR</span>
                ) : unlocked ? (
                  <span className={styles.challengeBadge}>도전!</span>
                ) : null}
              </div>
              <p className={styles.description}>{mission.description}</p>
              {save.cleared && (
                <div className={styles.record}>
                  <span className={styles.recordItem}>최고 점수: {save.bestScore.toLocaleString()}</span>
                  {save.bestGrade && (
                    <span className={[styles.recordItem, styles[`grade${save.bestGrade}`]].join(' ')}>
                      등급: {save.bestGrade}
                    </span>
                  )}
                </div>
              )}
            </button>
          )
        })}
      </div>

      <MenuButton label="뒤로가기" onClick={onBack} />
    </div>
  )
}
