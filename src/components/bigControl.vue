<template>
  <div class="container">
    <form class="btn-group">
      <label
        v-for="(item, index) in controls"
        :key="index"
        class="btn"
        :class="{ active: index === activeIndex }"
      >
        <input
          type="radio"
          name="mode"
          :checked="index === activeIndex"
          @change="setActive(index)"
        />
        <span>{{ item.name }}</span>
      </label>
    </form>
    
  </div>
  <!--返回-->
        <div class="back"@click="backBase" v-if="isShowBack">
            <img src="./../assets/image/back.png" alt="返回"/>
            <p>返回</p>
        </div>
  <!--UI--> 
        <axis
          :axisList="axisData"
          :active="currentAxis"
          :styles="{ top: '55%', left: '72%', height: '400px' }"
          @change="changeAxis"
          v-if="isShowBack"
        ></axis>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { loaderShaftingManage } from '@/three/shaftingManage'
import { setModelDefaultVisible,destroyControlsGroupText } from '@/three/loaderModel'
import bus from '../bus.js';

import axis from '@/components/axis.vue';
const isShowBack = ref(false)
const currentAxis = ref('全轴系');
const axisData = ref([]);
const controls = ref([
  { name: '首页', 
   goFunction: () => {
    window.app.flyTo({
      position:[33.59,30.57,61.59],
      controls:[-1.85,12.62,-4.92],
      duration:800
    });
    console.log('回到首页')
   },
   backFunction: () => {} 
  },
  { name: '轴系', 
  goFunction: () => {
       loaderShaftingManage(window.app);
      
    }, 
   backFunction: () => {
    setModelDefaultVisible(window.app)
   isShowBack.value = false
   destroyControlsGroupText(window.app,'shaftingText-3d')

  } 
  },
  { name: '监测',
   goFunction: () => {},
   backFunction: () => {}
  },
  { name: '维护', 
   goFunction: () => {}, 
   backFunction: () => {} 
  },
])




const activeIndex = ref(0)


//点击返回调用
function backBase() {
  isShowBack.value = false ;
  loaderShaftingManage(window.app);
  window.app.model.traverse((obj)=>{
    if(obj.parent.name !== '外壳'){
            obj.visible = true;
        }
  })
}

// 轴系切换处理
function changeAxis(axis) {
  
}

function setActive(index) {
  activeIndex.value = index
}

onMounted(() => {
    // 监听事件总线的事件
    bus.on('updateIsShowBack', (value) => {
        isShowBack.value = value;
    });
});

onUnmounted(() => {
    // 组件卸载时移除事件监听，防止内存泄漏
    bus.off('updateIsShowBack');
});

/* 点击按钮切换时：先执行旧按钮的 backFunction，再执行新按钮的 goFunction */
watch(activeIndex, (newVal, oldVal) => {
  controls.value[oldVal]?.backFunction?.()
  controls.value[newVal]?.goFunction?.()
})
</script>



<style lang="less" scoped>
.back {
  width: 48px;
  position: fixed;
  bottom: 4%;
  left: 25%;
  z-index: 3;
  cursor: pointer;
  font-size: 18px;
  
  img {
    width: 100%;
    transition: transform 0.3s;
  }
  
  p {
    color: #fff;
    text-align: center;
    margin-top: 5px;
    text-shadow: 0 0 5px rgba(0, 0, 0, 0.7);
  }
  
  &:hover img {
    transform: scale(1.1);
  }
  
  &:hover p {
    color: #4dabf7;
  }
}
/* 让按钮组整体水平居中、贴底 */
.container {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 40px;   /* 距离底部间距，可按需调整 */
  display: flex;
  justify-content: center;
  pointer-events: none; /* 避免遮挡下方元素 */
}

/* 按钮组：使用 flex 布局实现按钮左右等距 */
.btn-group {
  display: flex;
  gap: 32px;      /* 按钮之间的左右间隔，可改 */
  pointer-events: auto;
}

/* 单个按钮样式 */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 10px 24px;
  border-radius: 20px;
  background: #fff;
  color: #333;
  border: 1px solid #ccc;
  cursor: pointer;
  transition: all 0.25s ease;

  /* 隐藏原生单选框 */
  input[type='radio'] {
    display: none;
  }

  /* 选中态高亮 */
  &.active {
    background: #409eff;
    color: #fff;
    border-color: #409eff;
  }

  &:hover:not(.active) {
    background: #f2f2f2;
  }
}
</style>