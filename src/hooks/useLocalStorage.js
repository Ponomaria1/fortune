import { useEffect, useState } from "react";

function useLocalStorage(key, initialValue) {
  // 2. ИНИЦИАЛИЗАЦИЯ СОСТОЯНИЯ
  const [value, setValue] = useState(() => {
    try {
      // Пытаемся прочитать из localStorage
      const item = window.localStorage.getItem(key);
      // Если там что-то есть - парсим JSON
      if (item !== null) {
        return JSON.parse(item);
      }
      // Если нет - используем initialValue
      return initialValue;
    } catch (error) {
      // Если ошибка (например, поврежденные данные)
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  // 3. СИНХРОНИЗАЦИЯ С LOCALSTORAGE
  useEffect(() => {
    try {
      // При каждом изменении value сохраняем в localStorage
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, value]); // Срабатывает при изменении key или value
  
  // 4. ВОЗВРАЩАЕМ [значение, функция_обновления]
  return [value, setValue];
}

export default useLocalStorage;