document.addEventListener('DOMContentLoaded', () => {
    const newAgentBtn = document.getElementById('new-agent');
    const agentEditor = document.getElementById('agent-editor');
    const saveAgentBtn = document.getElementById('save-agent');
    const cancelAgentBtn = document.getElementById('cancel-agent');
    const statusMessage = document.getElementById('status-message');
    
    let editingAgentId = null;
    
    // Carrega agentes na inicialização
    loadAgents();
    
    // Botão para novo agente
    newAgentBtn.addEventListener('click', () => {
        editingAgentId = null;
        document.getElementById('editor-title').textContent = 'Novo Agente';
        document.getElementById('agent-name').value = '';
        document.getElementById('api-key').value = '';
        document.getElementById('system-prompt').value = '';
        document.getElementById('model-select').value = 'gemini-2.5-flash-lite';
        
        agentEditor.style.display = 'block';
        newAgentBtn.style.display = 'none';
        document.getElementById('agents-list').style.display = 'none';
    });
    
    // Botão para salvar agente
    saveAgentBtn.addEventListener('click', async () => {
        const name = document.getElementById('agent-name').value.trim();
        const apiKey = document.getElementById('api-key').value.trim();
        const model = document.getElementById('model-select').value;
        const systemPrompt = document.getElementById('system-prompt').value.trim();
        
        if (!name) {
            showStatus('Por favor, insira um nome para o agente', 'error');
            return;
        }
        
        if (!apiKey) {
            showStatus('Por favor, insira uma chave API válida', 'error');
            return;
        }
        
        // Prepara o histórico inicial se houver prompt do sistema
        let history = [];
        if (systemPrompt) {
            history = [
                {
                    role: 'user',
                    parts: [{ text: systemPrompt }]
                },
                {
                    role: 'model',
                    parts: [{ text: 'Entendido! Estou pronto para ajudar.' }]
                }
            ];
        }
        
        const agent = {
            id: editingAgentId || Date.now().toString(),
            name,
            apiKey,
            model,
            systemPrompt,
            history
        };
        
        try {
            // Salva o agente
            const agentsResponse = await chrome.runtime.sendMessage({
                type: 'GET_AGENTS'
            });
            
            let agents = agentsResponse.agents || [];
            const existingIndex = agents.findIndex(a => a.id === agent.id);
            
            if (existingIndex >= 0) {
                agents[existingIndex] = agent;
            } else {
                agents.push(agent);
            }
            
            await chrome.runtime.sendMessage({
                type: 'SAVE_AGENT',
                agents
            });
            
            // Atualiza a lista
            loadAgents();
            
            // Reseta o editor
            agentEditor.style.display = 'none';
            newAgentBtn.style.display = 'block';
            document.getElementById('agents-list').style.display = 'block';
            
            showStatus('Agente salvo com sucesso!', 'success');
            
        } catch (error) {
            console.error('Erro ao salvar agente:', error);
            showStatus(`Erro: ${error.message}`, 'error');
        }
    });
    
    // Botão para cancelar edição
    cancelAgentBtn.addEventListener('click', () => {
        agentEditor.style.display = 'none';
        newAgentBtn.style.display = 'block';
        document.getElementById('agents-list').style.display = 'block';
    });
    
    function loadAgents() {
        chrome.runtime.sendMessage({type: 'GET_AGENTS'}, (response) => {
            const agentsList = document.getElementById('agents-list');
            agentsList.innerHTML = '';
            
            if (response.agents && response.agents.length > 0) {
                response.agents.forEach(agent => {
                    const agentItem = document.createElement('div');
                    agentItem.className = 'agent-item';
                    agentItem.innerHTML = `
                        <h3>${agent.name}</h3>
                        <p>Modelo: ${agent.model}</p>
                        <p>${agent.systemPrompt ? agent.systemPrompt.substring(0, 50) + '...' : 'Sem prompt do sistema'}</p>
                        <div class="agent-item-controls">
                            <button class="edit-agent" data-id="${agent.id}">Editar</button>
                            <button class="delete-agent" data-id="${agent.id}">Excluir</button>
                        </div>
                    `;
                    agentsList.appendChild(agentItem);
                });
                
                // Adiciona eventos aos botões
                document.querySelectorAll('.edit-agent').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        const agentId = e.target.getAttribute('data-id');
                        editAgent(agentId);
                    });
                });
                
                document.querySelectorAll('.delete-agent').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        const agentId = e.target.getAttribute('data-id');
                        deleteAgent(agentId);
                    });
                });
            } else {
                agentsList.innerHTML = '<p>Nenhum agente configurado. Clique em "+ Novo Agente" para começar.</p>';
            }
        });
    }
    
    function editAgent(agentId) {
        chrome.runtime.sendMessage({type: 'GET_AGENTS'}, (response) => {
            const agent = response.agents.find(a => a.id === agentId);
            if (agent) {
                editingAgentId = agent.id;
                document.getElementById('editor-title').textContent = 'Editar Agente';
                document.getElementById('agent-name').value = agent.name;
                document.getElementById('api-key').value = agent.apiKey;
                document.getElementById('model-select').value = agent.model;
                document.getElementById('system-prompt').value = agent.systemPrompt || '';
                
                agentEditor.style.display = 'block';
                newAgentBtn.style.display = 'none';
                document.getElementById('agents-list').style.display = 'none';
            }
        });
    }
    
    function deleteAgent(agentId) {
        if (confirm('Tem certeza que deseja excluir este agente? Esta ação não pode ser desfeita.')) {
            chrome.runtime.sendMessage({type: 'GET_AGENTS'}, (response) => {
                const agents = (response.agents || []).filter(a => a.id !== agentId);
                
                chrome.runtime.sendMessage({
                    type: 'SAVE_AGENT',
                    agents
                }, () => {
                    loadAgents();
                    showStatus('Agente excluído com sucesso!', 'success');
                });
            });
        }
    }
    
    function showStatus(message, type) {
        statusMessage.textContent = message;
        statusMessage.className = 'status';
        if (type === 'error') {
            statusMessage.classList.add('status-error');
        } else {
            statusMessage.classList.add('status-success');
        }
        statusMessage.style.display = 'block';
        
        // Esconde após 3 segundos
        setTimeout(() => {
            statusMessage.style.display = 'none';
        }, 3000);
    }
});