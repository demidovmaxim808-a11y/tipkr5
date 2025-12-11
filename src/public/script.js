document.addEventListener('DOMContentLoaded', function() {
    // Элементы DOM
    const valueInput = document.getElementById('value');
    const fromSelect = document.getElementById('from');
    const toSelect = document.getElementById('to');
    const convertBtn = document.getElementById('convertBtn');
    const swapBtn = document.getElementById('swapBtn');
    const resultDiv = document.getElementById('result');
    const formulaDiv = document.getElementById('formula');
    const apiTestBtn = document.getElementById('apiTestBtn');
    const quickButtons = document.querySelectorAll('.quick-btn');
    const refreshHistoryBtn = document.getElementById('refreshHistory');
    const clearHistoryBtn = document.getElementById('clearHistory');
    const historyDiv = document.getElementById('history');
    
    // Базовая функция для выполнения запросов
    async function fetchAPI(url, options = {}) {
        try {
            const response = await fetch(url, options);
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error || `HTTP error! status: ${response.status}`);
            }
            
            return data;
        } catch (error) {
            console.error('API Error:', error);
            showError(error.message);
            return null;
        }
    }
    
    // Конвертировать температуру
    async function convertTemperature() {
        const value = valueInput.value;
        const from = fromSelect.value;
        const to = toSelect.value;
        
        if (!value || isNaN(value)) {
            showError('Пожалуйста, введите корректное числовое значение');
            return;
        }
        
        const url = `/api/convert?value=${value}&from=${from}&to=${to}`;
        const data = await fetchAPI(url);
        
        if (data) {
            displayResult(data);
            loadHistory(); // Обновляем историю после конвертации
        }
    }
    
    // Отобразить результат
    function displayResult(data) {
        resultDiv.innerHTML = `
            <div class="result-content">
                <div class="result-value">${data.value}°${data.from} =</div>
                <div class="result-converted">${data.result}°${data.to}</div>
                <div class="result-details">
                    <small>Конвертация: ${data.from} → ${data.to}</small>
                </div>
            </div>
        `;
        
        formulaDiv.textContent = data.formula || 'Формула не доступна';
    }
    
    // Показать ошибку
    function showError(message) {
        resultDiv.innerHTML = `
            <div class="result-error">
                <i class="fas fa-exclamation-triangle"></i>
                <p>${message}</p>
            </div>
        `;
        formulaDiv.textContent = 'Ошибка при конвертации';
    }
    
    // Поменять местами шкалы
    function swapScales() {
        const temp = fromSelect.value;
        fromSelect.value = toSelect.value;
        toSelect.value = temp;
        convertTemperature(); // Автоматически конвертируем после замены
    }
    
    // Загрузить историю конвертаций
    async function loadHistory() {
        const data = await fetchAPI('/api/history?limit=10');
        
        if (data && data.history.length > 0) {
            historyDiv.innerHTML = data.history.map(item => `
                <div class="history-item">
                    <div class="history-value">${item.value}°${item.from}</div>
                    <div class="history-scales">→ ${item.to}</div>
                    <div class="history-result">${item.result}°${item.to}</div>
                    <div class="history-time">${formatTime(item.timestamp)}</div>
                </div>
            `).join('');
        } else {
            historyDiv.innerHTML = `
                <div class="history-empty">
                    <i class="fas fa-history"></i>
                    <p>История конвертаций пуста</p>
                </div>
            `;
        }
    }
    
    // Очистить историю
    async function clearHistory() {
        if (confirm('Вы уверены, что хотите очистить историю конвертаций?')) {
            const data = await fetchAPI('/api/history', {
                method: 'DELETE'
            });
            
            if (data) {
                alert(`История очищена. Удалено ${data.deletedCount} записей.`);
                loadHistory();
            }
        }
    }
    
    // Форматировать время
    function formatTime(timestamp) {
        const date = new Date(timestamp);
        return date.toLocaleTimeString('ru-RU', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    }
    
    // Тестировать API
    async function testAPI() {
        const tests = [
            '/api/convert?value=100&from=C&to=F',
            '/api/convert/C/F/100',
            '/api/convert?value=32&from=F&to=C',
            '/api/history'
        ];
        
        let results = '<h4>Результаты тестирования API:</h4>';
        
        for (const testUrl of tests) {
            try {
                const response = await fetch(testUrl);
                const data = await response.json();
                
                results += `
                    <div class="test-result">
                        <strong>${testUrl}</strong>
                        <div class="test-status ${response.ok ? 'success' : 'error'}">
                            Status: ${response.status} ${response.ok ? 'OK' : 'Error'}
                        </div>
                        <pre>${JSON.stringify(data, null, 2)}</pre>
                    </div>
                `;
            } catch (error) {
                results += `
                    <div class="test-result">
                        <strong>${testUrl}</strong>
                        <div class="test-status error">Error: ${error.message}</div>
                    </div>
                `;
            }
        }
        
        // Показать результаты в новом окне
        const testWindow = window.open('', '_blank');
        testWindow.document.write(`
            <html>
                <head>
                    <title>Тестирование API</title>
                    <style>
                        body { font-family: monospace; padding: 20px; }
                        .test-result { margin-bottom: 20px; padding: 10px; border: 1px solid #ddd; }
                        .success { color: green; }
                        .error { color: red; }
                        pre { background: #f5f5f5; padding: 10px; overflow: auto; }
                    </style>
                </head>
                <body>
                    <h2>Тестирование API конвертера температур</h2>
                    ${results}
                </body>
            </html>
        `);
    }
    
    // Быстрые кнопки конвертации
    quickButtons.forEach(button => {
        button.addEventListener('click', function() {
            const from = this.getAttribute('data-from');
            const to = this.getAttribute('data-to');
            
            fromSelect.value = from;
            toSelect.value = to;
            
            // Подсветка активной кнопки
            quickButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            convertTemperature();
        });
    });
    
    // События
    convertBtn.addEventListener('click', convertTemperature);
    swapBtn.addEventListener('click', swapScales);
    apiTestBtn.addEventListener('click', testAPI);
    refreshHistoryBtn.addEventListener('click', loadHistory);
    clearHistoryBtn.addEventListener('click', clearHistory);
    
    // Конвертировать при изменении значения (с задержкой)
    let convertTimeout;
    valueInput.addEventListener('input', function() {
        clearTimeout(convertTimeout);
        convertTimeout = setTimeout(convertTemperature, 500);
    });
    
    // Конвертировать при изменении шкал
    fromSelect.addEventListener('change', convertTemperature);
    toSelect.addEventListener('change', convertTemperature);
    
    // Загрузить историю при загрузке страницы
    loadHistory();
    
    // Выполнить начальную конвертацию
    convertTemperature();
});