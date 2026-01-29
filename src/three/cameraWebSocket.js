let ws = null;
let checkDeviceAliveTimer = null;

/**
 * 初始化WebSocket连接（兼容两种类型设备）
 * @param {Ref} cameraImage - 普通相机画面
 * @param {Ref} visibleImage - 热像仪可见光画面
 * @param {Ref} infraredImage - 热像仪红外画面
 * @param {Ref} currentTemperature - 热像仪温度
 * @param {Ref} isCameraConnected - 普通相机连接状态
 * @param {Ref} isThermalConnected - 热像仪连接状态
 */
export const initWebSocket = (cameraImage, visibleImage, infraredImage, currentTemperature, isCameraConnected, isThermalConnected) => {
  // 先关闭已有连接（避免重复连接）
  if (ws) {
    ws.close();
  }
  
  // 清理之前的定时器
  if (checkDeviceAliveTimer) {
    clearInterval(checkDeviceAliveTimer);
  }

  // 1. 连接本地服务器的前端WebSocket端点
  ws = new WebSocket('ws://localhost:3000/frontend');

  // 设备超时离线检测：5秒没收到数据则标记为离线
  let cameraLastActiveTime = Date.now(); // 普通相机最后活跃时间
  let thermalLastActiveTime = Date.now(); // 热像仪最后活跃时间

  // 2. 连接成功：更新连接状态
  ws.onopen = () => {
    console.log('WebSocket连接成功（前端端点）');
    // 初始都标记为未连接
    isCameraConnected.value = false;
    isThermalConnected.value = false;
  };

  // 3. 接收服务器推送的所有数据
  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      
      // 处理普通相机数据
      if (data.type === 'camera' && data.frame) {
        cameraImage.value = `data:image/jpeg;base64,${data.frame}`;
        isCameraConnected.value = true; // 收到数据标记为在线
        cameraLastActiveTime = Date.now(); // 更新最后活跃时间
        console.log('收到相机数据');
      }
      
      // 处理热像仪数据
      if (data.type === 'thermal_camera') {
        if (data.visible_frame) {
          visibleImage.value = `data:image/jpeg;base64,${data.visible_frame}`;
        }
        if (data.infrared_frame) {
          infraredImage.value = `data:image/jpeg;base64,${data.infrared_frame}`;
        }
        if (typeof data.temperature === 'number') {
          currentTemperature.value = data.temperature;
        }
        isThermalConnected.value = true; // 收到数据标记为在线
        thermalLastActiveTime = Date.now(); // 更新最后活跃时间
        console.log('收到热像仪数据');
      }
    } catch (error) {
      console.error('解析数据失败：', error);
    }
  };

  // 4. 连接错误：更新状态
  ws.onerror = (error) => {
    console.error('WebSocket错误：', error);
    isCameraConnected.value = false;
    isThermalConnected.value = false;
  };

  // 5. 连接断开：自动重连
  ws.onclose = (code, reason) => {
    console.log(`WebSocket断开（代码：${code}），5秒后重连...`, reason);
    isCameraConnected.value = false;
    isThermalConnected.value = false;
    
    // 清理定时器
    if (checkDeviceAliveTimer) {
      clearInterval(checkDeviceAliveTimer);
      checkDeviceAliveTimer = null;
    }
    
    setTimeout(() => initWebSocket(cameraImage, visibleImage, infraredImage, currentTemperature, isCameraConnected, isThermalConnected), 5000);
  };

  // 定时检查设备活跃状态
checkDeviceAliveTimer = setInterval(() => {
  const now = Date.now();
  const timeout = 5000; // 超时时间：5秒,单位：毫秒

  // 普通相机：超时未活跃 → 标记离线并清理画面
  if (isCameraConnected.value && now - cameraLastActiveTime > timeout) {
    isCameraConnected.value = false;
    cameraImage.value = ''; // 清理相机画面
    console.log('相机连接超时，标记为离线并清理画面');
  }

  // 热像仪：超时未活跃 → 标记离线并清理画面
  if (isThermalConnected.value && now - thermalLastActiveTime > timeout) {
    isThermalConnected.value = false;
    visibleImage.value = ''; // 清理可见光画面
    infraredImage.value = ''; // 清理红外画面
    currentTemperature.value = 0; // 重置温度显示
    console.log('热像仪连接超时，标记为离线并清理画面');
  }

  // 双重保障：持续检查已离线设备的画面清理
  if (!isCameraConnected.value && cameraImage.value) {
    cameraImage.value = '';
    console.log('清理离线相机的残留画面');
  }
  
  if (!isThermalConnected.value && (visibleImage.value || infraredImage.value)) {
    visibleImage.value = '';
    infraredImage.value = '';
    currentTemperature.value = 0;
    console.log('清理离线热像仪的残留画面');
  }
}, 1000);
};

/**
 * 关闭WebSocket连接（用于页面销毁时清理，避免内存泄漏）
 */
export const closeWebSocket = () => {
  if (ws) {
    ws.close(1000, '页面销毁，主动关闭连接');
    ws = null;
  }
  
  if (checkDeviceAliveTimer) {
    clearInterval(checkDeviceAliveTimer);
    checkDeviceAliveTimer = null;
  }
};