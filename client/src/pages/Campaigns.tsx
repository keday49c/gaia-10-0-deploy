import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useGaiaStore } from '@/store/useGaiaStore';
import api from '@/lib/api';
import { Plus, Zap, TrendingUp, Loader2 } from 'lucide-react';

interface Campaign {
  id: number;
  name: string;
  status: 'draft' | 'active' | 'archived';
  // Adicionar outros campos conforme necessário
}

export default function Campaigns() {
  const { campaigns, setCampaigns } = useGaiaStore();
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    titulo: '',
    descricao: '',
    orcamento: '',
    texto: '',
    cidades: '',
    idade_min: '',
    idade_max: '',
    interesses: '',
  });

    const [loading, setLoading] = useState(false);

  // Carrega campanhas do Zustand (já carregadas no Dashboard)
  // Se precisar recarregar, pode-se chamar a função da API aqui
  const loadCampaigns = async () => {
    setLoading(true);
    try {
      const response = await api.get('/campaigns');
      setCampaigns(response.data);
    } catch (err) {
      console.error('Erro ao recarregar campanhas:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Recarrega campanhas ao entrar na página
    loadCampaigns();
  }, []);

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Apenas os campos 'name' e 'status' são obrigatórios no backend
      const payload = {
        name: formData.titulo,
        status: 'draft', // Nova campanha começa como rascunho
        // Outros campos podem ser adicionados ao payload se o backend for atualizado
      };

      const response = await api.post('/campaigns', payload);

      if (response.status === 201) {
        alert('Campanha criada com sucesso!');
        setFormData({
          titulo: '',
          descricao: '',
          orcamento: '',
          texto: '',
          cidades: '',
          idade_min: '',
          idade_max: '',
          interesses: '',
        });
        setShowForm(false);
        loadCampaigns();
      } else {
        alert('Erro ao criar campanha: ' + response.data.message);
      }
    } catch (err) {
      console.error('Erro ao criar campanha:', err);
      alert('Erro ao criar campanha');
    } finally {
      setLoading(false);
    }
  };

  const handleDispararCampanha = async (campaignId: number) => {
    setLoading(true);
    try {
      // Rota de disparo de campanha (simulada)
      const response = await api.post(`/campaigns/${campaignId}/disparar`, {
        // Payload de disparo
      });

      if (response.status === 200) {
        alert('Campanha disparada com sucesso!');
        loadCampaigns();
      } else {
        alert('Erro ao disparar campanha: ' + response.data.message);
      }
    } catch (err) {
      console.error('Erro ao disparar campanha:', err);
      alert('Erro ao disparar campanha');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#001F3F] to-[#2ECC40] p-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-white">Campanhas</h1>
          <Button
            onClick={() => setShowForm(!showForm)}
            className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-2"
          >
            <Plus size={20} />
            Nova Campanha
          </Button>
        </div>

        {showForm && (
          <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Criar Nova Campanha</h2>
            <form onSubmit={handleCreateCampaign} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Título</label>
                  <Input
                    value={formData.titulo}
                    onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                    placeholder="Ex: Black Friday 2025"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Orçamento (R$)</label>
                  <Input
                    type="number"
                    value={formData.orcamento}
                    onChange={(e) => setFormData({ ...formData, orcamento: e.target.value })}
                    placeholder="1000"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
                <Input
                  value={formData.descricao}
                  onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                  placeholder="Descrição da campanha"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Texto do Anúncio</label>
                <textarea
                  value={formData.texto}
                  onChange={(e) => setFormData({ ...formData, texto: e.target.value })}
                  placeholder="Texto principal do anúncio"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cidades (separadas por vírgula)</label>
                  <Input
                    value={formData.cidades}
                    onChange={(e) => setFormData({ ...formData, cidades: e.target.value })}
                    placeholder="São Paulo, Rio de Janeiro"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Interesses (separados por vírgula)</label>
                  <Input
                    value={formData.interesses}
                    onChange={(e) => setFormData({ ...formData, interesses: e.target.value })}
                    placeholder="tecnologia, marketing"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Idade Mínima</label>
                  <Input
                    type="number"
                    value={formData.idade_min}
                    onChange={(e) => setFormData({ ...formData, idade_min: e.target.value })}
                    placeholder="18"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Idade Máxima</label>
                  <Input
                    type="number"
                    value={formData.idade_max}
                    onChange={(e) => setFormData({ ...formData, idade_max: e.target.value })}
                    placeholder="65"
                  />
                </div>
              </div>

              <div className="flex gap-4">
                <Button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center gap-2"
                  disabled={loading}
                >
                  {loading && <Loader2 size={18} className="animate-spin" />}
                  {loading ? 'Criando...' : 'Criar Campanha'}
                </Button>
                <Button
                  type="button"
                  onClick={() => setShowForm(false)}
                  variant="outline"
                  className="flex-1"
                >
                  Cancelar
                </Button>
              </div>
            </form>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {campaigns.map((campaign) => (
            <div key={campaign.id} className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-800">{campaign.name}</h3>
                  <p className="text-sm text-gray-500">
                    ID: {campaign.id}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    campaign.status === 'active'
                      ? 'bg-green-100 text-green-800'
                      : campaign.status === 'draft'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {campaign.status}
                </span>
              </div>

              <div className="mb-4 p-3 bg-gray-50 rounded">
                <p className="text-sm text-gray-600">
                  <strong>Status:</strong> {campaign.status}
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  <strong>Próxima Ação:</strong> {campaign.status === 'draft' ? 'Disparar' : 'Ver Relatório'}
                </p>
              </div>

              <div className="flex gap-2">
                {campaign.status === 'draft' && (
                  <Button
                    onClick={() => handleDispararCampanha(campaign.id)}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white flex items-center justify-center gap-2"
                    disabled={loading}
                  >
                    <Zap size={18} />
                    Disparar
                  </Button>
                )}
                <Button
                  onClick={() => {
                    window.location.href = `/relatorio/${campaign.id}`;
                  }}
                  variant="outline"
                  className="flex-1 flex items-center justify-center gap-2"
                >
                  <TrendingUp size={18} />
                  Relatório
                </Button>
              </div>
            </div>
          ))}
        </div>

        {campaigns.length === 0 && !showForm && (
          <div className="text-center py-12">
            <p className="text-white text-lg">Nenhuma campanha criada ainda</p>
            <p className="text-white text-sm opacity-75">Clique em "Nova Campanha" para começar</p>
          </div>
        )}
      </div>
    </div>
  );
}

