<!-- components/ReducerChart.vue -->
<template>
  <div class="chart-container">
    <v-chart 
      :option="chartOption" 
      :auto-resize="true"
      class="chart"
    />
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { LineChart, GaugeChart } from 'echarts/charts'
import { 
  GridComponent, 
  TooltipComponent,
  LegendComponent,
  TitleComponent
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

// 注册所需的图表、组件和渲染器
use([
  LineChart, GaugeChart, 
  GridComponent, TooltipComponent, 
  LegendComponent, TitleComponent,
  CanvasRenderer
])

const props = defineProps({
  // 接收减速器参数
  params: {
    type: Object,
    default: () => ({})
  },
  // 图表类型：line/gauge等
  type: {
    type: String,
    default: 'line'
  },
  // 图表标题
  title: {
    type: String,
    default: ''
  }
})

const chartOption = ref({})

// 先定义updateChart函数
const updateChart = (params) => {
  if (props.type === 'gauge') {
    // 仪表盘配置（转速表：上半圆环 + 0~6000rpm映射）
    chartOption.value = {
      title: props.title ? {
        text: props.title,
        left: 'center',
        textStyle: { color: '#333', fontSize: 16 }
      } : undefined,
      series: [{
        type: 'gauge',
        // 1. 核心：调整角度范围为“上半圆环”（startAngle=180°，endAngle=0°）
        startAngle: 180,  // 起始角：正下方（对应0rpm）
        endAngle: 0,      // 结束角：正上方（对应6000rpm）
        // 2. 核心：设置数值范围（0~6000rpm，与角度映射）
        min: 0,           // 最小值：0rpm（对应180°）
        max: 4500,        // 最大值：6000rpm（对应0°）
        // 3. 指针配置（指向正确位置，避免偏移）
        pointer: {
          show: true,
          length: '80%',  // 指针长度（占圆环半径的80%，视觉更协调）
          width: 3,       // 指针粗细（避免过细看不见）
          color: '#ff4d4f' // 指针颜色（红色，与蓝色圆环区分）
        },
        // 4. 进度条配置（跟随数值，显示已达转速范围）
        progress: {
          show: true,
          overlap: false,
          roundCap: true, // 进度条两端圆角，更美观
          clip: false,
          lineStyle: {
            width: 15,    // 进度条宽度（与圆环宽度一致，原40已改15）
            color: '#4895ef' // 进度条颜色（蓝色，即你说的“蓝色圆环”）
          }
        },
        // 5. 圆环背景配置（灰色底环，与蓝色进度条对比）
        axisLine: {
          lineStyle: {
            width: 15,    // 圆环宽度（与进度条一致，确保对齐）
            // 背景色：外层灰色，内层透明（只显示进度条的蓝色）
            color: [
              [1, 'rgba(0,0,0,0.1)'], // 灰色底环
              [1, 'transparent']      // 内层透明（让进度条显示）
            ]
          }
        },
        // 6. 刻度配置（显示0、2000、4000、6000rpm，确保数值对应角度）
        splitLine: {
          show: true,
          length: 15,     // 刻度线长度
          lineStyle: { color: '#666', width: 2 }
        },
        axisTick: {
          show: true,
          length: 8,      // 小刻度长度
          lineStyle: { color: '#999' }
        },
        axisLabel: {
          show: true,
          fontSize: 12,
          color: '#333',
          // 自定义刻度标签：只显示0、2000、4000、6000（避免刻度过多拥挤）
          formatter: (value) => {
            const values = [0, 1500, 3000, 4500];
            return values.includes(value) ? `${value} rpm` : '';
          }
        },
        // 7. 数据配置（接收App.vue的动态转速）
        data: [{ 
          value: params.speed || 0, // 动态转速（2999~3000.1）
          name: '转速',              // 数值下方的标签（替代原unit）
          nameTextStyle: { fontSize: 12, color: '#666' }
        }],
        // 8. 数值详情（显示当前转速，带动画）
        detail: {
          valueAnimation: true, // 数值变化时平滑动画
          fontSize: 24,
          fontWeight: 'bold',
          color: '#333',
          offsetCenter: [0, 50], // 数值位置（在仪表盘下方50px）
          formatter: '{value} rpm' // 显示格式：“2999.5 rpm”
        }
      }]
    }
  } else if (props.type === 'line') {
    // 折线图配置（如历史数据趋势）
    chartOption.value = {
      title: props.title ? {
        text: props.title,
        left: 'center',
        textStyle: { color: '#333' }
      } : undefined,
      tooltip: {
        trigger: 'axis',
        formatter: '{b}: {c} °C' // 鼠标悬浮显示“Xmin: 温度°C”
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: params.xData || [] // 接收App.vue传递的min单位横坐标
      },
      yAxis: {
        type: 'value',
        name: params.unit || '',
        min: 20, // 温度轴最小值设为37（略低于38，让数据更清晰）
        max: 60  // 温度轴最大值设为43（略高于42，避免数据超出范围）
      },
      series: [{
        type: 'line',
        data: params.historyData || [],
        smooth: true,
        lineStyle: { width: 3 }, // 折线变粗，更清晰
        markLine: {
          data: [{ type: 'average', name: '平均值' }]
        }
      }]
    }
  }
}

// 再设置watch监听，确保updateChart已定义
watch(() => props.params, (newParams) => {
  updateChart(newParams)
}, { deep: true, immediate: true })
</script>

<style scoped>
.chart-container {
  width: 100%;
  height: 100%;
  min-width: 300px;
  min-height: 200px;
}

.chart {
  width: 100%;
  height: 100%;
}
</style>
