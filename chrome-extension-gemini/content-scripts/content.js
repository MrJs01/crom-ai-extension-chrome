// Escuta mensagens do service worker
window.addEventListener('message', (event) => {
  if (event.data.type === 'SHOW_GEMINI_PROMPT') {
    injectPromptUI();
  }
  
  if (event.data.type === 'INSERT_GENERATED_CONTENT') {
    if (window.currentTargetElement) {
      // Copia o conteúdo para a área de transferência
      copyToClipboard(event.data.content)
        .then(() => {
          // Mostra mensagem de sucesso
          showTemporaryMessage('Conteúdo copiado! Use Ctrl+V para colar.');
          
          // Fecha o prompt
          closePrompt();
          
          // Foca no elemento alvo para facilitar a colagem
          window.currentTargetElement.focus();
        })
        .catch(() => {
          // Se falhar ao copiar, insere diretamente
          insertContentDirectly(event.data.content);
          closePrompt();
        });
    } else {
      closePrompt();
    }
  }
  
  if (event.data.type === 'CLOSE_PROMPT') {
    closePrompt();
  }
});

// Adiciona listener para menu de contexto
document.addEventListener('contextmenu', (e) => {
  const target = e.target;
  if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
    // Registra o elemento para o menu de contexto
    window.currentTargetElement = target;
    window.currentContextText = target.value || target.textContent || '';
  }
});

