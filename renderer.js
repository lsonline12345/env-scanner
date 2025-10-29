const { ipcRenderer } = require('electron');

class ScannerUI {
    constructor() {
        this.scanBtn = document.getElementById('scan-btn');
        this.loading = document.getElementById('loading');
        this.results = document.getElementById('results');
        this.resultsContent = document.getElementById('results-content');
        this.error = document.getElementById('error');
        this.exportBtn = document.getElementById('export-btn');

        this.setupEventListeners();
    }

    setupEventListeners() {
        this.scanBtn.addEventListener('click', () => this.startScan());
        this.exportBtn.addEventListener('click', () => this.exportReport());
    }

    async startScan() {
        this.scanBtn.disabled = true;
        this.loading.classList.remove('hidden');
        this.results.classList.add('hidden');
        this.error.classList.add('hidden');

        try {
            const result = await ipcRenderer.invoke('start-scan');
            
            if (result.success) {
                this.displayResults(result.data);
            } else {
                this.showError(result.error);
            }
        } catch (error) {
            this.showError(error.message);
        } finally {
            this.scanBtn.disabled = false;
            this.loading.classList.add('hidden');
        }
    }

    displayResults(data) {
        this.resultsContent.innerHTML = '';
        
        // 按类别显示结果
        Object.keys(data).forEach(category => {
            if (category === '扫描信息') return;
            
            const categoryDiv = document.createElement('div');
            categoryDiv.className = 'category';
            
            const categoryTitle = document.createElement('h3');
            categoryTitle.textContent = category;
            categoryDiv.appendChild(categoryTitle);
            
            const items = data[category];
            if (Array.isArray(items) && items.length > 0) {
                items.forEach(item => {
                    const itemDiv = document.createElement('div');
                    itemDiv.className = 'item';
                    
                    const nameSpan = document.createElement('span');
                    nameSpan.className = 'item-name';
                    nameSpan.textContent = item.项目;
                    
                    const detailsSpan = document.createElement('span');
                    detailsSpan.className = 'item-details';
                    detailsSpan.textContent = item.详情;
                    
                    itemDiv.appendChild(nameSpan);
                    itemDiv.appendChild(detailsSpan);
                    categoryDiv.appendChild(itemDiv);
                });
            } else {
                const emptyDiv = document.createElement('div');
                emptyDiv.className = 'item';
                emptyDiv.innerHTML = '<span class="item-name">未检测到项目</span>';
                categoryDiv.appendChild(emptyDiv);
            }
            
            this.resultsContent.appendChild(categoryDiv);
        });

        // 添加扫描信息
        const scanInfoDiv = document.createElement('div');
        scanInfoDiv.className = 'category';
        
        const scanInfoTitle = document.createElement('h3');
        scanInfoTitle.textContent = '扫描信息';
        scanInfoDiv.appendChild(scanInfoTitle);
        
        const scanInfoItem = document.createElement('div');
        scanInfoItem.className = 'item';
        scanInfoItem.innerHTML = `
            <span class="item-name">${data.扫描信息.扫描时间}</span>
            <span class="item-details">扫描耗时: ${data.扫描信息.扫描耗时}</span>
        `;
        scanInfoDiv.appendChild(scanInfoItem);
        
        this.resultsContent.appendChild(scanInfoDiv);

        this.results.classList.remove('hidden');
    }

    showError(message) {
        this.error.innerHTML = `<p>❌ 扫描失败: ${message}</p>`;
        this.error.classList.remove('hidden');
    }

    exportReport() {
        const resultsText = this.generateTextReport();
        const blob = new Blob([resultsText], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `系统环境扫描报告_${new Date().toISOString().split('T')[0]}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    generateTextReport() {
        let report = '系统环境扫描报告\n';
        report += '='.repeat(50) + '\n\n';
        
        const categories = document.querySelectorAll('.category');
        categories.forEach(category => {
            const title = category.querySelector('h3').textContent;
            report += `${title}\n`;
            report += '-'.repeat(30) + '\n';
            
            const items = category.querySelectorAll('.item');
            items.forEach(item => {
                const name = item.querySelector('.item-name').textContent;
                const details = item.querySelector('.item-details')?.textContent || '';
                report += `• ${name}`;
                if (details) report += ` - ${details}`;
                report += '\n';
            });
            report += '\n';
        });
        
        return report;
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    new ScannerUI();
});