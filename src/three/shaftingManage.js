import * as THREE from 'three'
//import TWEEN from 'three/examples/jsm/libs/tween.module.js';
import{CSS3DSprite} from 'three/examples/jsm/renderers/CSS3DRenderer';
import {destroyControlsGroupText } from '@/three/loaderModel'
import bus from '../bus.js';
export function loaderShaftingManage(app){
   
    app.flyTo({
        position:[36,56,-45],
        controls:[4,18,-6],
        done:()=>{
            console.log("进入轴系管理");
            createShaftingText(app);   
       }
    });
  
}

export function createShaftingText(app){
    app.model.traverse((obj)=>{
        // console.log("app.model",app.model);
        if(obj.parent.name === '外壳'){
            obj.visible = false;
        }
        if(obj.name.indexOf('齿轮轴')>-1){
            console.log("obj.name: ",obj.name);
             console.log("obj.parent.name: ",obj.parent.name);
            const name = obj.parent.name;
            const position = Object.values(app.getModelWorldPosition(obj));
            const html =`<div class="shaftText-3d animated fadeIn" id="${name}"><p class="text">${name}</p></div>`;
            app.instance.add({
            element:html,
            position:position,
            cssObject:CSS3DSprite,
            name,
            scale:[0.05,0.05,0.05],
            parent:app.controlGroup,
           });

        }

        });

  const textDoms = document.getElementsByClassName('shaftText-3d');
    for(let i = 0; i < textDoms.length;i++){
        const textDom = textDoms[i];
        textDom.onclick = ()=>{
            console.log("textDom.id: ",textDom.id);
            // 遍历模型中的所有子对象,非点击对象隐形
        for (let i = 0; i < app.model.children.length; i++) {
            const obj = app.model.children[i];
            if(obj.name === textDom.id){
                bus.emit('updateIsShowBack', true);
                // 计算当前点击模型的中心点
                const centerPosition =Object.values(app.getModelWorldPosition(obj));
                app.flyTo({//点击文本后相机移动
                position:[centerPosition[0]+40,centerPosition[1]+50,centerPosition[2]+40],
                controls:centerPosition,               
                });
            }
            else{
                obj.visible = false;
            }
          }
          destroyControlsGroupText(app,'shaftText-3d');
        }
      }




    }

    


    
    // if(obj.name.indexOf('齿轮轴101')>-1){
        
    //     const name = obj.parent.name;
    //     const position = Object.values(app.getModelWorldPosition(obj));//将模型世界坐标转换为数组
    //     const html =`<div class="shafting animated fadeIn" ><p class="text">${name}</p></div>`;
    //     app.instance.add({
    //     element:html,
    //     position:[0,0,0],
    //     cssObject:CSS3DSprite,
    //     name,
    //     scale:[0.05,0.05,0.05],
    //     parent:app.controlGroup,

    //    });
    // }