import { Component } from "react";

class ErrorBoundary extends Component {
  state = { hasError: false };

  componentDidCatch(error) {
    // Логируем ошибку
    console.error("ErrorBoundary поймал:", error.message);
    this.setState({ hasError: true });
  }

  render() {
    if (this.state.hasError) {
      // Показываем запасной UI
      return (
        <div style={{ 
          border: "3px solid red", 
          padding: "20px", 
          margin: "10px",
          backgroundColor: "#ffe6e6"
        }}>
          <h2 style={{ color: "red" }}>⚠️ Ошибка в компоненте!</h2>
          <p>Один из компонентов сломался, но приложение продолжает работать.</p>
          <button 
            onClick={() => this.setState({ hasError: false })}
            style={{
              padding: "8px 16px",
              backgroundColor: "#2196f3",
              color: "white",
              border: "none",
              cursor: "pointer"
            }}
          >
            Попробовать снова
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
