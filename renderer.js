const { ipcRenderer } = require('electron');
const path = require('path');

let config = {};
let currentMode = 'video';
let idleMonitorInterval = null;
let lastUserActivityTime = Date.now();
let escPressCount = 0;
let webViewReady = false;
let savedVideoTime = 0;

const videoContainer = document.getElementById('video-container');
const webContainer = document.getElementById('web-container');
const videoPlayer = document.getElementById('video-player');
const webView = document.getElementById('web-view');
const visitButton = document.getElementById('visit-website-btn');
const videoError = document.getElementById('video-error');
const webError = document.getElementById('web-error');

const ACTIVITY_THROTTLE_MS = 1000;

async function init() {
  try {
    config = await ipcRenderer.invoke('get-config');
    console.log('✅ 配置加载成功:', config);
    
    initVideoPlayer();
    initWebView();
    initEventListeners();
    startIdleMonitoring();
    
  } catch (error) {
    console.error('❌ 初始化失败:', error);
    showError('初始化失败', error.message);
  }
}

function initVideoPlayer() {
  const videoPath = path.resolve(config.videoPath || './001.mp4.mp4');
  
  videoPlayer.src = videoPath;
  videoPlayer.style.display = 'block';
  
  videoPlayer.addEventListener('error', (e) => {
    console.error('❌ 视频加载失败:', e);
    showVideoError(videoPath);
  });
  
  videoPlayer.addEventListener('loadedmetadata', () => {
    console.log('✅ 视频加载成功，时长:', videoPlayer.duration, '秒');
    hideCursorAfterDelay();
  });

  videoPlayer.addEventListener('timeupdate', () => {
    if (currentMode === 'video') {
      savedVideoTime = videoPlayer.currentTime;
    }
  });

  let cursorTimeout;
  const videoContainerEl = document.getElementById('video-container');

  videoContainerEl.addEventListener('mousemove', () => {
    videoContainerEl.style.cursor = 'default';
    
    clearTimeout(cursorTimeout);
    cursorTimeout = setTimeout(() => {
      if (currentMode === 'video') {
        videoContainerEl.style.cursor = 'none';
      }
    }, 3000);
    
    recordUserActivity();
  });
}

function initWebView() {
  webView.src = config.url || 'http://criticism.test.xyinde.com/home';
  
  webView.addEventListener('did-fail-load', (event) => {
    console.error('❌ 网页加载失败:', event);
    if (event.errorCode !== -3) {
      showWebError();
    }
  });
  
  webView.addEventListener('did-start-loading', () => {
    console.log('🌐 网页开始加载...');
    webError.style.display = 'none';
  });
  
  webView.addEventListener('did-stop-loading', () => {
    console.log('✅ 网页加载完成');
  });

  webView.addEventListener('dom-ready', () => {
    console.log('📄 网页DOM准备就绪');
    webViewReady = true;
    injectActivityTrackerIntoWebView();
  });

  const webViewEvents = [
    'mousemove',
    'mousedown',
    'mouseup',
    'click',
    'wheel',
    'scroll',
    'touchstart',
    'touchmove',
    'touchend'
  ];

  webViewEvents.forEach(eventType => {
    webView.addEventListener(eventType, (e) => {
      recordUserActivity(`[webview元素] ${eventType}`);
    }, { passive: true });
  });
}

function injectActivityTrackerIntoWebView() {
  const scriptContent = `
    (function() {
      window.__lastActivityTime = Date.now();
      
      const significantEvents = [
        'mousedown',
        'mouseup',
        'click',
        'wheel',
        'keydown',
        'keyup',
        'touchstart',
        'touchend',
        'pointerdown',
        'pointerup'
      ];

      function reportActivity(eventType) {
        const now = Date.now();
        
        const timeSinceLastActivity = now - window.__lastActivityTime;
        if (timeSinceLastActivity < 100) {
          return;
        }
        
        window.__lastActivityTime = now;
        
        try {
          window.postMessage({ 
            type: 'user-activity-from-webview', 
            eventType: eventType,
            timestamp: now
          }, '*');
        } catch(e) {}
      }

      significantEvents.forEach(eventType => {
        document.addEventListener(eventType, (e) => {
          reportActivity(eventType);
        }, { capture: true, passive: true });
      });

      console.log('[✓] WebView活动追踪器已安装 (' + significantEvents.length + '种事件)');
    })();
  `;

  try {
    webView.executeJavaScript(scriptContent).then(() => {
      console.log('✅ WebView事件监听脚本注入成功');
      setupWebViewMessageListener();
    }).catch((err) => {
      console.error('❌ 脚本注入失败:', err);
    });
  } catch (error) {
    console.error('❌ 执行注入脚本出错:', error);
  }
}

