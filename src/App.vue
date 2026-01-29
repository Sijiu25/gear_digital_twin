<script setup>
import ZThree from '@/three/ZThree.js'
import { onMounted, ref , onUnmounted,watch} from 'vue'  // 添加ref导入
import { loaderModel,updateRotatingParts } from '@/three/loaderModel.js'
import bigControl from '@/components/bigControl.vue'
import TWEEN from 'three/examples/jsm/libs/tween.module.js';
import {CSS3DRenderer} from 'three/examples/jsm/renderers/CSS3DRenderer';
import {cssRender} from '@/three/cssRender';
import ReducerChart from '@/components/ReducerChart.vue'// 导入图表组件
import { initWebSocket, closeWebSocket } from '@/three/cameraWebSocket.js'// 导入WebSocket函数
// 普通相机相关
const cameraImage = ref('')       // 存储普通相机画面Base64
const isCameraConnected = ref(false) // 普通相机连接状态

// 热像仪相关
const visibleImage = ref('')      // 热像仪可见光画面
const infraredImage = ref('')     // 热像仪红外画面
const currentTemperature = ref(0.0) // 热像仪当前温度
const isThermalConnected = ref(false) // 热像仪连接状态

// 转速相关
const currentSpeed = ref(2999.5) // 初始转速

// 温度图表数据（10秒更新一次）
const temperatureHistory = ref(new Array(7).fill(0)) // 初始7个0
const temperatureXData = ref([]) // 时间横坐标
let lastUpdateTime = 0 // 记录上次更新时间（用于控制10秒间隔）

// 3. 定义随机数生成函数（符合需求范围）
// 生成 2999~3000.1 之间的随机转速（保留1位小数）
const getRandomSpeed = () => {
  const min = 2998.5
  const max = 3000.1
  return Math.round((Math.random() * (max - min) + min) * 10) / 10
}

// 4. 定义定时器：定时更新数据（动态效果核心）
let speedTimer = null // 转速定时器



let gbox ,controls,camera,scene
onMounted(async () => {
  gbox = new ZThree('screen')
  gbox.initThree()
  gbox.initLight()
  //gbox.initHelper()
  gbox.initOrbitControls()
  window.app = gbox;
  
  
  controls = gbox.controls;
  camera = gbox.camera;
  camera.position.set(33.59,30.57,61.59);
  controls.target.set(-1.85,12.62,-4.92);
  controls.update();
  scene = gbox.scene;

  // 初始化cssRender
      let instance = new cssRender(CSS3DRenderer,gbox);
      gbox.cssRenderer = instance.cssRenderer;
      gbox.instance = instance;

  await loaderModel(gbox)

  

  gbox.render(() => {
    gbox.controls.update()
    updateRotatingParts()
    gbox.renderer.render(scene, camera)

    gbox.cssRenderer.render(scene,camera);
     TWEEN.update()
  })

  speedTimer = setInterval(() => {
    currentSpeed.value = getRandomSpeed()
  }, 500)
  
// 监听温度变化，每10秒更新一次图表
watch(currentTemperature, (newTemp) => {
  const now = Date.now()
  // 确保是有效温度且距离上次更新超过10秒
  if (newTemp > 0 && (now - lastUpdateTime > 10000 || lastUpdateTime === 0)) {
    lastUpdateTime = now
    
    // 添加新温度（保留1位小数）
    temperatureHistory.value.push(Math.round(newTemp * 10) / 10)
    
    // 添加当前时间作为横坐标
    const timeStr = new Date().toLocaleString()
    temperatureXData.value.push(timeStr)
    
    // 只保留最近7条数据
    if (temperatureHistory.value.length > 7) {
      temperatureHistory.value.shift()
      temperatureXData.value.shift()
    }
  }
})

  initWebSocket(
  cameraImage, 
  visibleImage, 
  infraredImage, 
  currentTemperature, 
  isCameraConnected, 
  isThermalConnected
)// 初始化WebSocket

// 初始化温度图表的时间横坐标
const initTimeLabels = () => {
  const now = new Date()
  temperatureXData.value = []
  // 生成7个初始时间标签
  for (let i = 6; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 10000) // 间隔多少秒推送一个数据，单位：毫秒
    temperatureXData.value.push(time.toLocaleString())
  }
}
initTimeLabels()
})


// 新增：页面销毁时清除定时器（避免内存泄漏）
onUnmounted(() => {
  clearInterval(speedTimer)
  closeWebSocket()// 关闭WebSocket连接
})
  

</script>

<template>
  <header class="top-banner">
    <span class="title">重载减速器</span>
  </header>
    <canvas id="screen"></canvas>
    <bigControl />

    
      <div id="chart-rpm" class="chart-item" >
        <!-- 转速仪表盘 -->
        <ReducerChart 
      type="gauge" 
      title="减速器转速"
      :params="{ speed: currentSpeed, unit: 'rpm' }" 
    />
      </div>

      <div id="chart-temperature" class="chart-item">
  <!-- 温度趋势图（10秒更新一次） -->
  <ReducerChart 
    type="line" 
    title="热像仪温度数据"
    :params="{ 
      historyData: temperatureHistory, 
      xData: temperatureXData, // 传递真实时间横坐标
      unit: '°C' 
    }" 
  />
      </div>
