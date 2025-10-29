const si = require('systeminformation');

class SystemScanner {
  constructor() {
    this.scanResults = {};
  }

  async scanAll() {
    console.log('开始系统环境扫描...');
    
    // 并行执行所有扫描任务
    const [
      hardware,
      osInfo,
      development,
      aiTools,
      network,
      creative,
      otherSoftware,
      services
    ] = await Promise.all([
      this.scanHardware(),
      this.scanOS(),
      this.scanDevelopmentTools(),
      this.scanAITools(),
      this.scanNetworkTools(),
      this.scanCreativeTools(),
      this.scanOtherSoftware(),
      this.scanServices()
    ]);

    this.scanResults = {
      硬件配置: hardware,
      操作系统: osInfo,
      开发工具: development,
      AI与数据科学: aiTools,
      网络与数据库: network,
      创意工具: creative,
      其他软件: otherSoftware,
      系统服务状态: services,
      扫描信息: {
        扫描时间: new Date().toLocaleString('zh-CN'),
        扫描耗时: `${Date.now() - this.startTime}ms`
      }
    };

    return this.scanResults;
  }

  async scanHardware() {
    const [cpu, mem, graphics, diskLayout] = await Promise.all([
      si.cpu(),
      si.mem(),
      si.graphics(),
      si.diskLayout()
    ]);

    const result = [];

    // 处理器信息
    result.push({
      类别: '处理器',
      项目: cpu.manufacturer + ' ' + cpu.brand,
      详情: `${cpu.cores}核${cpu.physicalCores}线程, ${cpu.speed} GHz`
    });

    // 内存信息
    result.push({
      类别: '内存',
      项目: '系统内存',
      详情: `${Math.round(mem.total / 1024 / 1024 / 1024)} GB`
    });

    // 显卡信息
    graphics.controllers.forEach((gpu, index) => {
      result.push({
        类别: index === 0 ? '显卡' : '副显卡',
        项目: gpu.model,
        详情: gpu.vram ? `${Math.round(gpu.vram)} MB 显存` : '集成显卡'
      });
    });

    // 存储设备
    diskLayout.forEach((disk, index) => {
      result.push({
        类别: index === 0 ? '主硬盘' : '副硬盘',
        项目: `${disk.vendor || ''} ${disk.name || ''}`.trim(),
        详情: `${Math.round(disk.size / 1024 / 1024 / 1024)} GB ${disk.type || ''}`
      });
    });

    return result;
  }

  async scanOS() {
    const osInfo = await si.osInfo();
    
    return [{
      类别: '系统信息',
      项目: `${osInfo.distro} ${osInfo.release}`,
      详情: `版本: ${osInfo.build || '未知'}, 架构: ${osInfo.arch}`
    }];
  }

  async scanDevelopmentTools() {
    const tools = [];
    
    // 检查开发工具
    const devTools = [
      { name: 'Node.js', command: 'node --version' },
      { name: 'Python', command: 'python --version' },
      { name: 'Java', command: 'java -version' },
      { name: 'Git', command: 'git --version' },
      { name: 'Docker', command: 'docker --version' },
      { name: 'npm', command: 'npm --version' },
      { name: 'pip', command: 'pip --version' }
    ];

    for (const tool of devTools) {
      try {
        const version = await this.executeCommand(tool.command);
        if (version) {
          tools.push({
            类别: '开发工具',
            项目: tool.name,
            详情: version.trim()
          });
        }
      } catch (error) {
        // 工具未安装，跳过
      }
    }

    // 检查IDE
    const ides = await this.checkIDEs();
    tools.push(...ides);

    return tools;
  }

  async checkIDEs() {
    const ides = [];
    const commonIDEs = [
      { name: 'VS Code', windowsPath: 'C:\\Users\\*\\AppData\\Local\\Programs\\Microsoft VS Code\\Code.exe' },
      { name: 'IntelliJ IDEA', windowsPath: 'C:\\Program Files\\JetBrains\\IntelliJ IDEA *' },
      { name: 'PyCharm', windowsPath: 'C:\\Program Files\\JetBrains\\PyCharm *' },
      { name: 'WebStorm', windowsPath: 'C:\\Program Files\\JetBrains\\WebStorm *' }
    ];

    // 简化的IDE检测 - 实际项目中需要更完善的检测逻辑
    for (const ide of commonIDEs) {
      // 这里应该实现具体的文件检测逻辑
      // 暂时返回空数组，实际开发时需要完善
    }

    return ides;
  }

