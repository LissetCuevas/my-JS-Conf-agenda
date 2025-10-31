import React from 'react';
import './App.css';
import AgendaView from './components/AgendaView';

function App() {
  return (
    <div className="App">
      <header className="header">
        <h1>
          💀 JS Conf Mexico 2024 💀
        </h1>
        <p>
          💀 Día de los Muertos Edition 💀 | Crea tu agenda personalizada
        </p>
      </header>
      
      <AgendaView />
    </div>
  );
}

export default App;
