import React from "react";

const History = ({ history, stats, onClearHistory }) => {
  return (
    <div className="history-panel">
      <div className="stats">
        <h3>Статистика</h3>
        <div className="stats-grid">
          <div className="stat-item">
            <span className="stat-label">Всего попыток:</span>
            <span className="stat-value">{stats.totalAttempts}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Выигрышей:</span>
            <span className="stat-value win">{stats.wins}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Проигрышей:</span>
            <span className="stat-value lose">{stats.loses}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Попыток сегодня:</span>
            <span className="stat-value">{stats.todayAttempts}</span>
          </div>
        </div>
      </div>

      <div className="history">
        <div className="history-header">
          <h3>История выпадений</h3>
          {history.length > 0 && (
            <button 
              className="btn-clear" 
              onClick={onClearHistory}
            >
              Очистить историю
            </button>
          )}
        </div>
        
        {history.length === 0 ? (
          <div className="empty-history">История пуста</div>
        ) : (
          <div className="history-list">
            {history.map((item, index) => (
              <div 
                key={index} 
                className={`history-item ${item.isWin ? 'win' : 'lose'}`}
              >
                <span className="history-time">
                  {new Date(item.timestamp).toLocaleTimeString()}
                </span>
                <span className="history-prize">{item.prize}</span>
                <span className="history-result">
                  {item.isWin ? 'Выигрыш' : 'Проигрыш'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default History
