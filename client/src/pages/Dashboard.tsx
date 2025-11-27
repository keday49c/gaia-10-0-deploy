import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { LogOut, Loader2 } from 'lucide-react';
import { getCampaigns } from '@/lib/api';
import { useGaiaStore } from '@/store/useGaiaStore';
import { clearAllData } from '@/lib/crypto';

interface DashboardProps {
  onLogout: () => void;
}

export default function Dashboard({ onLogout }: DashboardProps) {
  const { logout, setCampaigns } = useGaiaStore();
    const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { campaigns } = useGaiaStore();

  useEffect(() => {
    loadCampaigns();
  }, []);

  const loadCampaigns = async () => {
    setLoading(true);
    try {
      const response = await getCampaigns();
      if (response.success && response.data) {
        setCampaigns(response.data);
      } else {
        setError(response.message || 'Erro ao carregar campanhas.');
      }
    } catch (err) {
      console.error('Erro ao carregar campanhas:', err);
      setError('Erro ao carregar campanhas. Verifique o console.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    clearAllData(); // Limpa o localStorage completamente
    onLogout();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#001F3F] to-[#2ECC40] p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <img
              src="./logo.png"
              alt="Gaia Logo"
              className="w-12 h-12 object-contain"
            />
            <h1 className="text-3xl font-bold text-white">Gaia Dashboard</h1>
          </div>
          <Button
            onClick={handleLogout}
            variant="outline"
            className="flex items-center gap-2"
          >
            <LogOut size={18} />
            Sair
          </Button>
        </div>

        {error && (
          <div className="mb-6 bg-[#FF4136] text-white px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <div className="bg-white rounded-lg shadow-lg p-8">
<h2 className="text-2xl font-bold text-gray-800 mb-6">
            Minhas Campanhas ({campaigns.length})
          </h2>

          <div className="space-y-4">
            {loading ? (
              <div className="flex items-center justify-center p-8">
                <Loader2 size={24} className="animate-spin text-blue-600" />
                <span className="ml-2 text-gray-600">Carregando campanhas...</span>
              </div>
            ) : error ? (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
                <strong className="font-bold">Erro!</strong>
                <span className="block sm:inline"> {error}</span>
              </div>
            ) : campaigns.length === 0 ? (
              <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded relative" role="alert">
                <strong className="font-bold">Atenção!</strong>
                <span className="block sm:inline"> Nenhuma campanha encontrada. Crie uma nova.</span>
              </div>
            ) : (
              <ul className="space-y-3">
                {campaigns.map((campaign) => (
                  <li key={campaign.id} className="p-4 border rounded-lg shadow-sm flex justify-between items-center">
                    <span className="font-medium text-gray-800">{campaign.name}</span>
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                      campaign.status === 'active' ? 'bg-green-100 text-green-800' :
                      campaign.status === 'draft' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {campaign.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="font-semibold text-blue-900 mb-2">
              Informações de Segurança
            </h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• O acesso é controlado por um JWT com validade de 24h.</li>
              <li>• As chaves de API de terceiros são armazenadas criptografadas no banco de dados.</li>
              <li>• A lógica de autenticação foi movida para o backend.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
