import * as THREE from 'three';
let rotatingParts = [];

const rotationSpeeds = {
  'shaft齿轮轴501': 0.08,
  'shaft齿轮轴401': -0.03,
  'gear齿轮401': -0.03,
  'shaft齿轮轴301': 0.009,
  'gear齿轮301': 0.009,
  'shaft齿轮轴201': -0.003,
  'gear齿轮201': -0.003,
  'shaft齿轮轴101': 0.003,
};

//旋转更新函数                                                     （供 APP.vue 的渲染循环调用）
export function updateRotatingParts() {
  rotatingParts.forEach(part => {
    if (part && part.rotation) {
      const speed = rotationSpeeds[part.name] || 0.01;
      part.rotation.z += speed; 
    }
  });
}

export function loaderModel(app) {
  return new Promise((resolve) => {
    app.controlGroup = new THREE.Group();
    app.scene.add(app.controlGroup);
    app.modelMaterials = {};

    let urls = [
      {
        type: 'glb',
        url: '/model/gearboxmodel.glb',
        onLoad: (object) => {
          app.scene.add(object.scene);
          app.model = object.scene;

          // 4. 遍历模型：保存材质 + 筛选旋转零件
          app.model.traverse((obj) => {
            if (obj.isMesh) {
              // 保存材质（只执行一次）
              app.modelMaterials[obj.name] = { material: obj.material };

              // 5. 精准匹配旋转零件（双重验证：名称在rotationSpeeds中 或 包含关键词）
              const isRotatingPart = 
                rotationSpeeds.hasOwnProperty(obj.name) || 
                obj.name.includes('shaft') || 
                obj.name.includes('gear');

              if (isRotatingPart) {
                rotatingParts.push(obj);
                //console.log('已添加旋转零件:', obj.name); // 控制台确认是否匹配成功
              }
            }
          });

          // 6. 模型加载完成后，将旋转零件列表挂载到app上（方便调试）
          app.rotatingParts = rotatingParts;
          resolve(app.model);
        }
      }
    ];

    app.iterateLoad(urls, null, () => {
      resolve(app.model);
    });
  });
}

// 以下函数保持不变
export function setModelDefaultVisible(app) {
  app.model.traverse((obj) => {
    if (!obj.visible) obj.visible = true;
  });
}

export function destroyControlsGroupText(app, classname) {
  const textDoms = document.getElementsByClassName(classname);
  for (let i = 0; i < textDoms.length; i++) textDoms[i].remove();
  app.instance.removeAll(app.controlGroup);
}