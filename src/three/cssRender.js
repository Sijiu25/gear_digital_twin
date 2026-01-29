//文本渲染
//homeview中引入import {CSS3DRenderer} from 'three/examples/jsm/renderers/CSS3DRenderer';
//与import {cssRender} from '@/three/cssRender';
//在floorManage中使用app.instance.add({
//     element:'',//文本元素
//     position:[],//文本位置
//     cssObject:CSS3DSprite,
//     name:'',//文本名称
//     scale:[],//文本缩放
//     parent:[]//文本父元素
// })
export function cssRender(cssRender, app) {
    const T = this;
    T.config = {};

    // 文本初始化
    T.init = function() {
        const cssRenderer = new cssRender();
        cssRenderer.setSize(app.el.offsetWidth, app.el.offsetHeight);
        
        // 关键修改：将容器插入到canvas同级
        cssRenderer.domElement.style.position = 'absolute';
        cssRenderer.domElement.style.top = '0px';
        cssRenderer.domElement.style.left = '0px';
        cssRenderer.domElement.style.pointerEvents = 'none';
        cssRenderer.domElement.style.zIndex = '10'; // 确保在canvas上层
        
        // 插入到canvas的父元素中
        app.el.parentNode.insertBefore(
            cssRenderer.domElement, 
            app.el.nextSibling
        );
        
        T.cssRenderer = cssRenderer;
        T.cssRendererDomElement = cssRenderer.domElement;
    };

    T.add = function(option) {
        let list = [];
        if (Array.isArray(option)) list = option;
        else list.push(option);

        list.forEach((e) => {
            // 关键修改：插入到CSS渲染器的DOM元素内
            T.cssRendererDomElement.insertAdjacentHTML('beforeend', e.element);
            const label = new e.cssObject(T.cssRendererDomElement.lastChild);
            
            label.userData.isCss23D = true;
            label.position.set(...e.position);
            label.name = e.name;
            if (e.scale) label.scale.set(...e.scale);
            
            e.parent ? e.parent.add(label) : app.scene.add(label);
            T.config[e.name] = label;
        });
    };

    T.removeAll = function(parent) {
        for (let i = parent.children.length - 1; i >= 0; i--) {
            const e = parent.children[i];
            if (e.userData.isCss23D) {
                const name = e.name;
                if (T.config[name]) {
                    // 移除对应的DOM元素
                    if (e.element && e.element.parentNode) {
                        e.element.parentNode.removeChild(e.element);
                    }
                    delete T.config[name];
                }
                e.removeFromParent();
            }
        }
    };

    T.init();
}