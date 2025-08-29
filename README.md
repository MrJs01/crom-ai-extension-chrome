# crom=ai-extension-chrome

Uma extensão do Chrome que permite gerar conteúdo usando a API do Google Gemini diretamente de qualquer campo de texto, com suporte a agentes personalizados.

## 🌟 Recursos

- **Geração de conteúdo com IA**: Use modelos Gemini para criar textos automaticamente
- **Agentes personalizados**: Crie agentes especializados com prompts do sistema
- **Acesso rápido**: Ative com atalho de teclado (`Ctrl+Shift+P`) ou menu de contexto
- **Cópia automática**: Conteúdo gerado é copiado automaticamente para a área de transferência
- **Interface intuitiva**: Design moderno e fácil de usar
- **Histórico de conversas**: Cada agente mantém seu histórico de interações

## 📁 Estrutura do Projeto

```
chrome-extension-gemini/
├── manifest.json              # Configuração principal da extensão
├── background/
│   └── service-worker.js      # Lógica de background e comunicação com API
├── content-scripts/
│   └── content.js             # Scripts injetados nas páginas web
├── popup/
│   ├── popup.html             # Interface de gerenciamento de agentes
│   ├── popup.css              # Estilos da interface
│   └── popup.js               # Lógica da interface
├── _locales/
│   └── pt_BR/
│       └── messages.json      # Traduções (Português Brasil)
└── icons/
    ├── icon16.png             # Ícone 16x16 pixels
    ├── icon48.png             # Ícone 48x48 pixels
    └── icon128.png            # Ícone 128x128 pixels
```

## 🚀 Instalação

### Pré-requisitos

1. **Chave API do Google AI Studio**
   - Acesse [Google AI Studio](https://aistudio.google.com/)
   - Crie uma conta (se não tiver)
   - Gere uma chave API em "API Key"

### Instalação no Chrome

1. **Baixe ou clone este repositório**
   ```bash
   git clone https://github.com/Mrjs01/gemini-agent-studio.git
   ```

2. **Abra o Chrome e acesse**
   ```
   chrome://extensions
   ```

3. **Ative o "Modo de desenvolvedor"** (canto superior direito)

4. **Clique em "Carregar sem compactação"**

5. **Selecione a pasta do projeto**

6. **Fixe a extensão na barra de ferramentas** (opcional)

## 🎯 Como Usar

### 1. Configurar Agentes

1. Clique no ícone da extensão na barra do Chrome
2. Clique em "+ Novo Agente"
3. Preencha as informações:
   - **Nome do Agente**: Nome identificador (ex: "Redator Profissional")
   - **Chave API Gemini**: Sua chave API do Google AI Studio
   - **Modelo**: Selecione o modelo Gemini (recomendado: gemini-2.5-flash-lite)
   - **Prompt do Sistema**: Instruções específicas para o agente (opcional)
4. Clique em "Salvar Agente"

### 2. Gerar Conteúdo

#### Método 1: Atalho de Teclado
1. Clique em qualquer campo de texto (input, textarea, etc.)
2. Pressione `Ctrl+Shift+P`
3. Selecione o agente desejado
4. Digite sua solicitação
5. Clique em "Gerar Conteúdo"
6. O conteúdo será copiado automaticamente - use `Ctrl+V` para colar

#### Método 2: Menu de Contexto
1. Clique com o botão direito em qualquer campo de texto
2. Selecione "Usar Gemini Agent Studio"
3. Siga os mesmos passos acima

### 3. Gerenciar Agentes

- **Editar**: Clique em "Editar" em qualquer agente
- **Excluir**: Clique em "Excluir" e confirme
- **Criar novo**: Clique em "+ Novo Agente"

## ⚙️ Configurações dos Agentes

### Modelos Disponíveis

- **gemini-1.5-pro-latest**: Modelo avançado, ideal para tarefas complexas
- **gemini-1.5-flash-latest**: Modelo balanceado entre velocidade e qualidade
- **gemini-2.5-flash-lite**: Modelo rápido, recomendado para uso frequente

### Prompt do Sistema

Use o prompt do sistema para definir o comportamento do agente. Exemplos:

```
Você é um redator profissional especializado em marketing digital. 
Escreva textos claros, persuasivos e otimizados para SEO.
```

```
Você é um assistente técnico especializado em programação JavaScript.
Forneça explicações claras e exemplos de código funcionais.
```

## 🔧 Solução de Problemas

### Problemas Comuns

**"Esta página foi bloqueada pelo Chrome"**
- A extensão agora usa injeção direta no DOM, resolvendo este problema

**Conteúdo não é copiado**
- Verifique permissões da extensão
- Tente colar manualmente com `Ctrl+V`

**Agente não aparece na lista**
- Recarregue a extensão em `chrome://extensions`
- Verifique se o agente foi salvo corretamente

### Recarregar a Extensão

1. Acesse `chrome://extensions`
2. Encontre "Gemini Agent Studio"
3. Clique no botão de atualização (🔄)

## 🔐 Segurança e Privacidade

- **Chaves API**: Armazenadas localmente no seu navegador
- **Dados**: Não coletamos nenhum dado pessoal
- **Conexões**: Comunicação direta com a API do Google Gemini
- **Permissões**: Apenas as necessárias para funcionamento da extensão

## 🛠️ Desenvolvimento

### Estrutura de Desenvolvimento

```bash
# Instale dependências (se necessário)
npm install

# Para testar localmente
# Siga os passos de instalação acima

# Para empacotar para distribuição
# Use o empacotador do Chrome em chrome://extensions
```

### Contribuindo

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/MinhaFeature`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova feature'`)
4. Push para a branch (`git push origin feature/MinhaFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está licenciado sob a Licença MIT.

Se possivel, colabore <3>