<!-- src/components/axis.vue -->
<template>
  <div class="axis" :style="{ top: styles.top, left: styles.left, height: styles.height }">
    <div
      class="axis-item"
      v-for="(item, key) in axisList"
      :key="key + 'axis'"
      :class="active === item ? 'active' : ''"
      @click="handleClick(item)"
    >
      {{ item }}
    </div>
  </div>
</template>

<script>
export default {
  name: 'axis',
  props: {
    axisList: {
      type: [Object, Array],
      default: () => {
        return ['全轴系'];
      }
    },
    active: {
      type: String,
      default: '全轴系'
    },
    styles: {
      type: Object,
      default: () => {
        return {
          top: '48%',
          left: '1%',
          height: '400px'
        };
      }
    }
  },
  methods: {
    handleClick(item) {
      this.$emit('change', item);
    }
  }
};
</script>

<style lang="less" scoped>
.axis {
  position: fixed;
  top: 48%;
  left: 20px;
  border: 1px solid #5299d3;
  width: 60px;
  height: 400px;
  overflow: auto;
  font-size: 18px;
  
  .axis-item {
    width: 100%;
    height: 36px;
    margin-bottom: 8px;
    text-align: center;
    line-height: 40px;
    color: #fff;
    border: 2px solid transparent;
    cursor: pointer;
  }
  
  .active {
    background: linear-gradient(
      90deg,
      rgba(48, 122, 182, 0) 0%,
      #1d5a8c 31%,
      #5299d3 54%,
      #1d5a8c 76%,
      rgba(29, 90, 140, 0) 100%
    );
    border: 2px solid;
    border-image: linear-gradient(
        90deg,
        rgba(179, 233, 255, 0),
        rgba(150, 219, 255, 1),
        rgba(124, 207, 255, 0)
      )
      2 2;
  }
}
</style>

<style>
.axis::-webkit-scrollbar {
  width: 0 !important;
  display: none;
}
</style>