function setupWebViewMessageListener() {
  window.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'user-activity-from-webview') {
      const data = event.data;
      console.log(`[📨] 收到webview活动: ${data.eventType} @ ${new Date(data.timestamp).toLocaleTimeString()}`);
      recordUserActivity(`[webview内部] ${data.eventType}`);
    }
  });

  let pollCount = 0;
  const maxPolls = 1200; 
  
  const pollInterval = setInterval(() => {
    if (!webViewReady || currentMode !== 'web') {
      return;
    }
    
    pollCount++;
    
    if (pollCount > maxPolls) {
      clearInterval(pollInterval);
      return;
    }
    
    webView.executeJavaScript(`
      (function() {
        if (typeof window.__lastActivityTime !== 'undefined') {
          return window.__lastActivityTime;
        }
        return 0;
      })()
    `).then((timestamp) => {
      if (timestamp > 0) {
        const timeDiff = Date.now() - timestamp;
        if (timeDiff < 2000 && timeDiff > 50) {
          recordUserActivity('[轮询检测]');
        }
      }
    }).catch(() => {});
  }, 1000);

  setTimeout(() => {
    clearInterval(pollInterval);
  }, 600000);
}

function initEventListeners() {
  visitButton.addEventListener('click', () => {
    switchToWebMode();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      handleEscKey();
    } else {
      recordUserActivity('[键盘输入]');
    }
  });

  const userInteractionEvents = [
    'mousemove',
    'mousedown',
    'mouseup',
    'click',
    'contextmenu',
    'wheel',
    'scroll',
    'touchstart',
    'touchend',
    'pointerdown',
    'pointerup'
  ];

  userInteractionEvents.forEach(eventType => {
    document.addEventListener(eventType, (e) => {
      recordUserActivity(`[document:${eventType}]`);
    }, { passive: true, capture: true });
  });

  window.addEventListener('resize', handleResize);

  let lastRecordedPosition = { x: 0, y: 0 };
  
  document.addEventListener('mousemove', (e) => {
    const movementThreshold = 10;
    const deltaX = Math.abs(e.clientX - lastRecordedPosition.x);
    const deltaY = Math.abs(e.clientY - lastRecordedPosition.y);
    
    if (deltaX > movementThreshold || deltaY > movementThreshold) {
      recordUserActivity('[鼠标移动>10px]');
      lastRecordedPosition = { x: e.clientX, y: e.clientY };
    }
  }, { passive: true });
}

let lastActivityLogTime = 0;

function recordUserActivity(source = '') {
  const now = Date.now();
  const timeSinceLastLog = now - lastActivityLogTime;
  
  lastUserActivityTime = now;
  
  if (timeSinceLastLog >= ACTIVITY_THROTTLE_MS || source.includes('切换')) {
    console.log(`[${now.toLocaleTimeString()}] 👤 用户活动: ${source || '(未知)'}`);
    lastActivityLogTime = now;
  }
}

function startIdleMonitoring() {
  console.log('🔍 启动空闲监控服务...');
  console.log(`⏱️  配置超时时间: ${(config.mouseIdleTimeout || 5000) / 1000}秒`);
  
  if (idleMonitorInterval) {
    clearInterval(idleMonitorInterval);
  }
  
  idleMonitorInterval = setInterval(() => {
    if (currentMode !== 'web') {
      return;
    }
    
    const currentTime = Date.now();
    const idleDuration = currentTime - lastUserActivityTime;
    const timeoutMs = config.mouseIdleTimeout || 5000;
    const remainingTime = timeoutMs - idleDuration;
    
    if (remainingTime <= 0) {
      console.log('');
      console.log('⏰  ====== 触发自动返回 ======');
      console.log(`⏰  空闲时长: ${Math.round(idleDuration / 1000)}秒`);
      console.log(`⏰  阈值设置: ${timeoutMs / 1000}秒`);
      console.log('⏰  =========================');
      console.log('');
      
      performAutoSwitchToVideo();
    } else if (remainingTime <= 2000 && remainingTime > 1900) {
      console.log(`⏳  剩余 ${Math.ceil(remainingTime / 1000)}秒将自动返回...`);
    }
  }, 500);

  console.log('✅ 空闲监控已启动 (检查间隔: 500ms)');
}

function stopIdleMonitoring() {
  if (idleMonitorInterval) {
    clearInterval(idleMonitorInterval);
    idleMonitorInterval = null;
    console.log('⏹️  空闲监控已停止');
  }
}

function performAutoSwitchToVideo() {
  if (currentMode !== 'web') {
    console.log('⚠️  当前不在网页模式，取消自动切换');
    return;
  }
  
  const actualIdleTime = Date.now() - lastUserActivityTime;
  const configuredTimeout = config.mouseIdleTimeout || 5000;
  
  if (actualIdleTime < configuredTimeout - 500) {
    console.log(`⚠️  检测到最近有活动 (${actualIdleTime}ms < ${configuredTimeout}ms)，取消切换`);
    return;
  }
  
  console.log('🎬 执行自动切换到视频模式...');
  switchToVideoMode(true);
}

function saveVideoProgress() {
  if (videoPlayer && videoPlayer.readyState >= 2) {
    savedVideoTime = videoPlayer.currentTime;
    console.log(`💾 已保存视频进度: ${savedVideoTime.toFixed(2)}秒 / 总时长${videoPlayer.duration.toFixed(2)}秒`);
  } else {
    console.log('💾 使用上次保存的进度:', savedVideoTime.toFixed(2), '秒');
  }
}

