import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Campaign {
  id: number;
  name: string;
  status: string;
}

interface GaiaState {
  logged: boolean;
  apiKey: string | null; // Chave criptografada (JWT)
  campaigns: Campaign[];
  login: (token: string) => void;
  logout: () => void;
  setApiKey: (encryptedKey: string) => void;
  setCampaigns: (campaigns: Campaign[]) => void;
  clearCampaigns: () => void;
}

export const useGaiaStore = create<GaiaState>()(
  persist(
    (set) => ({
      logged: false,
      apiKey: null,
      campaigns: [],
      login: (token: string) => set({ logged: true, apiKey: token }), // O token JWT é a "chave criptografada" que será enviada no header Authorization
      logout: () => set({ logged: false, apiKey: null, campaigns: [] }),
      setApiKey: (encryptedKey: string) => set((state) => {
        // Quando a key muda, limpa campanhas antigas, puxa novas (simulado)
        if (state.apiKey !== encryptedKey) {
          return { apiKey: encryptedKey, campaigns: [] };
        }
        return { apiKey: encryptedKey };
      }),
      setCampaigns: (campaigns: Campaign[]) => set({ campaigns }),
      clearCampaigns: () => set({ campaigns: [] }),
    }),
    {
      name: 'gaia-storage', // Nome no localStorage
      partialize: (state) => ({ logged: state.logged, apiKey: state.apiKey }), // Persistindo apenas logged e apiKey
    }
  )
);
