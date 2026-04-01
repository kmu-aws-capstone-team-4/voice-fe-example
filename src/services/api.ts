import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
const VOICE_API_URL = import.meta.env.VITE_VOICE_API_URL || 'http://localhost:8001';

// ============================================================================
// Types
// ============================================================================

export interface SignUpRequest {
  name?: string;
  email: string;
  password1: string;
  password2: string;
  terms_document_ids?: number[];
}

export interface SignInRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  access: string;
  refresh: string;
  isEmailConfirmed: boolean;
  isProfileCompleted: boolean;
}

export interface UserMeResponse {
  name: string;
  email: string;
  isEmailConfirmed: boolean;
  isProfileCompleted: boolean;
}

export interface LanguageInfo {
  code: string;
  name: string;
}

export interface VoiceOption {
  name: string;
  gender: string;
}

export interface LanguagesResponse {
  languages: LanguageInfo[];
}

export interface VoicesByLanguageResponse {
  voices: Record<string, VoiceOption[]>;
}

export interface ParameterRange {
  min: string;
  max: string;
  default: string;
  description: string;
  examples: string[];
}

export interface ParametersResponse {
  rate: ParameterRange;
  volume: ParameterRange;
  pitch: ParameterRange;
}

export interface TTSRequest {
  text: string;
  language: string;
  voice?: string;
  rate?: string;
  volume?: string;
  pitch?: string;
}

export interface TTSResponse {
  text: string;
  audio_base64: string;
  voice: string;
  rate: string;
  volume: string;
  pitch: string;
}

export interface VoiceInfo {
  name: string;
  gender: string;
  locale: string;
  short_name: string;
  suggested_codec: string;
  friendly_name: string;
  status: string;
}

export interface VoicesResponse {
  voices: VoiceInfo[];
}

// ============================================================================
// Backend API
// ============================================================================

export const authApi = {
  // 회원가입
  signUp: async (data: SignUpRequest): Promise<AuthResponse> => {
    const response = await axios.post(`${API_URL}/api/v1/users/sign-up/`, data);
    return response.data;
  },

  // 로그인
  signIn: async (data: SignInRequest): Promise<AuthResponse> => {
    const response = await axios.post(`${API_URL}/api/v1/users/sign-in/`, data);
    return response.data;
  },

  // 로그아웃
  signOut: async (refreshToken: string, accessToken: string): Promise<void> => {
    await axios.post(
      `${API_URL}/api/v1/users/sign-out/`,
      { refresh: refreshToken },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
  },

  // 토큰 갱신
  refresh: async (refreshToken: string): Promise<{ access: string }> => {
    const response = await axios.post(`${API_URL}/api/v1/users/tokens/refresh/`, {
      refresh: refreshToken,
    });
    return response.data;
  },

  // 토큰 검증
  verify: async (token: string): Promise<boolean> => {
    try {
      await axios.post(
        `${API_URL}/api/v1/users/tokens/verify/`,
        { token },
      );
      return true;
    } catch {
      return false;
    }
  },

  // 현재 사용자 정보
  me: async (token: string): Promise<UserMeResponse> => {
    const response = await axios.get(`${API_URL}/api/v1/users/me/`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },
};

// ============================================================================
// Voice API
// ============================================================================

export const voiceApi = {
  // Get supported languages (public endpoint)
  getLanguages: async (): Promise<LanguagesResponse> => {
    const response = await axios.get(`${VOICE_API_URL}/api/v1/languages`);
    return response.data;
  },

  // Get voices by language (public endpoint)
  getVoicesByLanguage: async (): Promise<VoicesByLanguageResponse> => {
    const response = await axios.get(`${VOICE_API_URL}/api/v1/voices-by-language`);
    return response.data;
  },

  // Get parameter ranges (public endpoint)
  getParameters: async (): Promise<ParametersResponse> => {
    const response = await axios.get(`${VOICE_API_URL}/api/v1/parameters`);
    return response.data;
  },

  // Get all available voices from edge-tts (requires auth)
  getVoices: async (token: string): Promise<VoicesResponse> => {
    const response = await axios.get(`${VOICE_API_URL}/api/v1/voices`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  },

  // Text to speech (requires auth)
  textToSpeech: async (data: TTSRequest, token: string): Promise<TTSResponse> => {
    const response = await axios.post(
      `${VOICE_API_URL}/api/v1/tts`,
      data,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  },
};
