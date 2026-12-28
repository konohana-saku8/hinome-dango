import * as T from 'three';
import {makeHinome,expressions} from './models/hinome.js';
const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.1,20);
if(!document.createElement('canvas').getContext('webgl2')){
  document.body.textContent='浏览器未启用 WebGL 2，请打开硬件加速后重试。';
  throw Error('WebGL 2 unavailable');
}
const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
let pet=makeHinome();
let riding=false;
scene.add(pet.root);
const el=renderer.domElement;
document.body.prepend(el);
camera.position.set(0,1.05,5);
camera.lookAt(0,.63,0);
function resize(){
 const ratio=innerWidth/innerHeight,scale=Math.max(riding?1.48:1.18,1.18/ratio);
 camera.left=-scale*ratio;camera.right=scale*ratio;camera.top=scale;camera.bottom=-scale;
 camera.updateProjectionMatrix();
 renderer.setPixelRatio(Math.min(2,devicePixelRatio));
 renderer.setSize(innerWidth,innerHeight);
}
resize();onresize=resize;
const angle=new URLSearchParams(location.search).get('angle');
let expression=new URLSearchParams(location.search).get('expression')||'normal';
const menu=document.querySelector('nav');
expressions.forEach((name,i)=>{
 const b=document.createElement('button');
 b.textContent=['日常','开心','眨眼','星星眼','气鼓鼓','犯困'][i];
 b.setAttribute('aria-pressed',name===expression);
 b.onclick=()=>{
   expression=name;
   for(const item of menu.children)item.setAttribute('aria-pressed',item===b);
 };
 menu.append(b);
});
let yaw=Number(angle)*Math.PI/180,drag,jump=-1e4;
const toggle=document.querySelector('#pig');
function showPig(on){
 riding=on;
 pet.showPig(on);
 pet.root.position.y=on?-.24:0;
 toggle.textContent=on?'隐藏小猪':'显示小猪';
 toggle.setAttribute('aria-pressed',on);
 resize();
}
const styles=document.querySelectorAll('#styles button[data-style]');
for(const button of styles){
  button.onclick=()=>{
    if(button.getAttribute('aria-pressed')==='true')return;
    pet.dispose();
    pet=makeHinome({style:button.dataset.style});
    scene.add(pet.root);
    showPig(riding);
    for(const item of styles)item.setAttribute('aria-pressed',item===button);
  };
}
toggle.onclick=()=>showPig(!riding);
showPig(new URLSearchParams(location.search).has('pig'));
el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);drag=[e.clientX,yaw]};
el.onpointermove=e=>{if(drag)yaw=drag[1]+(e.clientX-drag[0])*.012};
el.onpointerup=e=>{if(drag&&Math.abs(e.clientX-drag[0])<5)jump=performance.now();drag=null};
el.onpointercancel=()=>drag=null;
el.ondblclick=()=>yaw=0;
renderer.setAnimationLoop(ms=>{
 const u=T.MathUtils.clamp((ms-jump)/750,0,1);
 pet.pose({expression,time:angle===null?ms/1000:0,stride:u*2,speed:Math.min(1,u*21,(1-u)*21)});
 pet.root.rotation.y=yaw;
 renderer.render(scene,camera);
});