function restoreVideoProgress() {
  if (savedVideoTime > 0 && videoPlayer) {
    console.log(`🔄 恢复视频进度到: ${savedVideoTime.toFixed(2)}秒`);
    
    const restoreVideo = () => {
      if (videoPlayer.readyState >= 2) {
        videoPlayer.currentTime = savedVideoTime;
        console.log('✅ 视频进度恢复成功');
      } else {
        videoPlayer.addEventListener('loadedmetadata', () => {
          setTimeout(() => {
            videoPlayer.currentTime = savedVideoTime;
            console.log('✅ 视频进度恢复成功 (延迟)');
          }, 100);
        }, { once: true });
      }
    };
    
    setTimeout(restoreVideo, 100);
  }
}

function switchToWebMode() {
  if (currentMode === 'web') {
    console.log('⚠️  已经在网页模式');
    return;
  }
  
  console.log('');
  console.log('🌐 ====== 切换到网页模式 ======');
  saveVideoProgress();
  console.log('🌐 ===========================');
  console.log('');
  
  currentMode = 'web';
  
  videoContainer.classList.remove('active');
  
  const transitionDuration = config.transitionDuration || 1000;
  
  setTimeout(() => {
    webContainer.classList.add('active');
    
    lastUserActivityTime = Date.now();
    lastActivityLogTime = 0;
    
    console.log('🔄 重置空闲计时器');
    
    if (webViewReady) {
      setTimeout(() => {
        injectActivityTrackerIntoWebView();
      }, 800);
    }
  }, transitionDuration);
}

function switchToVideoMode(isAutoReturn = false) {
  if (currentMode === 'video') {
    console.log('⚠️  已经在视频模式');
    return;
  }
  
  const prefix = isAutoReturn ? '🔙 [自动]' : '🎬 [手动]';
  console.log('');
  console.log(`${prefix} ====== 切换到视频模式 ======`);
  console.log(`${prefix} 原因: ${isAutoReturn ? '用户空闲超时' : '用户操作'}`);
  console.log(`${prefix} =============================`);
  console.log('');
  
  currentMode = 'video';
  
  stopIdleMonitoring();
  
  webContainer.classList.remove('active');
  
  const transitionDuration = config.transitionDuration || 1000;
  
  setTimeout(() => {
    videoContainer.classList.add('active');
    
    restoreVideoProgress();
    
    if (videoPlayer.paused) {
      videoPlayer.play().then(() => {
        console.log('▶️  视频播放已恢复');
      }).catch(e => console.error('❌ 视频播放失败:', e));
    }
    
    hideCursorAfterDelay();
    
    setTimeout(() => {
      startIdleMonitoring();
    }, 1500);
    
  }, transitionDuration);
}

function hideCursorAfterDelay() {
  setTimeout(() => {
    if (currentMode === 'video') {
      videoContainer.style.cursor = 'none';
      console.log('🖱️  鼠标指针已隐藏');
    }
  }, 3000);
}

function handleEscKey() {
  escPressCount++;
  
  if (escPressCount === 1) {
    console.log('⌨️  第一次按ESC - 退出全屏');
    ipcRenderer.send('toggle-fullscreen');
    
    setTimeout(() => {
      escPressCount = 0;
    }, 3000);
  } else if (escPressCount >= 2) {
    console.log('⌨️  第二次按ESC - 关闭程序');
    ipcRenderer.send('exit-app');
  }
}

function handleResize() {
  if (currentMode === 'video' && videoPlayer) {
    adjustVideoSize();
  }
}

function adjustVideoSize() {
  const container = videoContainer;
  const video = videoPlayer;
  
  if (!container || !video) return;
  
  const containerWidth = container.offsetWidth;
  const containerHeight = container.offsetHeight;
  const videoAspect = video.videoWidth / video.videoHeight;
  const containerAspect = containerWidth / containerHeight;
  
  if (containerAspect > videoAspect) {
    video.style.width = '100%';
    video.style.height = 'auto';
  } else {
    video.style.width = 'auto';
    video.style.height = '100%';
  }
}

function showVideoError(videoPath) {
  videoPlayer.style.display = 'none';
  videoError.style.display = 'flex';
  document.getElementById('missing-video-path').textContent = videoPath;
  visitButton.style.display = 'none';
}

function showWebError() {
  webError.style.display = 'flex';
}

function showError(title, message) {
  alert(`${title}: ${message}`);
}

window.addEventListener('DOMContentLoaded', () => {
  console.log('');
  console.log('╔══════════════════════════════════════╗');
  console.log('║   全屏信息展示程序 v1.0              ║');
  console.log('║   渲染进程初始化中...                 ║');
  console.log('╚══════════════════════════════════════╝');
  console.log('');
  
  init();
});

window.addEventListener('beforeunload', () => {
  console.log('👋 窗口即将关闭，清理资源...');
  stopIdleMonitoring();
  
  if (window.cursorHideTimeout) {
    clearTimeout(window.cursorHideTimeout);
  }
});
