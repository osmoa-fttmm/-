// watermark.js

let watermark = {}
let timerId = null
let handleResize = null

let setWatermark = (str) => {
    let id = '1.23452384164.123412416';

    if (document.getElementById(id) !== null) {
        document.body.removeChild(document.getElementById(id));
    }

    // 创建一个画布
    let can = document.createElement('canvas');
    // 设置画布的长宽 
    can.width = 320;
    can.height = 240;

    let cans = can.getContext('2d');
    // 旋转角度
    cans.rotate(-15 * Math.PI / 180);
    cans.font = '18px Vedana';
    // 设置填充绘画的颜色、渐变或者模式
    cans.fillStyle = 'rgba(200, 200, 200, 0.40)';
    // 设置文本内容的当前对齐方式
    cans.textAlign = 'left';
    // 设置在绘制文本时使用的当前文本基线 (修正拼写: Middle -> middle)
    cans.textBaseline = 'middle';
    // 在画布上绘制填色的文本
    cans.fillText(str, can.width / 8, can.height / 2);

    let div = document.createElement('div');
    div.id = id;
    div.style.pointerEvents = 'none';
    div.style.top = '30px';
    div.style.left = '0px';
    div.style.position = 'fixed';
    div.style.zIndex = '100000';
    div.style.width = document.documentElement.clientWidth + 'px';
    div.style.height = document.documentElement.clientHeight + 'px';
    div.style.background = 'url(' + can.toDataURL('image/png') + ') left top repeat';
    document.body.appendChild(div);
    return id;
}

// str 来自外部传入，例如来自 Vue 组件的 mapGetters
watermark.set = (str) => {
    // 幂等：先清掉旧的 interval / resize 监听 / DOM 节点
    watermark.clear();

    let id = setWatermark(str);

    // 可选：使用 MutationObserver 或更健壮的方法代替 setInterval
    // 这里保留原始逻辑，但注意性能
    timerId = setInterval(() => {
        if (document.getElementById(id) === null) {
            id = setWatermark(str);
        }
    }, 500);

    handleResize = () => {
        // 移除旧水印再添加新水印以适应新尺寸
        if (document.getElementById(id) !== null) {
            document.body.removeChild(document.getElementById(id));
        }
        setWatermark(str);
    };
    window.onresize = handleResize;
}

watermark.clear = () => {
    if (timerId !== null) {
        clearInterval(timerId);
        timerId = null;
    }
    if (handleResize !== null) {
        window.onresize = null;
        handleResize = null;
    }
    let id = '1.23452384164.123412416';
    let node = document.getElementById(id);
    if (node !== null) {
        document.body.removeChild(node);
    }
}

export default watermark;



