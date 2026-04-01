import { useEffect } from 'react';
import { useAuthStore } from './store/authStore';
import { AuthForm } from './components/AuthForm';
import { TTSDemo } from './components/TTSDemo';
import './App.css';

function App() {
  const { isAuthenticated, isLoading, isEmailConfirmed, initialize } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  console.log('App render - isAuthenticated:', isAuthenticated, 'isLoading:', isLoading);

  if (isLoading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh' 
      }}>
        <div>Loading...</div>
      </div>
    );
  }

  return (
    <div className="App">
      <header style={{ 
        padding: '20px', 
        backgroundColor: '#282c34', 
        color: 'white',
        marginBottom: '20px'
      }}>
        <h1>Voice API Demo</h1>
        <p style={{ margin: '5px 0 0 0', opacity: 0.8 }}>
          Text-to-Speech with Authentication
        </p>
      </header>

      <main>
        {isAuthenticated ? (
          <>
            {!isEmailConfirmed && (
              <div style={{
                maxWidth: '600px',
                margin: '0 auto 20px',
                padding: '15px',
                backgroundColor: '#fff3cd',
                border: '1px solid #ffc107',
                borderRadius: '4px',
                color: '#856404',
              }}>
                ⚠️ Please verify your email to access all features
              </div>
            )}
            <TTSDemo />
          </>
        ) : (
          <AuthForm />
        )}
      </main>

      <footer style={{ 
        marginTop: '40px', 
        padding: '20px', 
        textAlign: 'center',
        color: '#666',
        fontSize: '14px'
      }}>
        <p>
          Backend API: {import.meta.env.VITE_API_URL || 'http://localhost:8000'}
        </p>
        <p>
          Voice API: {import.meta.env.VITE_VOICE_API_URL || 'http://localhost:8001'}
        </p>
      </footer>
    </div>
  );
}

export default App;
