import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { voiceApi, VoiceInfo, LanguageInfo, VoiceOption, ParameterRange } from '../services/api';

export const TTSDemo = () => {
  const [text, setText] = useState('안녕하세요, 테스트입니다.');
  const [language, setLanguage] = useState('ko');
  const [voice, setVoice] = useState<string>('');
  const [rate, setRate] = useState('+0%');
  const [volume, setVolume] = useState('+0%');
  const [pitch, setPitch] = useState('+0Hz');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [voicesByLanguage, setVoicesByLanguage] = useState<Record<string, VoiceOption[]>>({});
  const [languages, setLanguages] = useState<LanguageInfo[]>([]);
  const [parameters, setParameters] = useState<{ rate: ParameterRange; volume: ParameterRange; pitch: ParameterRange } | null>(null);
  const { accessToken, logout, refreshAccessToken, isEmailConfirmed, isProfileCompleted } = useAuthStore();

  // Load languages, voices, and parameters on mount (public endpoints)
  useEffect(() => {
    const loadPublicData = async () => {
      try {
        const [languagesRes, voicesRes, parametersRes] = await Promise.all([
          voiceApi.getLanguages(),
          voiceApi.getVoicesByLanguage(),
          voiceApi.getParameters(),
        ]);
        setLanguages(languagesRes.languages);
        setVoicesByLanguage(voicesRes.voices);
        setParameters(parametersRes);
      } catch (err) {
        console.error('Failed to load public data:', err);
      }
    };

    loadPublicData();
  }, []);

  // Get voices for current language
  const currentLanguageVoices = voicesByLanguage[language] || [];

  const handleGenerate = async () => {
    if (!accessToken) {
      setError('Not authenticated');
      return;
    }

    setIsLoading(true);
    setError('');
    setAudioUrl(null);

    try {
      const response = await voiceApi.textToSpeech(
        { 
          text, 
          language,
          voice: voice || undefined,
          rate,
          volume,
          pitch,
        },
        accessToken
      );

      // Convert base64 to audio URL
      const audioBlob = base64ToBlob(response.audio_base64, 'audio/mp3');
      const url = URL.createObjectURL(audioBlob);
      setAudioUrl(url);
    } catch (err: any) {
      if (err.response?.status === 401) {
        // Try to refresh token
        const refreshed = await refreshAccessToken();
        if (refreshed) {
          // Retry the request
          handleGenerate();
          return;
        }
      }
      setError(err.response?.data?.detail || 'Failed to generate audio');
    } finally {
      setIsLoading(false);
    }
  };

  const base64ToBlob = (base64: string, mimeType: string): Blob => {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: mimeType });
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h2 style={{ margin: 0 }}>Text-to-Speech Demo</h2>
          <div style={{ fontSize: '14px', color: '#666', marginTop: '5px' }}>
            {isEmailConfirmed ? '✅ Email verified' : '⚠️ Email not verified'}
            {' • '}
            {isProfileCompleted ? '✅ Profile completed' : '⚠️ Profile incomplete'}
          </div>
        </div>
        <button
          onClick={logout}
          style={{
            padding: '8px 16px',
            backgroundColor: '#dc3545',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          Logout
        </button>
      </div>

      <div style={{ marginBottom: '15px' }}>
        <label htmlFor="text" style={{ display: 'block', marginBottom: '5px' }}>
          Text
        </label>
        <textarea
          id="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={4}
          style={{
            width: '100%',
            padding: '8px',
            fontSize: '16px',
            border: '1px solid #ccc',
            borderRadius: '4px',
            fontFamily: 'inherit',
          }}
        />
      </div>

      <div style={{ marginBottom: '15px' }}>
        <label htmlFor="language" style={{ display: 'block', marginBottom: '5px' }}>
          Language
        </label>
        <select
          id="language"
          value={language}
          onChange={(e) => {
            setLanguage(e.target.value);
            setVoice(''); // Reset voice when language changes
          }}
          style={{
            width: '100%',
            padding: '8px',
            fontSize: '16px',
            border: '1px solid #ccc',
            borderRadius: '4px',
          }}
        >
          {languages.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.name}
            </option>
          ))}
        </select>
      </div>

      <div style={{ marginBottom: '15px' }}>
        <label htmlFor="voice" style={{ display: 'block', marginBottom: '5px' }}>
          Voice
        </label>
        <select
          id="voice"
          value={voice}
          onChange={(e) => setVoice(e.target.value)}
          style={{
            width: '100%',
            padding: '8px',
            fontSize: '16px',
            border: '1px solid #ccc',
            borderRadius: '4px',
          }}
        >
          <option value="">Default ({currentLanguageVoices[0]?.gender || 'Female'})</option>
          {currentLanguageVoices.map((v) => (
            <option key={v.name} value={v.name}>
              {v.name.split('-').pop()?.replace('Neural', '')} ({v.gender})
            </option>
          ))}
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '15px' }}>
        <div>
          <label htmlFor="rate" style={{ display: 'block', marginBottom: '5px', fontSize: '14px' }}>
            Speed
          </label>
          <select
            id="rate"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            style={{
              width: '100%',
              padding: '8px',
              fontSize: '14px',
              border: '1px solid #ccc',
              borderRadius: '4px',
            }}
          >
            <option value="-50%">0.5x (Slow)</option>
            <option value="-25%">0.75x</option>
            <option value="+0%">1.0x (Normal)</option>
            <option value="+25%">1.25x</option>
            <option value="+50%">1.5x</option>
            <option value="+100%">2.0x (Fast)</option>
          </select>
        </div>

        <div>
          <label htmlFor="volume" style={{ display: 'block', marginBottom: '5px', fontSize: '14px' }}>
            Volume
          </label>
          <select
            id="volume"
            value={volume}
            onChange={(e) => setVolume(e.target.value)}
            style={{
              width: '100%',
              padding: '8px',
              fontSize: '14px',
              border: '1px solid #ccc',
              borderRadius: '4px',
            }}
          >
            <option value="-50%">50%</option>
            <option value="-25%">75%</option>
            <option value="+0%">100% (Normal)</option>
            <option value="+25%">125%</option>
            <option value="+50%">150%</option>
          </select>
        </div>

        <div>
          <label htmlFor="pitch" style={{ display: 'block', marginBottom: '5px', fontSize: '14px' }}>
            Pitch
          </label>
          <select
            id="pitch"
            value={pitch}
            onChange={(e) => setPitch(e.target.value)}
            style={{
              width: '100%',
              padding: '8px',
              fontSize: '14px',
              border: '1px solid #ccc',
              borderRadius: '4px',
            }}
          >
            <option value="-50Hz">Low</option>
            <option value="-25Hz">Slightly Low</option>
            <option value="+0Hz">Normal</option>
            <option value="+25Hz">Slightly High</option>
            <option value="+50Hz">High</option>
          </select>
        </div>
      </div>

      {error && (
        <div style={{ color: 'red', marginBottom: '15px', padding: '10px', backgroundColor: '#fee', borderRadius: '4px' }}>
          {error}
        </div>
      )}

      <button
        onClick={handleGenerate}
        disabled={isLoading || !text}
        style={{
          width: '100%',
          padding: '12px',
          fontSize: '16px',
          backgroundColor: '#28a745',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: isLoading || !text ? 'not-allowed' : 'pointer',
          marginBottom: '20px',
        }}
      >
        {isLoading ? 'Generating...' : 'Generate Speech'}
      </button>

      {audioUrl && (
        <div style={{ marginTop: '20px', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>
          <h3 style={{ marginTop: 0 }}>Generated Audio</h3>
          <audio controls src={audioUrl} style={{ width: '100%' }} />
          <div style={{ marginTop: '10px', fontSize: '14px', color: '#666' }}>
            ✅ Audio generated successfully!
          </div>
        </div>
      )}

      <div style={{ marginTop: '30px', padding: '15px', backgroundColor: '#e7f3ff', borderRadius: '4px', fontSize: '14px', color: '#004085' }}>
        <strong>💡 How it works:</strong>
        <ol style={{ marginTop: '10px', marginBottom: 0, paddingLeft: '20px' }}>
          <li>Sign up or sign in with your credentials</li>
          <li>Enter text and select language</li>
          <li>Choose voice, speed, volume, and pitch</li>
          <li>Click "Generate Speech" to convert text to audio</li>
          <li>The app uses Bearer token authentication</li>
          <li>Token is automatically refreshed if expired</li>
        </ol>
        <div style={{ marginTop: '10px', padding: '10px', backgroundColor: '#fff', borderRadius: '4px' }}>
          <strong>🎤 Voice Options:</strong>
          <ul style={{ marginTop: '5px', marginBottom: 0, paddingLeft: '20px', fontSize: '13px' }}>
            <li>Multiple voices per language (male/female)</li>
            <li>Speed: 0.5x to 2.0x</li>
            <li>Volume: 50% to 150%</li>
            <li>Pitch: Low to High</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
