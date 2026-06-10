import styles from './MenuButton.module.css'

interface MenuButtonProps {
  label: string
  onClick: () => void
  variant?: 'primary' | 'danger'
  focused?: boolean
}

export default function MenuButton({ label, onClick, variant = 'primary', focused = false }: MenuButtonProps) {
  return (
    <div className={styles.wrapper}>
      <span className={`${styles.indicator} ${focused ? styles.indicatorVisible : ''}`}>▶</span>
      <button
        className={`${styles.button} ${variant === 'danger' ? styles.danger : styles.primary} ${focused ? styles.focused : ''}`}
        onClick={onClick}
      >
        {label}
      </button>
    </div>
  )
}
