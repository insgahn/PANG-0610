import { useState, useEffect, useCallback } from 'react'
import MenuButton from '../ui/MenuButton'
import styles from './MainScreen.module.css'

interface MainScreenProps {
  onStart: () => void
}

type ModalType = 'mission' | 'exit' | null

const MENU_COUNT = 3

export default function MainScreen({ onStart }: MainScreenProps) {
  const [modal, setModal] = useState<ModalType>(null)
  const [focusedIndex, setFocusedIndex] = useState<number>(0)
  const [modalFocusedIndex, setModalFocusedIndex] = useState<number>(0)

  const openModal = useCallback((type: ModalType) => {
    setModalFocusedIndex(0)
    setModal(type)
  }, [])

  const closeModal = useCallback(() => {
    setModal(null)
  }, [])

  const executeMenuAction = useCallback((index: number) => {
    if (index === 0) {
      onStart()
    } else if (index === 1) {
      openModal('mission')
    } else {
      openModal('exit')
    }
  }, [onStart, openModal])

  const executeModalAction = useCallback((index: number) => {
    if (modal === 'exit') {
      if (index === 0) closeModal()
      else window.close()
    } else {
      closeModal()
    }
  }, [modal, closeModal])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (modal === null) {
        if (e.key === 'ArrowDown') {
          e.preventDefault()
          setFocusedIndex(i => (i + 1) % MENU_COUNT)
        } else if (e.key === 'ArrowUp') {
          e.preventDefault()
          setFocusedIndex(i => (i + MENU_COUNT - 1) % MENU_COUNT)
        } else if (e.key === 'Enter') {
          executeMenuAction(focusedIndex)
        }
      } else {
        const buttonCount = modal === 'exit' ? 2 : 1
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
          e.preventDefault()
          setModalFocusedIndex(i => (i + 1) % buttonCount)
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
          e.preventDefault()
          setModalFocusedIndex(i => (i + buttonCount - 1) % buttonCount)
        } else if (e.key === 'Enter') {
          executeModalAction(modalFocusedIndex)
        } else if (e.key === 'Escape') {
          closeModal()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [modal, focusedIndex, modalFocusedIndex, executeMenuAction, executeModalAction, closeModal])

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>P A N G</h1>

      <nav className={styles.menu}>
        <MenuButton label="게임 시작" onClick={onStart} focused={focusedIndex === 0} />
        <MenuButton label="미션 선택" onClick={() => openModal('mission')} focused={focusedIndex === 1} />
        <MenuButton label="게임 종료" onClick={() => openModal('exit')} variant="danger" focused={focusedIndex === 2} />
      </nav>

      {modal && (
        <div className={styles.overlay} onClick={closeModal}>
          <div className={styles.modalBox} onClick={(e) => e.stopPropagation()}>
            {modal === 'mission' && (
              <>
                <p className={styles.modalText}>아직 준비 중입니다</p>
                <div className={styles.modalActions}>
                  <MenuButton label="확인" onClick={closeModal} focused={modalFocusedIndex === 0} />
                </div>
              </>
            )}

            {modal === 'exit' && (
              <>
                <p className={styles.modalText}>게임을 종료할까요?</p>
                <div className={styles.modalActions}>
                  <MenuButton label="취소" onClick={closeModal} focused={modalFocusedIndex === 0} />
                  <MenuButton label="종료" onClick={() => window.close()} variant="danger" focused={modalFocusedIndex === 1} />
                </div>
                <p className={styles.modalHint}>닫히지 않으면 탭을 직접 닫아주세요</p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
