# Guia de Recuperação Pós-Desligamento do Projeto Gaia 10.0

Este guia detalha os passos necessários para iniciar, verificar e solucionar problemas no ambiente de desenvolvimento do Gaia 10.0, que é executado via Docker e Docker Compose.

## 1. Pré-requisitos

Certifique-se de que o **Docker** e o **Docker Compose** (ou `docker compose` CLI) estejam instalados e em execução em sua máquina.

## 2. Configuração Inicial

O projeto utiliza um arquivo `.env` para gerenciar variáveis de ambiente sensíveis, como senhas do banco de dados e chaves secretas.

1.  **Crie o arquivo `.env`**:
    ```bash
    cp .env.example .env
    ```

2.  **Edite o arquivo `.env`**:
    Abra o arquivo `.env` e substitua os valores de exemplo por senhas fortes e únicas, especialmente para `JWT_SECRET` e `AES_SECRET_KEY`.

    > **IMPORTANTE**: Nunca use valores padrão em produção. O `docker-compose.yml` utiliza os valores do `.env` para configurar o banco de dados e o backend.

## 3. Inicialização do Projeto

Execute o comando a seguir no diretório raiz do projeto (`gaia-10-0-deploy/`):

```bash
docker compose up --build -d
```

| Opção | Descrição |
| :--- | :--- |
| `--build` | Força a reconstrução das imagens (necessário após alterações no código ou Dockerfiles). |
| `-d` | Executa os contêineres em modo *detached* (segundo plano). |

## 4. Verificação do Status

Verifique se todos os serviços foram iniciados corretamente:

```bash
docker compose ps
```

Você deve ver os seguintes serviços com o status `running`:

| Serviço | Porta | Descrição |
| :--- | :--- | :--- |
| `gaia-postgres` | 5432 | Banco de dados PostgreSQL. |
| `gaia-backend` | 3001 | Servidor Express/TypeScript. |
| `gaia-frontend` | 8080 | Aplicação React (servida via Nginx). |

## 5. Acesso à Aplicação

*   **Frontend**: Acesse `http://localhost:8080` no seu navegador.
*   **Backend (API)**: O backend está acessível em `http://localhost:3001/api`. Você pode testar o *health check* em `http://localhost:3001/health`.

## 6. Solução de Problemas e Recuperação

### 6.1. Contêineres Falhando (Status `Exited` ou `Restarting`)

1.  **Verifique os logs do serviço falho**:
    ```bash
    docker compose logs <nome_do_servico>
    # Exemplo: docker compose logs backend
    ```
    Os logs indicarão a causa da falha (ex: erro de conexão com o DB, erro de sintaxe no código, porta já em uso).

2.  **Reinicie o serviço**:
    ```bash
    docker compose restart <nome_do_servico>
    ```

### 6.2. Falha de Conexão com o Banco de Dados (`postgres`)

O serviço `backend` depende do `postgres` estar saudável. Se o `backend` falhar com um erro de conexão, pode ser que o banco de dados ainda esteja inicializando.

*   **Solução**: Aguarde alguns segundos e reinicie apenas o backend:
    ```bash
    docker compose restart backend
    ```

### 6.3. Corrupção ou Perda de Dados do Banco de Dados

O banco de dados utiliza um volume Docker chamado `postgres_data` para persistir os dados.

*   **Localização do Volume**: O volume é gerenciado pelo Docker e armazena os dados do PostgreSQL.
*   **Recuperação (Perda de Dados)**: Se o volume estiver corrompido e você precisar de um estado limpo (e puder perder os dados atuais), você deve remover o volume e reiniciar o serviço.

    1.  **Desligue o projeto**:
        ```bash
        docker compose down
        ```
    2.  **Remova o volume de dados**:
        ```bash
        docker volume rm gaia-10-0-deploy_postgres_data
        ```
        > **ATENÇÃO**: Este comando **DELETARÁ** todos os dados do banco de dados.
    3.  **Reinicie o projeto**:
        ```bash
        docker compose up --build -d
        ```
        O Docker recriará o volume e o PostgreSQL será inicializado com o esquema padrão (`schema.sql`).

### 6.4. Limpeza Completa

Para parar e remover todos os contêineres, redes e volumes (exceto os volumes de dados persistentes):

```bash
docker compose down
```

Para remover **todos** os volumes (incluindo dados do DB, uploads e logs):

```bash
docker compose down -v
```
> **ATENÇÃO**: Use `-v` apenas se você deseja **DELETAR** permanentemente todos os dados persistidos.

## 7. Referências

*   [Documentação Oficial do Docker Compose](https://docs.docker.com/compose/)
*   [Melhores Práticas de Segurança em Docker](https://docs.docker.com/develop/develop-security/best-practices/)
