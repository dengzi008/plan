// 粒子背景效果
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// 粒子系统
class Particle {
    constructor() {
        this.reset();
    }
    
    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = (Math.random() - 0.5) * 0.5;
        this.speedY = (Math.random() - 0.5) * 0.5;
        this.opacity = Math.random() * 0.5 + 0.2;
    }
    
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        
        if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
        if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
    }
    
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
        ctx.fill();
    }
}

const particles = [];
for (let i = 0; i < 50; i++) {
    particles.push(new Particle());
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    particles.forEach(particle => {
        particle.update();
        particle.draw();
    });
    
    // 连接附近的粒子
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 100) {
                ctx.beginPath();
                ctx.strokeStyle = `rgba(255, 255, 255, ${0.2 * (1 - distance / 100)})`;
                ctx.lineWidth = 0.5;
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.stroke();
            }
        }
    }
    
    requestAnimationFrame(animateParticles);
}

animateParticles();

// 资金分配逻辑
const totalCapitalInput = document.getElementById('totalCapital');
const poolAmount = document.getElementById('poolAmount');
const bucketsGrid = document.getElementById('bucketsGrid');
const textareasGrid = document.getElementById('textareasGrid');

// 初始化5个水桶
const buckets = [];
const BUCKET_COUNT = 5;
const bucketColors = [
    { name: '1', color: '#00BFFF' },
    { name: '2', color: '#00FF88' },
    { name: '3', color: '#FF8C00' },
    { name: '4', color: '#FFD700' },
    { name: '5', color: '#9D4EDD' }
];

// 创建水桶
function createBuckets() {
    bucketsGrid.innerHTML = '';
    textareasGrid.innerHTML = '';
    buckets.length = 0;
    
    for (let i = 0; i < BUCKET_COUNT; i++) {
        const bucket = {
            id: i + 1,
            name: `项目 ${i + 1}`,
            amount: 0,
            notes: ''
        };
        buckets.push(bucket);
        
        // 创建水桶卡片
        const bucketCard = document.createElement('div');
        bucketCard.className = 'bucket-card';
        bucketCard.setAttribute('data-bucket', bucketColors[i].name);
        
        bucketCard.innerHTML = `
            <div class="bucket-header">
                <span class="bucket-icon">🪣</span>
                <input 
                    type="text" 
                    class="bucket-name-input" 
                    placeholder="项目名称"
                    value="${bucket.name}"
                    data-bucket-id="${bucket.id}"
                >
            </div>
            <div class="bucket-amount" data-bucket-amount="${bucket.id}">$0.00</div>
            <div class="bucket-percentage" data-bucket-percentage="${bucket.id}">0%</div>
        `;
        
        bucketsGrid.appendChild(bucketCard);
        
        // 创建对应的文本区域卡片
        const textareaCard = document.createElement('div');
        textareaCard.className = 'textarea-card';
        textareaCard.setAttribute('data-textarea', bucketColors[i].name);
        
        textareaCard.innerHTML = `
            <textarea 
                class="bucket-textarea" 
                placeholder="记录预期回报、上市日期等信息..."
                data-textarea-id="${bucket.id}"
            ></textarea>
        `;
        
        textareasGrid.appendChild(textareaCard);
    }
    
    // 绑定名称输入事件
    document.querySelectorAll('.bucket-name-input').forEach(input => {
        input.addEventListener('input', function() {
            const bucketId = parseInt(this.getAttribute('data-bucket-id'));
            const bucket = buckets.find(b => b.id === bucketId);
            if (bucket) {
                bucket.name = this.value || `项目 ${bucketId}`;
                saveToLocalStorage();
            }
        });
    });
    
    // 绑定文本区域输入事件
    document.querySelectorAll('.bucket-textarea').forEach(textarea => {
        textarea.addEventListener('input', function() {
            const bucketId = parseInt(this.getAttribute('data-textarea-id'));
            const bucket = buckets.find(b => b.id === bucketId);
            if (bucket) {
                bucket.notes = this.value;
                saveToLocalStorage();
            }
        });
    });
}

// 格式化金额
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}

// 计算并更新分配
function calculateAllocation() {
    const totalCapital = parseFloat(totalCapitalInput.value) || 0;
    const perBucket = totalCapital / BUCKET_COUNT;
    
    // 更新水池显示
    poolAmount.textContent = formatCurrency(totalCapital);
    
    // 更新每个水桶
    buckets.forEach(bucket => {
        bucket.amount = perBucket;
        
        const amountElement = document.querySelector(`[data-bucket-amount="${bucket.id}"]`);
        const percentageElement = document.querySelector(`[data-bucket-percentage="${bucket.id}"]`);
        
        if (amountElement) {
            amountElement.textContent = formatCurrency(perBucket);
        }
        
        if (percentageElement && totalCapital > 0) {
            const percentage = (perBucket / totalCapital * 100).toFixed(1);
            percentageElement.textContent = `${percentage}%`;
        } else if (percentageElement) {
            percentageElement.textContent = '0%';
        }
    });
    
    // 保存到本地存储
    saveToLocalStorage();
}

// 保存到本地存储
function saveToLocalStorage() {
    const data = {
        totalCapital: totalCapitalInput.value || '',
        buckets: buckets.map(b => ({
            id: b.id,
            name: b.name,
            notes: b.notes || ''
        }))
    };
    localStorage.setItem('capitalAllocationData', JSON.stringify(data));
}

// 从本地存储加载
function loadFromLocalStorage() {
    const savedData = localStorage.getItem('capitalAllocationData');
    if (savedData) {
        try {
            const data = JSON.parse(savedData);
            
            // 恢复总本金
            if (data.totalCapital) {
                totalCapitalInput.value = data.totalCapital;
            }
            
            // 恢复水桶名称和文本区域内容
            if (data.buckets && Array.isArray(data.buckets)) {
                data.buckets.forEach(savedBucket => {
                    const bucket = buckets.find(b => b.id === savedBucket.id);
                    if (bucket) {
                        // 恢复名称
                        if (savedBucket.name) {
                            bucket.name = savedBucket.name;
                            const nameInput = document.querySelector(`[data-bucket-id="${bucket.id}"]`);
                            if (nameInput) {
                                nameInput.value = savedBucket.name;
                            }
                        }
                        // 恢复文本区域内容
                        if (savedBucket.notes !== undefined) {
                            bucket.notes = savedBucket.notes;
                            const textarea = document.querySelector(`[data-textarea-id="${bucket.id}"]`);
                            if (textarea) {
                                textarea.value = savedBucket.notes;
                            }
                        }
                    }
                });
            }
            
            // 重新计算
            calculateAllocation();
        } catch (error) {
            console.error('加载数据失败:', error);
        }
    }
}

// 绑定总本金输入事件
totalCapitalInput.addEventListener('input', function() {
    calculateAllocation();
});

// 初始化
createBuckets();
loadFromLocalStorage();

// 如果本地存储有数据但没有触发计算，手动触发一次
if (totalCapitalInput.value) {
    calculateAllocation();
}

// 自动保存（每30秒）
setInterval(function() {
    saveToLocalStorage();
}, 30000);

