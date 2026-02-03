import { useState, useEffect } from 'react';
import ErrorBoundary from './components/ErrorBoundary';
import useLocalStorage from './hooks/useLocalStorage';
import Wheel from './components/Wheel';
import History from './components/History';
import './styles/mixins.scss'
import './styles/App.scss'

function App() {
  const [history, setHistory] = useLocalStorage('wheelHistory', []);
  const [stats, setStats] = useLocalStorage('wheelStats', {
    totalAttempts: 0,
    wins: 0,
    loses: 0,
    todayAttempts: 0,
    lastResetDate: new Date().toDateString()
  });

  const [isSpinning, setIsSpinning] = useState(false);
  const [attemptsLeft, setAttemptsLeft] = useState(5);
  const [notification, setNotification] = useState(null);
  const [dailyLimitExceeded, setDailyLimitExceeded] = useState(false); 


  useEffect(() => {
    const today = new Date().toDateString();
    if(stats.lastResetDate !== today) {
      setStats(prev => ({
        ...prev, 
        todayAttempts: 0,
        lastResetDate: today
      }));
      setAttemptsLeft(5);
      setDailyLimitExceeded(false);
    } else {
      const left = 5 - stats.todayAttempts;
      setAttemptsLeft(Math.max(0, left));
      setDailyLimitExceeded(left <= 0);
    }
  }, [stats.lastResetDate, stats.todayAttempts, setStats]); // Добавлены зависимости

  const showNotification = (message, type = 'error') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };

  const handleSpinComplete = (prize, index) => {
    const newHistoryItem = {
      prize: prize.text,
      isWin: prize.isWin,
      timestamp: new Date().toISOString(),
      index: index
    };

    // Сохраняем только 15 записей
    setHistory(prev => [newHistoryItem, ...prev.slice(0, 14)]);

    setStats(prev => ({
      ...prev, 
      totalAttempts: prev.totalAttempts + 1,
      todayAttempts: prev.todayAttempts + 1,
      wins: prize.isWin ? prev.wins + 1 : prev.wins,
      loses: !prize.isWin ? prev.loses + 1 : prev.loses
    }));

    // Обновляем оставшиеся попытки
    const newAttemptsLeft = 5 - (stats.todayAttempts + 1); 
    setAttemptsLeft(Math.max(0, newAttemptsLeft));
    
    if (newAttemptsLeft <= 0) {
      setDailyLimitExceeded(true);
      showNotification('Дневной лимит попыток исчерпан. Ждем вас завтра!', 'info');
    }
  };

  const handleSpinStart = () => {
    if (attemptsLeft <= 0) {
      showNotification('Дневной лимит попыток исчерпан. Ждем вас завтра!', 'error');
      return false;
    }
    return true;
  };

  const handleClearHistory = () => {
    if (window.confirm('Вы уверены, что хотите очистить историю?')) {
      setHistory([]);
      setStats(prev => ({
        ...prev,
        totalAttempts: 0,
        wins: 0,
        loses: 0
      }));
    }
  };

  return (
    <div className='app'>
      {notification && (
        <div className={`notification notification--${notification.type}`}>
          {notification.message}
        </div>
      )}

      <div className="wheel-container">
        <h1>Колесо фортуны</h1>
        <Wheel
          onSpinComplete={handleSpinComplete}
          attemptsLeft={attemptsLeft}
          isSpinning={isSpinning}
          setIsSpinning={setIsSpinning}
          showNotification={showNotification}
          onSpinStart={handleSpinStart}
          isDisabled={dailyLimitExceeded}
        />
      </div>
      
      <ErrorBoundary>
        <History
          history={history}
          stats={stats}
          onClearHistory={handleClearHistory}
        />
      </ErrorBoundary>
    </div>
  );
}

export default App;