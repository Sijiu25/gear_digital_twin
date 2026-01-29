import * as THREE from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import{DRACOLoader} from 'three/examples/jsm/loaders/DRACOLoader';
import{GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader';
import TWEEN from 'three/examples/jsm/libs/tween.module.js';


export default class ZThree {
  constructor(id) {
    this.id = id
    this.el = document.getElementById(id)
  }

  initThree() {
    // 场景
    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color(0x808080)//20088a

    // 相机
    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    )
    
    // 渲染器
    this.renderer = new THREE.WebGLRenderer({ canvas: this.el, antialias: true ,alpha:true})//
    //this.renderer.setClearColor(0x808080, 0.1)
    this.renderer.setSize(window.innerWidth, window.innerHeight)

    
    // 初始渲染一次（后续由 controls 更新）
    this.renderer.render(this.scene, this.camera)
    
    // 方块
    // const geometry = new THREE.BoxGeometry(1, 1, 1)
    // const material = new THREE.MeshNormalMaterial()
    // this.cube = new THREE.Mesh(geometry, material)
    // this.scene.add(this.cube)
  
   
  }
  

  initHelper(){
        this.scene.add(new THREE.AxesHelper(100));//添加辅助坐标轴
    }

  initLight() {
  const factor = 10; // 整体再亮 10 倍

  // 1. 环境光：无方向，全局兜底
  const ambient = new THREE.AmbientLight(0xffffff, 1.2 * factor);
  this.scene.add(ambient);

  // 2. 半球光：上下半球均匀补光
  const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1.5 * factor);
  this.scene.add(hemi);

  // 3. 三盏远距离平行光，包围照射整个模型
  const dist = 200; // 足够远，覆盖大场景
  const dirs = [
    { pos: [ dist,  dist,  dist], intensity: 1.5 * factor },
    { pos: [-dist,  dist, -dist], intensity: 1.5 * factor },
    { pos: [  0,  -dist,   0], intensity: 1.0 * factor } // 底部补光
  ];
  dirs.forEach(d => {
    const light = new THREE.DirectionalLight(0xffffff, d.intensity);
    light.position.set(...d.pos);
    this.scene.add(light);
  });
}

  
 //初始化轨道控制器(鼠标缩放旋转移动等)
  initOrbitControls(){
        
    let controls = new OrbitControls(this.camera,this.renderer.domElement);
            controls.enableDamping = true;//是否开启阻尼
            controls.enableZoom = true;//是否开启缩放
            controls.autoRotate = false;//是否自动旋转 true false
            controls.autoRotateSpeed = 0.2;
            controls.enablePan = true; //是否开启平移
            this.controls = controls;

    }

    render(callback){
        callback();
        this.frameId =requestAnimationFrame(()=>this.render(callback));
    }

    //加载模型
    loaderModel(option)
    {
       switch(option.type){
           case 'gltf':
           case 'glb': 
               if(!this.gltfLoader){
                this.gltfLoader = new GLTFLoader();
                let dracoLoader = new DRACOLoader();
                dracoLoader.setDecoderPath('draco/');
                this.gltfLoader.setDRACOLoader(dracoLoader);
               }
               this.gltfLoader.load(option.url,option.onLoad,option.onProgress,option.onError);
               break;
            default:
                break;
       }
    }

    iterateLoad(objFileList,onProgress,onAllLoad){
    let fileIndex =0;
    let that = this;
    function iterateLoadForIt(){
        that.loaderModel({
            type:objFileList[fileIndex].type,
            url:objFileList[fileIndex].url,
           onLoad:function(object){
            if(objFileList[fileIndex].onLoad){
                objFileList[fileIndex].onLoad(object);
            }
            fileIndex++;
            if(fileIndex < objFileList.length){
                iterateLoadForIt();
            }
            else{
                if(onAllLoad){
                    onAllLoad();
                }

            }
           },
            onProgress:function(xhr){
                if(objFileList[fileIndex].onProgress){
                    objFileList[fileIndex].onProgress(xhr,fileIndex);
                }
                if(onProgress){
                    onProgress(xhr,fileIndex);
                }
            }
        });
    }
    iterateLoadForIt();
    };

    flyTo(option){
      
        option.postion=option.position||[];//更新相机位置
        option.controls=option.controls||[];//更新控制器
        option.duration = option.duration||1000;//更新时间
        option.easing=option.easing||TWEEN.Easing.Linear.None;//更新动画

        //当前相机与控制器位置
        const curPosition = this.camera.position;
        const curControls = this.controls.target;

        const tween =new TWEEN.Tween({
            x1:curPosition.x,
            y1:curPosition.y,
            z1:curPosition.z,
            x2:curControls.x,
            y2:curControls.y,
            z2:curControls.z,
        }).to({
            x1:option.postion[0],
            y1:option.postion[1],
            z1:option.postion[2],
            x2:option.controls[0],
            y2:option.controls[1],
            z2:option.controls[2],
        }, option.duration).easing(option.easing);

        //开始动画
        tween.onStart(()=>{
            this.controls.enabled = false;
            if(option.onstart instanceof Function){
                option.start();
            }
        });
        //更新动画
        tween.onUpdate(()=>{
            this.controls.enabled = false;
            this.camera.position.set(tween._object.x1,tween._object.y1,tween._object.z1);
            this.controls.target.set(tween._object.x2,tween._object.y2,tween._object.z2);
            this.controls.update();
            if(option.update instanceof Function){
                option.update();
            }
        });
        //结束动画
        tween.onComplete(()=>{
            this.controls.enabled = true;
            if(option.done instanceof Function){
                option.done();
            }
        });
        //动画暂停
        tween.onStop(()=>{
            this.controls.enabled = true;
            if(option.stop instanceof Function){
                option.stop();
            }
        });
        tween.start();
        TWEEN.add(tween);
        return tween;
    
    }

    //获取模型世界位置
    getModelWorldPosition(model){
        this.scene.updateMatrixWorld(true);
        const worldPosition =new THREE.Vector3();
        model.getWorldPosition(worldPosition);
        return worldPosition;
    }

    setChildrenVisible(parentName, visible) {
  const group = this.model.getObjectByName(parentName);setChildrenVisible
  if (group) {
    group.children.forEach(child => {
      child.visible = visible;
      if (child.material) {
        child.material.needsUpdate = true;
      }
    });
  }
}

}