function injectPromptUI() {
  // Remove qualquer instância anterior
  const existingContainer = document.getElementById('gemini-prompt-overlay');
  if (existingContainer) {
    existingContainer.remove();
  }
  
  // Cria o overlay
  const overlay = document.createElement('div');
  overlay.id = 'gemini-prompt-overlay';
  overlay.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
    z-index: 2147483646;
    display: flex;
    justify-content: center;
    align-items: center;
  `;
  
  // Cria o container do prompt
  const container = document.createElement('div');
  container.style.cssText = `
    background: white;
    border-radius: 12px;
    box-shadow: 0 10px 30px rgba(0,0,0,0.3);
    width: 90%;
    max-width: 600px;
    max-height: 80vh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  `;
  
  // Barra de título com botão de fechar
  const titleBar = document.createElement('div');
  titleBar.style.cssText = `
    background: #1a73e8;
    color: white;
    padding: 15px 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    cursor: move;
  `;
  
  const title = document.createElement('div');
  title.textContent = 'Gemini Agent Studio';
  title.style.cssText = `
    font-weight: bold;
    font-size: 18px;
  `;
  
  const closeBtn = document.createElement('button');
  closeBtn.innerHTML = '&times;';
  closeBtn.style.cssText = `
    background: none;
    border: none;
    color: white;
    font-size: 28px;
    cursor: pointer;
    padding: 0;
    width: 35px;
    height: 35px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    transition: background-color 0.2s;
  `;
  
  closeBtn.addEventListener('click', () => {
    closePrompt();
  });
  
  closeBtn.addEventListener('mouseenter', () => {
    closeBtn.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
  });
  
  closeBtn.addEventListener('mouseleave', () => {
    closeBtn.style.backgroundColor = 'transparent';
  });
  
  titleBar.appendChild(title);
  titleBar.appendChild(closeBtn);
  container.appendChild(titleBar);
  
  // Conteúdo do prompt
  const promptContent = document.createElement('div');
  promptContent.id = 'gemini-prompt-content';
  promptContent.style.cssText = `
    padding: 20px;
    flex: 1;
    overflow-y: auto;
    max-height: calc(80vh - 70px);
  `;
  
  // Conteúdo HTML do prompt
  promptContent.innerHTML = `
    <div class="agent-selector" style="display: flex; gap: 10px; margin-bottom: 20px; align-items: center;">
      <label for="agent-select" style="font-weight: bold; color: #1a73e8; white-space: nowrap;">Agente:</label>
      <select id="agent-select" style="flex: 1; padding: 10px; border: 1px solid #ddd; border-radius: 4px; font-size: 14px;"></select>
      <button id="manage-agents" title="Gerenciar agentes" style="padding: 10px 12px; background: #f0f0f0; border: 1px solid #ddd; border-radius: 4px; cursor: pointer; font-size: 16px;">⚙️</button>
    </div>
    
    <div class="prompt-area" style="margin-bottom: 20px;">
      <label for="user-prompt" style="font-weight: bold; margin-bottom: 8px; display: block; color: #1a73e8;">O que você quer que eu escreva?</label>
      <textarea id="user-prompt" placeholder="Ex: Escreva um parágrafo sobre inteligência artificial..." style="width: 100%; height: 120px; padding: 12px; border: 1px solid #ddd; border-radius: 4px; resize: vertical; font-family: inherit; font-size: 14px; box-sizing: border-box;"></textarea>
    </div>
    
    <div class="actions" style="display: flex; gap: 10px;">
      <button id="cancel-prompt" style="flex: 1; padding: 12px; border: none; border-radius: 4px; cursor: pointer; font-weight: bold; font-size: 14px; background: #f1f3f4; color: #3c4043; transition: background-color 0.2s;">Cancelar</button>
      <button id="submit-prompt" style="flex: 1; padding: 12px; border: none; border-radius: 4px; cursor: pointer; font-weight: bold; font-size: 14px; background: #1a73e8; color: white; transition: background-color 0.2s;">Gerar Conteúdo</button>
    </div>
    
    <div class="status" id="status-message" style="margin-top: 15px; padding: 12px; border-radius: 4px; font-size: 14px; display: none;"></div>
  `;
  
  container.appendChild(promptContent);
  overlay.appendChild(container);
  document.body.appendChild(overlay);
  
  // Torna o popup arrastável
  makeElementDraggable(container, titleBar);
  
  // Fecha ao clicar fora
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      closePrompt();
    }
  });
  
  // Fecha ao pressionar ESC
  const escapeHandler = (e) => {
    if (e.key === 'Escape') {
      closePrompt();
      document.removeEventListener('keydown', escapeHandler);
    }
  };
  document.addEventListener('keydown', escapeHandler);
  
  // Inicializa o prompt após um pequeno delay
  setTimeout(() => {
    initializePrompt();
  }, 100);
}

function initializePrompt() {
  const agentSelect = document.getElementById('agent-select');
  const userPrompt = document.getElementById('user-prompt');
  const statusMessage = document.getElementById('status-message');
  
  // Foca automaticamente no campo de texto
  if (userPrompt) {
    userPrompt.focus();
  }
  
  // Carrega agentes
  loadAgents();
  
  // Botão de gerenciar agentes
  const manageBtn = document.getElementById('manage-agents');
  if (manageBtn) {
    manageBtn.addEventListener('click', () => {
      chrome.runtime.sendMessage({type: 'OPEN_AGENT_MANAGER'});
      closePrompt();
    });
  }
  
  // Botão de cancelar
  const cancelBtn = document.getElementById('cancel-prompt');
  if (cancelBtn) {
    cancelBtn.addEventListener('click', () => {
      closePrompt();
    });
  }
  
  // Botão de enviar
  const submitBtn = document.getElementById('submit-prompt');
  if (submitBtn) {
    submitBtn.addEventListener('click', submitPrompt);
  }
  
  // Submeter com Enter (sem Shift)
  if (userPrompt) {
    userPrompt.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        submitPrompt();
      }
    });
  }
  
  function submitPrompt() {
    if (!userPrompt.value.trim()) {
      showStatus('Por favor, insira uma solicitação', 'error');
      userPrompt.focus();
      return;
    }
    
    const selectedAgentId = agentSelect.value;
    if (!selectedAgentId) {
      showStatus('Por favor, selecione um agente', 'error');
      return;
    }
    
    // Desabilita botões durante o processamento
    const buttons = document.querySelectorAll('#gemini-prompt-overlay button');
    buttons.forEach(btn => btn.disabled = true);
    showStatus('Gerando conteúdo...', 'success');
    
    try {
      // Obtém o agente selecionado
      chrome.runtime.sendMessage({type: 'GET_AGENTS'}, (agentsResponse) => {
        const agent = agentsResponse.agents.find(a => a.id === selectedAgentId);
        
        if (!agent) {
          throw new Error('Agente não encontrado');
        }
        
        // Envia para a API
        chrome.runtime.sendMessage({
          type: 'GENERATE_CONTENT',
          agent,
          userPrompt: userPrompt.value,
          contextText: window.currentContextText || ''
        }, (response) => {
          if (response.error) {
            throw new Error(response.error);
          }
          
          // Processa a resposta
          const generatedText = response.response.candidates[0].content.parts[0].text;
          
          // Envia para copiar e inserir
          window.postMessage({
            type: 'INSERT_GENERATED_CONTENT',
            content: generatedText
          }, '*');
        });
      });
      
    } catch (error) {
      console.error('Erro:', error);
      showStatus(`Erro: ${error.message}`, 'error');
      buttons.forEach(btn => btn.disabled = false);
    }
  }
  
  function loadAgents() {
    chrome.runtime.sendMessage({type: 'GET_AGENTS'}, (response) => {
      if (response.agents && response.agents.length > 0) {
        agentSelect.innerHTML = '';
        response.agents.forEach(agent => {
          const option = document.createElement('option');
          option.value = agent.id;
          option.textContent = agent.name || `Agente ${agent.id.substring(0, 6)}`;
          agentSelect.appendChild(option);
        });
        
        // Seleciona o primeiro agente por padrão
        if (agentSelect.options.length > 0) {
          agentSelect.selectedIndex = 0;
        }
      } else {
        agentSelect.innerHTML = '<option value="">Nenhum agente configurado</option>';
        document.getElementById('submit-prompt').disabled = true;
        showStatus('Configure um agente primeiro', 'error');
      }
    });
  }
  
  function showStatus(message, type) {
    if (statusMessage) {
      statusMessage.textContent = message;
      statusMessage.className = 'status';
      statusMessage.style.display = 'block';
      
      if (type === 'error') {
        statusMessage.style.backgroundColor = '#fce8e6';
        statusMessage.style.color = '#c5221f';
        statusMessage.style.border = '1px solid #fad2cf';
      } else {
        statusMessage.style.backgroundColor = '#e6f4ea';
        statusMessage.style.color = '#137333';
        statusMessage.style.border = '1px solid #a3d4b5';
      }
    }
  }
}

function makeElementDraggable(element, handle) {
  let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
  
  if (handle) {
    handle.onmousedown = dragMouseDown;
  }
  
  function dragMouseDown(e) {
    e = e || window.event;
    e.preventDefault();
    // Obtém a posição do mouse ao iniciar o arrasto
    pos3 = e.clientX;
    pos4 = e.clientY;
    document.onmouseup = closeDragElement;
    document.onmousemove = elementDrag;
  }
  
  function elementDrag(e) {
    e = e || window.event;
    e.preventDefault();
    // Calcula a nova posição
    pos1 = pos3 - e.clientX;
    pos2 = pos4 - e.clientY;
    pos3 = e.clientX;
    pos4 = e.clientY;
    // Define a nova posição do elemento
    element.style.top = (element.offsetTop - pos2) + "px";
    element.style.left = (element.offsetLeft - pos1) + "px";
  }
  
  function closeDragElement() {
    // Para de mover quando o mouse é liberado
    document.onmouseup = null;
    document.onmousemove = null;
  }
}

function closePrompt() {
  const overlay = document.getElementById('gemini-prompt-overlay');
  if (overlay) {
    overlay.remove();
  }
}

// Função para copiar conteúdo para a área de transferência
function copyToClipboard(text) {
  // Tenta usar a API moderna de clipboard primeiro
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text);
  } else {
    // Fallback para método antigo
    return new Promise((resolve, reject) => {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      
      // Evita rolar a página
      textArea.style.top = "0";
      textArea.style.left = "0";
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";
      
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      
      try {
        const successful = document.execCommand('copy');
        document.body.removeChild(textArea);
        if (successful) {
          resolve();
        } else {
          reject(new Error('Falha ao copiar'));
        }
      } catch (err) {
        document.body.removeChild(textArea);
        reject(err);
      }
    });
  }
}

// Função para inserir conteúdo diretamente (fallback)
function insertContentDirectly(content) {
  if (window.currentTargetElement) {
    // Se for um textarea ou input, insere o conteúdo
    if (window.currentTargetElement.tagName === 'TEXTAREA' || window.currentTargetElement.tagName === 'INPUT') {
      const currentValue = window.currentTargetElement.value || '';
      window.currentTargetElement.value = currentValue + (currentValue ? '\n' : '') + content;
      window.currentTargetElement.focus();
    } else if (window.currentTargetElement.isContentEditable) {
      // Para elementos editáveis
      const currentValue = window.currentTargetElement.textContent || '';
      window.currentTargetElement.textContent = currentValue + (currentValue ? '\n' : '') + content;
      window.currentTargetElement.focus();
    }
  }
}

// Função para mostrar mensagem temporária
function showTemporaryMessage(message) {
  // Cria um elemento de notificação temporária
  const notification = document.createElement('div');
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: #1a73e8;
    color: white;
    padding: 15px 20px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    z-index: 2147483647;
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    font-size: 14px;
    max-width: 300px;
  `;
  
  document.body.appendChild(notification);
  
  // Remove a notificação após 3 segundos
  setTimeout(() => {
    if (notification.parentNode) {
      notification.parentNode.removeChild(notification);
    }
  }, 3000);
}