import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { LanguageProvider } from './contexts/LanguageContext'
import { notificationService } from './services/NotificationService';
import { aiLearningCoachService } from './services/AILearningCoachService';
import { environmentSensorService } from './services/EnvironmentSensorService';
// import { advancedMLService } from './services/AdvancedMLService';
// import { distributedLearningService } from './services/DistributedLearningService';

// サービスの初期化
Promise.all([
  notificationService.initialize(),
  aiLearningCoachService.initialize(),
  environmentSensorService.initialize(),
  // advancedMLService.initialize(),
  // distributedLearningService.initialize()
]).then(() => {
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </React.StrictMode>,
  )
}).catch((error) => {
  console.error('Failed to initialize services:', error);
  // エラーが発生してもアプリは起動
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </React.StrictMode>,
  )
});

