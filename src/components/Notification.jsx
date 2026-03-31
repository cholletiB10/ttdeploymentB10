import { useEffect } from 'react'

const Notification = ({ message, type = 'info', onClose, duration = 3000 }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, duration)
    return () => clearTimeout(timer)
  }, [duration, onClose])

  const icon = {
    success: 'OK',
    error: 'ERR',
    warning: 'WARN',
    info: 'INFO'
  }[type] || 'INFO'

  return (
    <div className={`notification notification-${type}`}>
      <span className="notification-icon">{icon}</span>
      <span className="notification-message">{message}</span>
      <button type="button" className="notification-close" onClick={onClose}>x</button>
    </div>
  )
}

const NotificationContainer = ({ notifications, removeNotification }) => (
  <div className="notification-container">
    {notifications.map((notification) => (
      <Notification
        key={notification.id}
        message={notification.message}
        type={notification.type}
        duration={notification.duration}
        onClose={() => removeNotification(notification.id)}
      />
    ))}
  </div>
)

export { Notification, NotificationContainer }