  async scanAITools() {
    const aiTools = [];
    
    // 检查Python AI包
    const pythonAIPackages = [
      { name: 'PyTorch', command: 'python -c "import torch; print(torch.__version__)"' },
      { name: 'TensorFlow', command: 'python -c "import tensorflow; print(tensorflow.__version__)"' },
      { name: 'scikit-learn', command: 'python -c "import sklearn; print(sklearn.__version__)"' },
      { name: 'pandas', command: 'python -c "import pandas; print(pandas.__version__)"' },
      { name: 'NumPy', command: 'python -c "import numpy; print(numpy.__version__)"' },
      { name: 'OpenCV', command: 'python -c "import cv2; print(cv2.__version__)"' }
    ];

    for (const pkg of pythonAIPackages) {
      try {
        const version = await this.executeCommand(pkg.command);
        if (version && !version.includes('ModuleNotFoundError')) {
          aiTools.push({
            类别: 'AI框架',
            项目: pkg.name,
            详情: version.trim()
          });
        }
      } catch (error) {
        // 包未安装，跳过
      }
    }

    // 检查本地AI工具
    try {
      const ollama = await this.executeCommand('ollama --version');
      if (ollama) {
        aiTools.push({
          类别: '本地AI',
          项目: 'Ollama',
          详情: ollama.trim()
        });
      }
    } catch (error) {
      // Ollama未安装
    }

    return aiTools;
  }

  async scanNetworkTools() {
    const networkTools = [];
    
    const tools = [
      { name: 'MySQL', command: 'mysql --version' },
      { name: 'PostgreSQL', command: 'psql --version' },
      { name: 'Redis', command: 'redis-cli --version' },
      { name: 'curl', command: 'curl --version' },
      { name: 'Wget', command: 'wget --version' },
      { name: 'OpenSSL', command: 'openssl version' }
    ];

    for (const tool of tools) {
      try {
        const version = await this.executeCommand(tool.command);
        if (version) {
          networkTools.push({
            类别: '网络工具',
            项目: tool.name,
            详情: version.split('\n')[0].trim()
          });
        }
      } catch (error) {
        // 工具未安装，跳过
      }
    }

    return networkTools;
  }

  async scanCreativeTools() {
    const creativeTools = [];
    
    const tools = [
      { name: 'FFmpeg', command: 'ffmpeg -version' },
      { name: 'GIMP', command: 'gimp --version' },
      { name: 'Blender', command: 'blender --version' },
      { name: 'OBS Studio', command: 'obs --version' }
    ];

    for (const tool of tools) {
      try {
        const version = await this.executeCommand(tool.command);
        if (version) {
          creativeTools.push({
            类别: '创意工具',
            项目: tool.name,
            详情: version.split('\n')[0].trim()
          });
        }
      } catch (error) {
        // 工具未安装，跳过
      }
    }

    return creativeTools;
  }

  async scanOtherSoftware() {
    // 简化的其他软件检测
    // 实际项目中需要更完善的检测逻辑
    return [];
  }

  async scanServices() {
    const services = [];
    
    // 检查端口占用情况
    try {
      const ports = await this.checkCommonPorts();
      services.push(...ports);
    } catch (error) {
      console.log('端口检查失败:', error);
    }

    return services;
  }

  async checkCommonPorts() {
    const ports = [];
    const commonPorts = [
      { port: 3000, service: 'React开发服务器' },
      { port: 3306, service: 'MySQL数据库' },
      { port: 5432, service: 'PostgreSQL数据库' },
      { port: 8000, service: 'Python开发服务器' }
    ];

    const net = require('net');
    
    for (const { port, service } of commonPorts) {
      const isOccupied = await this.checkPort(port);
      if (isOccupied) {
        ports.push({
          类别: '端口占用',
          项目: `端口 ${port}`,
          详情: service
        });
      }
    }

    return ports;
  }

  checkPort(port) {
    return new Promise((resolve) => {
      const socket = new require('net').Socket();
      socket.setTimeout(1000);
      
      socket.on('connect', () => {
        socket.destroy();
        resolve(true);
      });
      
      socket.on('timeout', () => {
        socket.destroy();
        resolve(false);
      });
      
      socket.on('error', () => {
        resolve(false);
      });
      
      socket.connect(port, '127.0.0.1');
    });
  }

  executeCommand(command) {
    return new Promise((resolve, reject) => {
      const { exec } = require('child_process');
      exec(command, { timeout: 5000 }, (error, stdout, stderr) => {
        if (error) {
          reject(error);
        } else {
          resolve(stdout || stderr);
        }
      });
    });
  }
}

module.exports = new SystemScanner();