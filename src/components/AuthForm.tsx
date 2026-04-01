import { useState } from 'react';
import { useAuthStore } from '../store/authStore';

export const AuthForm = () => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password2: '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { signIn, signUp } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (mode === 'signin') {
      const result = await signIn({
        email: formData.email,
        password: formData.password,
      });
      console.log('Sign in result:', result);
      if (!result.success) {
        setError(result.error || 'Sign in failed');
        setIsLoading(false);
      }
      // Don't set isLoading to false on success - let the component unmount
    } else {
      // Validation
      if (formData.password !== formData.password2) {
        setError('Passwords do not match');
        setIsLoading(false);
        return;
      }

      const result = await signUp({
        name: formData.name,
        email: formData.email,
        password1: formData.password,
        password2: formData.password2,
      });
      console.log('Sign up result:', result);
      if (!result.success) {
        setError(result.error || 'Sign up failed');
        setIsLoading(false);
      }
      // Don't set isLoading to false on success - let the component unmount
    }
  };

  const toggleMode = () => {
    setMode(mode === 'signin' ? 'signup' : 'signin');
    setError('');
    setFormData({ name: '', email: '', password: '', password2: '' });
  };

  return (
    <div style={{ maxWidth: '400px', margin: '0 auto', padding: '20px' }}>
      <h2>{mode === 'signin' ? 'Sign In' : 'Sign Up'}</h2>
      
      <form onSubmit={handleSubmit}>
        {mode === 'signup' && (
          <div style={{ marginBottom: '15px' }}>
            <label htmlFor="name" style={{ display: 'block', marginBottom: '5px' }}>
              Name (Optional)
            </label>
            <input
              id="name"
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              style={{
                width: '100%',
                padding: '8px',
                fontSize: '16px',
                border: '1px solid #ccc',
                borderRadius: '4px',
              }}
            />
          </div>
        )}

        <div style={{ marginBottom: '15px' }}>
          <label htmlFor="email" style={{ display: 'block', marginBottom: '5px' }}>
            Email
          </label>
          <input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
            style={{
              width: '100%',
              padding: '8px',
              fontSize: '16px',
              border: '1px solid #ccc',
              borderRadius: '4px',
            }}
          />
        </div>
        
        <div style={{ marginBottom: '15px' }}>
          <label htmlFor="password" style={{ display: 'block', marginBottom: '5px' }}>
            Password
          </label>
          <input
            id="password"
            type="password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required
            style={{
              width: '100%',
              padding: '8px',
              fontSize: '16px',
              border: '1px solid #ccc',
              borderRadius: '4px',
            }}
          />
        </div>

        {mode === 'signup' && (
          <div style={{ marginBottom: '15px' }}>
            <label htmlFor="password2" style={{ display: 'block', marginBottom: '5px' }}>
              Confirm Password
            </label>
            <input
              id="password2"
              type="password"
              value={formData.password2}
              onChange={(e) => setFormData({ ...formData, password2: e.target.value })}
              required
              style={{
                width: '100%',
                padding: '8px',
                fontSize: '16px',
                border: '1px solid #ccc',
                borderRadius: '4px',
              }}
            />
          </div>
        )}

        {error && (
          <div style={{ 
            color: 'red', 
            marginBottom: '15px',
            padding: '10px',
            backgroundColor: '#fee',
            borderRadius: '4px',
            fontSize: '14px'
          }}>
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          style={{
            width: '100%',
            padding: '10px',
            fontSize: '16px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: isLoading ? 'not-allowed' : 'pointer',
            marginBottom: '10px',
          }}
        >
          {isLoading ? 'Loading...' : mode === 'signin' ? 'Sign In' : 'Sign Up'}
        </button>

        <button
          type="button"
          onClick={toggleMode}
          style={{
            width: '100%',
            padding: '10px',
            fontSize: '14px',
            backgroundColor: 'transparent',
            color: '#007bff',
            border: '1px solid #007bff',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          {mode === 'signin' 
            ? "Don't have an account? Sign Up" 
            : 'Already have an account? Sign In'}
        </button>
      </form>
    </div>
  );
};
