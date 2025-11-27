import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertCircle, Loader2 } from 'lucide-react';
import { login, register } from '@/lib/api';
import { useGaiaStore } from '@/store/useGaiaStore';
import { clearAllData } from '@/lib/crypto'; // Manter clearAllData para o logout completo

interface LoginProps {
  onLoginSuccess: () => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login: zustandLogin } = useGaiaStore.getState();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!email || !password) {
        setError('E-mail e senha são obrigatórios');
        setLoading(false);
        return;
      }

      if (isRegister) {
        if (password.length < 6) {
          setError('A senha deve ter no mínimo 6 caracteres');
          setLoading(false);
          return;
        }
        if (password !== confirmPassword) {
          setError('As senhas não coincidem');
          setLoading(false);
          return;
        }
        
        // Registro
        const response = await register(email, password);

        if (!response.success) {
          setError(response.message || 'Erro ao registrar');
          setLoading(false);
          return;
        }

        // Salvar token
        if (response.data?.token) {
          zustandLogin(response.data.token);
        }

        setLoading(false);
        onLoginSuccess();

      } else {
        // Login
        const response = await login(email, password);

        if (!response.success) {
          setError(response.message || 'Erro ao fazer login');
          setLoading(false);
          return;
        }

        // Salvar token
        if (response.data?.token) {
          zustandLogin(response.data.token);
        }

        setLoading(false);
        onLoginSuccess();
      }
    } catch (err) {
      setError('Erro de comunicação com o servidor. Tente novamente.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#001F3F] to-[#2ECC40] flex flex-col items-center justify-center p-4">
      {/* Alert Bar */}
      {error && (
        <div className="fixed top-0 left-0 right-0 bg-[#FF4136] text-white px-4 py-3 flex items-center gap-2 z-50">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* Logo */}
      <div className="mb-8">
        <img
          src="./logo.png"
          alt="Gaia Logo"
          className="w-32 h-32 object-contain"
        />
      </div>

      {/* Form Container */}
      <div className="w-full max-w-md bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          {isRegister ? 'Registro' : 'Login'} - Gaia
        </h1>
        <p className="text-gray-600 mb-6 text-sm">
          {isRegister
            ? 'Crie sua conta para acessar o painel.'
            : 'Entre com suas credenciais.'}
        </p>

        <form onSubmit={handleAuth} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              E-mail
            </label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Senha
            </label>
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isRegister ? 'Mínimo 6 caracteres' : 'Digite sua senha'}
                className="pr-10"
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500"
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
            {isRegister && (
              <p className="text-xs text-gray-500 mt-1">
                {password.length}/6 caracteres
              </p>
            )}
          </div>

          {isRegister && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Confirmar Senha
              </label>
              <Input
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repita a senha"
                disabled={loading}
              />
            </div>
          )}

          <Button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center gap-2"
            disabled={loading}
          >
            {loading && <Loader2 size={18} className="animate-spin" />}
            {loading ? (isRegister ? 'Registrando...' : 'Entrando...') : isRegister ? 'Registrar' : 'Entrar'}
          </Button>
        </form>

        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError('');
              setPassword('');
              setConfirmPassword('');
            }}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            {isRegister ? 'Já tem uma conta? Faça login' : 'Não tem uma conta? Registre-se'}
          </button>
        </div>
      </div>

      {/* Footer */}
      <p className="text-white text-sm mt-8 text-center">
        Gaia - Automação de Marketing Digital
      </p>
    </div>
  );
}

