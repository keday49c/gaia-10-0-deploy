import CryptoJS from 'crypto-js';

const AES_SECRET_KEY = process.env.AES_SECRET_KEY || 'gaia-aes-secret-key-2025-change-in-production';

export const encrypt = (text: string): string => {
  return CryptoJS.AES.encrypt(text, AES_SECRET_KEY).toString();
};

export const decrypt = (ciphertext: string): string | null => {
  try {
    const bytes = CryptoJS.AES.decrypt(ciphertext, AES_SECRET_KEY);
    return bytes.toString(CryptoJS.enc.Utf8);
  } catch (error) {
    console.error('Erro ao descriptografar:', error);
    return null;
  }
};
