import * as THREE from 'three';

//点击具体物体后聚焦的材质
export const shaftingBaseMaterial = new THREE.MeshBasicMaterial({
    color:0x00beff,//点击颜色
    opacity:0.5,//透明度
    transparent:true,//开启透明
    depthWrite:false,//不写入深度缓存
})