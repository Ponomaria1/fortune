import { useState, useRef } from "react";
import './../styles/App.scss'

const prizes = [
  {
    text: "Скидка 10%",
    color: "hsl(197 30% 43%)",
    isWin: true
  },
  { 
    text: "Дизайн в подарок",
    color: "hsl(173 58% 39%)",
    isWin: true
  },
  { 
    text: "Второй сайт бесплатно",
    color: "hsl(43 74% 66%)",
    isWin: true
  },
  {
    text: "Скидка 50%",
    color: "hsl(27 87% 67%)",
    isWin: true
  },
  {
    text: "Блог в подарок",
    color: "hsl(12 76% 61%)",
    isWin: true
  },
  {
    text: "Скидок нет",
    color: "hsl(350 60% 52%)",
    isWin: false
  },
  {
    text: "Таргет в подарок",
    color: "hsl(91 43% 54%)",
    isWin: true
  },
  {
    text: "Скидка 30% на всё",
    color: "hsl(140 36% 74%)",
    isWin: true
  }
];

const Wheel = ({ 
  onSpinComplete, 
  attemptsLeft, 
  isSpinning, 
  setIsSpinning,
  showNotification, // Добавлен пропс
  onSpinStart,      // Добавлен пропс
  isDisabled        // Добавлен пропс
}) => {
  const spinnerRef = useRef(null);
  const tickerRef = useRef(null);
  const tickerAnimRef = useRef(null);
  
  const [rotation, setRotation] = useState(0);
  const [currentSlice, setCurrentSlice] = useState(0);
  const [selectedPrize, setSelectedPrize] = useState(null);
  
  const prizeSlice = 360 / prizes.length;
  const prizeOffset = prizeSlice / 2;

  const createPrizeNodes = () => {
    return prizes.map(({ text, color }, i) => {
      const rotationValue = ((prizeSlice * i) * -1) - prizeOffset;
        
      return (
        <li 
          key={i}
          className={`prize ${selectedPrize === i ? 'selected' : ''}`}
          style={{'--rotate': `${rotationValue}deg`, '--color': color, }}
        >
          <span className="text">{text}</span>
        </li>
      );
    });
  };

  const createConicGradient = () => {
    const gradient = prizes
      .map(({ color }, i) => `${color} 0 ${(100 / prizes.length) * (prizes.length - i)}%`)
      .reverse()
      .join(', ');

    return {
      background: `conic-gradient(from -90deg, ${gradient})`
    };
  };

  const spinertia = (min, max) => {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min + 1)) + min;
  };

  const runTickerAnimation = () => {
    if (!spinnerRef.current) return;
    
    const spinnerStyle = window.getComputedStyle(spinnerRef.current);
    const transformValue = spinnerStyle.transform;
    
    if (!transformValue || transformValue === 'none') return;
    
    const values = transformValue
      .split('(')[1]
      .split(')')[0]
      .split(',');
    
    if (values.length < 2) return;
    
    const a = parseFloat(values[0]);
    const b = parseFloat(values[1]);
    
    let rad = Math.atan2(b, a);
    if (rad < 0) rad += (2 * Math.PI);
    
    const angle = Math.round(rad * (180 / Math.PI));
    const slice = Math.floor(angle / prizeSlice);
    
    if (currentSlice !== slice) {
      if (tickerRef.current) {
        tickerRef.current.style.animation = 'none';
        setTimeout(() => {
          if (tickerRef.current) {
            tickerRef.current.style.animation = null;
          }
        }, 3);
      }
      setCurrentSlice(slice);
    }
    
    tickerAnimRef.current = requestAnimationFrame(runTickerAnimation);
  };

  const getSelectedPrizeIndex = (finalRotation) => {
    const selected = Math.floor(finalRotation / prizeSlice) % prizes.length;
    setSelectedPrize(selected);
    return selected;
  };

  const handleSpin = () => {
    // Проверка попыток
    if (attemptsLeft <= 0) {
      if (showNotification) {
        showNotification('Дневной лимит попыток исчерпан. Ждем вас завтра!', 'error');
      }
      return;
    }
    
    // Проверка через onSpinStart (если есть)
    if (onSpinStart && !onSpinStart()) {
      return;
    }
    
    // Проверка на вращение
    if (isSpinning) return;
    
    // Начинаем вращение
    setIsSpinning(true);
    setSelectedPrize(null);
    
    // Генерируем случайное вращение
    const spinRotation = Math.floor(Math.random() * 360 + spinertia(2000, 5000));
    setRotation(spinRotation);
    
    // Применяем вращение
    if (spinnerRef.current) {
      spinnerRef.current.style.transition = 'transform 8s cubic-bezier(0.1, -0.01, 0, 1)';
      spinnerRef.current.style.transform = `rotate(${spinRotation}deg)`;
    }
    
    // Запускаем анимацию указателя
    if (tickerRef.current) {
      tickerRef.current.style.animation = 'none';
    }
    
    runTickerAnimation();
    
    // Таймер завершения вращения
    setTimeout(() => {
      // Останавливаем анимацию указателя
      if (tickerAnimRef.current) {
        cancelAnimationFrame(tickerAnimRef.current);
        tickerAnimRef.current = null;
      }
      
      // Определяем выигрышный приз
      const finalRotation = spinRotation % 360;
      const selectedIndex = getSelectedPrizeIndex(finalRotation);
      
      // Обновляем состояние
      setRotation(finalRotation);
      setIsSpinning(false);
      
      // Вызываем колбэк
      if (onSpinComplete) {
        onSpinComplete(prizes[selectedIndex], selectedIndex);
      }
      
      // Сбрасываем анимацию
      if (spinnerRef.current) {
        spinnerRef.current.style.transition = 'none';
        spinnerRef.current.style.transform = `rotate(${finalRotation}deg)`;
        
        setTimeout(() => {
          if (spinnerRef.current) {
            spinnerRef.current.style.transition = 'transform 8s cubic-bezier(0.1, -0.01, 0, 1)';
          }
        }, 10);
      }
    }, 8000);
  };

  return (
    <div className="deal-wheel">
      <div 
        ref={spinnerRef}
        className={`spinner ${isSpinning ? 'is-spinning' : ''}`}
        style={createConicGradient()}
      >
          {createPrizeNodes()}
      </div>
      <div ref={tickerRef} className="ticker"></div>
      <button 
        className="btn-spin" 
        onClick={handleSpin}  
        disabled={isSpinning || isDisabled || attemptsLeft <= 0}
      >
        {isSpinning ? 'Крутится...' : `Испытай удачу (осталось: ${attemptsLeft})`}
      </button>
    </div>
  );
};

export default Wheel;