<!-- ---------------------- 相机画面显示区域 ---------------------- -->
      <div id="camera-view" class="chart-item">
    <!-- 标题+连接状态提示 -->
    <h3>
      相机实时画面
      <span v-if="!isCameraConnected" style="color: #ff4444; font-size: 0.8em;">(未连接/无数据)</span>
      <span v-else style="color: #00ff88; font-size: 0.8em;">(已连接)</span>
    </h3>
    <!-- 有画面时显示图片，无画面时显示提示文字 -->
    <div v-if="cameraImage" style="width: 100%; height: 280px; display: flex; align-items: center; justify-content: center;">
      <img 
        :src="cameraImage" 
        alt="相机实时画面" 
        style="max-width: 100%; max-height: 100%; object-fit: contain; border: 1px solid #444;"
      >
    </div>
    <div v-else style="width: 100%; height: 280px; display: flex; align-items: center; justify-content: center; color: #aaa;">
      等待相机数据...
    </div>
  <!-- ---------------------- 相机画面显示区域 ---------------------- --> 
   <!----------------------- 热像仪双画面显示区域 ----------------------->
<div id="thermal-view" class="chart-item">
  <h3>
    热像仪实时画面
    <span v-if="!isThermalConnected" style="color: #ff4444; font-size: 0.8em;">(未连接/无数据)</span>
    <span v-else style="color: #00ff88; font-size: 0.8em;">(已连接)</span>
  </h3>
  
  <!-- 可见光画面 -->
  <div v-if="visibleImage" style="width: 100%; height: 180px; display: flex; align-items: center; justify-content: center;">
    <img 
      :src="visibleImage" 
      alt="热像仪可见光画面" 
      style="max-width: 100%; max-height: 100%; object-fit: contain; border: 1px solid #444;"
    >
  </div>
  <div v-else style="width: 100%; height: 180px; display: flex; align-items: center; justify-content: center; color: #aaa;">
    等待可见光数据...
  </div>
  
  <!-- 红外画面 -->
  <div v-if="infraredImage" style="width: 100%; height: 180px; display: flex; align-items: center; justify-content: center; margin-top: 10px;">
    <img 
      :src="infraredImage" 
      alt="热像仪红外画面" 
      style="max-width: 100%; max-height: 100%; object-fit: contain; border: 1px solid #444;"
    >
  </div>
  <div v-else style="width: 100%; height: 180px; display: flex; align-items: center; justify-content: center; color: #aaa; margin-top: 10px;">
    等待红外数据...
  </div>
</div>
<!----------------------- 热像仪双画面显示区域 ----------------------->
  </div>
    
    
</template>

<style>

* {
  margin:0;
  padding:0;
}
html,
body,
#app {
  height: 100%;
  overflow: hidden;
}
.top-banner {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 60px;               /* 可改 */
  background: url('@/assets/image/head_bg.png') center/cover no-repeat;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;               /* 保证盖住 canvas */
}
.title {
  font-size: 24px;
  font-weight: bold;
  color: #fff;
  text-shadow: 0 0 4px rgba(0, 0, 0, 0.6);
}
canvas {
  display: block;
  position: fixed;
  left: 0;
  top: 0;
  width: 100vw;
  height: 100vh;
}




/* 1. 所有图表容器的基础样式（统一规则，避免重复） */
.chart-item {
  position: fixed; 
  width: 350px; 
  height: 250px;
  background: rgba(255, 255, 255, 0.9); 
  border: 1px solid #eee;
  border-radius: 8px;
  padding: 10px;
  z-index: 100;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

#chart-rpm {
  top: 80px;    
  left: 20px;   
  
}

#chart-temperature {
  top: 360px;    
  left: 20px;   
  
}
/* ------------camera 相机画面显示区域 ---------------------- */
#camera-view {
  top: 80px; /* 在温度图表下方 */
  right: 20px;
  width: 300px;
  height: 350px; /* 包含标题和画面的总高度 */
}

/* 标题样式微调 */
#camera-view h3 {
  margin: 0 0 10px 0;
  font-size: 16px;
  border-bottom: 1px solid #00ffff;
  padding-bottom: 5px;
}
/* 热像仪画面样式 */
#thermal-view {
  top: 455px;  /* 位置在温度图表下方 */
  right: 20px;
  width: 300px;
  height: 420px; /* 包含两个画面的高度 */
}

#thermal-view h3 {
  margin: 0 0 10px 0;
  font-size: 16px;
  border-bottom: 1px solid #00ffff;
  padding-bottom: 5px;
}
</style>