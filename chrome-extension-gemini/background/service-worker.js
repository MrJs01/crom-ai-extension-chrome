// Gerencia os comandos e comunicação entre componentes
let currentTargetElement = null;
let currentContextText = '';

// Cria o menu de contexto
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "gemini-agent-studio",
    title: "Usar Gemini Agent Studio",
    contexts: ["editable"]
  });
});

// Listener para o comando de atalho
chrome.commands.onCommand.addListener((command) => {
  if (command === 'trigger-agent') {
    chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
      chrome.scripting.executeScript({
        target: {tabId: tabs[0].id},
        func: () => {
          // Verifica se o foco está em um campo de entrada
          const activeElement = document.activeElement;
          if (activeElement && (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA' || activeElement.isContentEditable)) {
            // Salva referência ao elemento e seu conteúdo
            window.currentTargetElement = activeElement;
            window.currentContextText = activeElement.value || activeElement.textContent || '';
            
            // Envia mensagem para mostrar o prompt
            window.postMessage({type: 'SHOW_GEMINI_PROMPT'}, '*');
          }
        }
      });
    });
  }
});

// Listener para o menu de contexto
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "gemini-agent-studio") {
    chrome.scripting.executeScript({
      target: {tabId: tab.id},
      func: () => {
        // O elemento alvo já foi registrado no content script
        if (window.currentTargetElement) {
          // Envia mensagem para mostrar o prompt
          window.postMessage({type: 'SHOW_GEMINI_PROMPT'}, '*');
        }
      }
    });
  }
});

// Gerencia mensagens entre componentes
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'GET_AGENTS') {
    chrome.storage.local.get(['agents'], (data) => {
      sendResponse({agents: data.agents || []});
    });
    return true; // Mantém o canal aberto para resposta assíncrona
  }
  
  if (request.type === 'SAVE_AGENT') {
    const agents = JSON.parse(JSON.stringify(request.agents || []));
    chrome.storage.local.set({agents}, () => {
      sendResponse({success: true});
    });
    return true;
  }
  
  if (request.type === 'GENERATE_CONTENT') {
    fetchGeminiResponse(request).then(response => {
      sendResponse({response});
    }).catch(error => {
      sendResponse({error: error.message});
    });
    return true;
  }
  
  if (request.type === 'OPEN_AGENT_MANAGER') {
    chrome.action.openPopup();
    sendResponse({success: true});
    return true;
  }
});

async function fetchGeminiResponse(request) {
  const { agent, userPrompt, contextText } = request;
  const apiKey = agent.apiKey;
  const model = agent.model || 'gemini-2.5-flash-lite';
  
  // Constrói o histórico de conversa do agente
  const contents = [...(agent.history || [])];
  
  // Adiciona o contexto atual e o novo prompt do usuário
  contents.push({
    role: 'user',
    parts: [{
      text: `Texto atual: "${contextText}"\n\nInstrução: ${userPrompt}`
    }]
  });
  
  const requestBody = {
    contents,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 2048
    }
  };
  
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    }
  );
  
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API error: ${response.status} - ${errorText}`);
  }
  
  return response.json();
}