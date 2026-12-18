"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[361],{125:(e,t,n)=>{var r=n(2115),o="function"==typeof Object.is?Object.is:function(e,t){return e===t&&(0!==e||1/e==1/t)||e!=e&&t!=t},i=r.useState,a=r.useEffect,l=r.useLayoutEffect,s=r.useDebugValue;function c(e){var t=e.getSnapshot;e=e.value;try{var n=t();return!o(e,n)}catch(e){return!0}}var u="undefined"==typeof window||void 0===window.document||void 0===window.document.createElement?function(e,t){return t()}:function(e,t){var n=t(),r=i({inst:{value:n,getSnapshot:t}}),o=r[0].inst,u=r[1];return l(function(){o.value=n,o.getSnapshot=t,c(o)&&u({inst:o})},[e,n,t]),a(function(){return c(o)&&u({inst:o}),e(function(){c(o)&&u({inst:o})})},[e]),s(n),n};t.useSyncExternalStore=void 0!==r.useSyncExternalStore?r.useSyncExternalStore:u},258:(e,t,n)=>{n.d(t,{Hl:()=>f});var r=n(6595),o=n(2115),i=n(7548);function a(e,t){let n;return(...r)=>{window.clearTimeout(n),n=window.setTimeout(()=>e(...r),t)}}let l=["x","y","top","bottom","left","right","width","height"];var s=n(4735),c=n(5155);function u({ref:e,children:t,fallback:n,resize:s,style:u,gl:f,events:d=r.f,eventSource:v,eventPrefix:m,shadows:h,linear:p,flat:g,legacy:y,orthographic:w,frameloop:b,dpr:P,performance:E,raycaster:x,camera:S,scene:C,onPointerMissed:_,onCreated:z,...M}){o.useMemo(()=>(0,r.e)(i),[]);let k=(0,r.u)(),[T,R]=function({debounce:e,scroll:t,polyfill:n,offsetSize:r}={debounce:0,scroll:!1,offsetSize:!1}){var i,s,c;let u=n||("undefined"==typeof window?class{}:window.ResizeObserver);if(!u)throw Error("This browser does not support ResizeObserver out of the box. See: https://github.com/react-spring/react-use-measure/#resize-observer-polyfills");let[f,d]=(0,o.useState)({left:0,top:0,width:0,height:0,bottom:0,right:0,x:0,y:0}),v=(0,o.useRef)({element:null,scrollContainers:null,resizeObserver:null,lastBounds:f,orientationHandler:null}),m=e?"number"==typeof e?e:e.scroll:null,h=e?"number"==typeof e?e:e.resize:null,p=(0,o.useRef)(!1);(0,o.useEffect)(()=>(p.current=!0,()=>void(p.current=!1)));let[g,y,w]=(0,o.useMemo)(()=>{let e=()=>{let e,t;if(!v.current.element)return;let{left:n,top:o,width:i,height:a,bottom:s,right:c,x:u,y:f}=v.current.element.getBoundingClientRect(),m={left:n,top:o,width:i,height:a,bottom:s,right:c,x:u,y:f};v.current.element instanceof HTMLElement&&r&&(m.height=v.current.element.offsetHeight,m.width=v.current.element.offsetWidth),Object.freeze(m),p.current&&(e=v.current.lastBounds,t=m,!l.every(n=>e[n]===t[n]))&&d(v.current.lastBounds=m)};return[e,h?a(e,h):e,m?a(e,m):e]},[d,r,m,h]);function b(){v.current.scrollContainers&&(v.current.scrollContainers.forEach(e=>e.removeEventListener("scroll",w,!0)),v.current.scrollContainers=null),v.current.resizeObserver&&(v.current.resizeObserver.disconnect(),v.current.resizeObserver=null),v.current.orientationHandler&&("orientation"in screen&&"removeEventListener"in screen.orientation?screen.orientation.removeEventListener("change",v.current.orientationHandler):"onorientationchange"in window&&window.removeEventListener("orientationchange",v.current.orientationHandler))}function P(){v.current.element&&(v.current.resizeObserver=new u(w),v.current.resizeObserver.observe(v.current.element),t&&v.current.scrollContainers&&v.current.scrollContainers.forEach(e=>e.addEventListener("scroll",w,{capture:!0,passive:!0})),v.current.orientationHandler=()=>{w()},"orientation"in screen&&"addEventListener"in screen.orientation?screen.orientation.addEventListener("change",v.current.orientationHandler):"onorientationchange"in window&&window.addEventListener("orientationchange",v.current.orientationHandler))}return i=w,s=!!t,(0,o.useEffect)(()=>{if(s)return window.addEventListener("scroll",i,{capture:!0,passive:!0}),()=>void window.removeEventListener("scroll",i,!0)},[i,s]),c=y,(0,o.useEffect)(()=>(window.addEventListener("resize",c),()=>void window.removeEventListener("resize",c)),[c]),(0,o.useEffect)(()=>{b(),P()},[t,w,y]),(0,o.useEffect)(()=>b,[]),[e=>{e&&e!==v.current.element&&(b(),v.current.element=e,v.current.scrollContainers=function e(t){let n=[];if(!t||t===document.body)return n;let{overflow:r,overflowX:o,overflowY:i}=window.getComputedStyle(t);return[r,o,i].some(e=>"auto"===e||"scroll"===e)&&n.push(t),[...n,...e(t.parentElement)]}(e),P())},f,g]}({scroll:!0,debounce:{scroll:50,resize:0},...s}),j=o.useRef(null),A=o.useRef(null);o.useImperativeHandle(e,()=>j.current);let O=(0,r.a)(_),F=o.useCallback(e=>null==O.current?void 0:O.current(e),[O]),[I,L]=o.useState(!1),[D,B]=o.useState(!1);if(I)throw I;if(D)throw D;let q=o.useRef(null),[H,N]=(0,r.b)(),G=o.useRef(null),V=()=>v?(0,r.i)(v)?v.current:v:A.current;o.useInsertionEffect(()=>()=>{let e=q.current;q.current=null,null==e||e.unmount()},[]),(0,r.c)(()=>{let e=j.current;R.width>0&&R.height>0&&e&&(q.current||(q.current=(0,r.d)(e)),q.current.configure({gl:f,scene:C,events:d,shadows:h,linear:p,flat:g,legacy:y,orthographic:w,frameloop:b,dpr:P,performance:E,raycaster:x,camera:S,size:R,onPointerMissed:F,onCreated:e=>{var t;G.current=e,null==e.events.connect||e.events.connect(null!=(t=V())?t:A.current),m&&e.setEvents({compute:(e,t)=>{let n=e[m+"X"],r=e[m+"Y"];t.pointer.set(n/t.size.width*2-1,-(2*(r/t.size.height))+1),t.raycaster.setFromCamera(t.pointer,t.camera)}}),null==z||z(e)}}).catch(B),"fulfilled"===q.current.ready.status?q.current.render((0,c.jsx)(k,{children:(0,c.jsx)(r.E,{set:B,children:(0,c.jsx)(o.Suspense,{fallback:(0,c.jsx)(r.B,{set:L}),children:null!=t?t:null})})})):"pending"===q.current.ready.status&&N(q.current.ready))}),o.useEffect(()=>{var e;let t=null==(e=G.current)?void 0:e.get(),n=V();t&&n&&t.events.connected!==n&&(null==t.events.connect||t.events.connect(n))}),o.useEffect(()=>{let e=j.current;return()=>{var t;e.isConnected||null==(t=q.current)||t.unmount()}},[]);let W=v?"none":"auto";return(0,c.jsxs)("div",{ref:A,style:{position:"relative",width:"100%",height:"100%",overflow:"hidden",pointerEvents:W,...u},...M,children:[(0,c.jsx)("div",{ref:T,style:{width:"100%",height:"100%"},children:(0,c.jsx)("canvas",{ref:j,style:{display:"block"},children:n})}),H]})}function f(e){return(0,c.jsx)(s.Af,{children:(0,c.jsx)(u,{...e})})}n(9914)},851:(e,t,n)=>{n.d(t,{x:()=>c});var r=n(8945),o=n(2115),i=n(5339),a=n(6595),l=n(8587);let s=function(e,t,n,r){var o;return(o=class extends i.BKk{constructor(r){for(let o in super({vertexShader:t,fragmentShader:n,...r}),e)this.uniforms[o]=new i.nc$(e[o]),Object.defineProperty(this,o,{get(){return this.uniforms[o].value},set(e){this.uniforms[o].value=e}});this.uniforms=i.LlO.clone(this.uniforms)}}).key=i.cj9.generateUUID(),o}({cellSize:.5,sectionSize:1,fadeDistance:100,fadeStrength:1,fadeFrom:1,cellThickness:.5,sectionThickness:1,cellColor:new i.Q1f,sectionColor:new i.Q1f,infiniteGrid:!1,followCamera:!1,worldCamProjPosition:new i.Pq0,worldPlanePosition:new i.Pq0},`
    varying vec3 localPosition;
    varying vec4 worldPosition;

    uniform vec3 worldCamProjPosition;
    uniform vec3 worldPlanePosition;
    uniform float fadeDistance;
    uniform bool infiniteGrid;
    uniform bool followCamera;

    void main() {
      localPosition = position.xzy;
      if (infiniteGrid) localPosition *= 1.0 + fadeDistance;
      
      worldPosition = modelMatrix * vec4(localPosition, 1.0);
      if (followCamera) {
        worldPosition.xyz += (worldCamProjPosition - worldPlanePosition);
        localPosition = (inverse(modelMatrix) * worldPosition).xyz;
      }

      gl_Position = projectionMatrix * viewMatrix * worldPosition;
    }
  `,`
    varying vec3 localPosition;
    varying vec4 worldPosition;

    uniform vec3 worldCamProjPosition;
    uniform float cellSize;
    uniform float sectionSize;
    uniform vec3 cellColor;
    uniform vec3 sectionColor;
    uniform float fadeDistance;
    uniform float fadeStrength;
    uniform float fadeFrom;
    uniform float cellThickness;
    uniform float sectionThickness;

    float getGrid(float size, float thickness) {
      vec2 r = localPosition.xz / size;
      vec2 grid = abs(fract(r - 0.5) - 0.5) / fwidth(r);
      float line = min(grid.x, grid.y) + 1.0 - thickness;
      return 1.0 - min(line, 1.0);
    }

    void main() {
      float g1 = getGrid(cellSize, cellThickness);
      float g2 = getGrid(sectionSize, sectionThickness);

      vec3 from = worldCamProjPosition*vec3(fadeFrom);
      float dist = distance(from, worldPosition.xyz);
      float d = 1.0 - min(dist / fadeDistance, 1.0);
      vec3 color = mix(cellColor, sectionColor, min(1.0, sectionThickness * g2));

      gl_FragColor = vec4(color, (g1 + g2) * pow(d, fadeStrength));
      gl_FragColor.a = mix(0.75 * gl_FragColor.a, gl_FragColor.a, g2);
      if (gl_FragColor.a <= 0.0) discard;

      #include <tonemapping_fragment>
      #include <${l.r>=154?"colorspace_fragment":"encodings_fragment"}>
    }
  `),c=o.forwardRef(({args:e,cellColor:t="#000000",sectionColor:n="#2080ff",cellSize:l=.5,sectionSize:c=1,followCamera:u=!1,infiniteGrid:f=!1,fadeDistance:d=100,fadeStrength:v=1,fadeFrom:m=1,cellThickness:h=.5,sectionThickness:p=1,side:g=i.hsX,...y},w)=>{(0,a.e)({GridMaterial:s});let b=o.useRef(null);o.useImperativeHandle(w,()=>b.current,[]);let P=new i.Zcv,E=new i.Pq0(0,1,0),x=new i.Pq0(0,0,0);return(0,a.F)(e=>{P.setFromNormalAndCoplanarPoint(E,x).applyMatrix4(b.current.matrixWorld);let t=b.current.material,n=t.uniforms.worldCamProjPosition,r=t.uniforms.worldPlanePosition;P.projectPoint(e.camera.position,n.value),r.value.set(0,0,0).applyMatrix4(b.current.matrixWorld)}),o.createElement("mesh",(0,r.A)({ref:b,frustumCulled:!1},y),o.createElement("gridMaterial",(0,r.A)({transparent:!0,"extensions-derivatives":!0,side:g},{cellSize:l,sectionSize:c,cellColor:t,sectionColor:n,cellThickness:h,sectionThickness:p},{fadeDistance:d,fadeStrength:v,fadeFrom:m,infiniteGrid:f,followCamera:u})),o.createElement("planeGeometry",{args:e}))})},3654:(e,t,n)=>{var r=n(2115),o=n(4806),i="function"==typeof Object.is?Object.is:function(e,t){return e===t&&(0!==e||1/e==1/t)||e!=e&&t!=t},a=o.useSyncExternalStore,l=r.useRef,s=r.useEffect,c=r.useMemo,u=r.useDebugValue;t.useSyncExternalStoreWithSelector=function(e,t,n,r,o){var f=l(null);if(null===f.current){var d={hasValue:!1,value:null};f.current=d}else d=f.current;var v=a(e,(f=c(function(){function e(e){if(!s){if(s=!0,a=e,e=r(e),void 0!==o&&d.hasValue){var t=d.value;if(o(t,e))return l=t}return l=e}if(t=l,i(a,e))return t;var n=r(e);return void 0!==o&&o(t,n)?(a=e,t):(a=e,l=n)}var a,l,s=!1,c=void 0===n?null:n;return[function(){return e(t())},null===c?void 0:function(){return e(c())}]},[t,n,r,o]))[0],f[1]);return s(function(){d.hasValue=!0,d.value=v},[v]),u(v),v}},3689:(e,t,n)=>{n.d(t,{DY:()=>a,IU:()=>s,uv:()=>l});let r=[];function o(e,t,n=(e,t)=>e===t){if(e===t)return!0;if(!e||!t)return!1;let r=e.length;if(t.length!==r)return!1;for(let o=0;o<r;o++)if(!n(e[o],t[o]))return!1;return!0}function i(e,t=null,n=!1,a={}){for(let i of(null===t&&(t=[e]),r))if(o(t,i.keys,i.equal)){if(n)return;if(Object.prototype.hasOwnProperty.call(i,"error"))throw i.error;if(Object.prototype.hasOwnProperty.call(i,"response"))return a.lifespan&&a.lifespan>0&&(i.timeout&&clearTimeout(i.timeout),i.timeout=setTimeout(i.remove,a.lifespan)),i.response;if(!n)throw i.promise}let l={keys:t,equal:a.equal,remove:()=>{let e=r.indexOf(l);-1!==e&&r.splice(e,1)},promise:("object"==typeof e&&"function"==typeof e.then?e:e(...t)).then(e=>{l.response=e,a.lifespan&&a.lifespan>0&&(l.timeout=setTimeout(l.remove,a.lifespan))}).catch(e=>l.error=e)};if(r.push(l),!n)throw l.promise}let a=(e,t,n)=>i(e,t,!1,n),l=(e,t,n)=>void i(e,t,!0,n),s=e=>{if(void 0===e||0===e.length)r.splice(0,r.length);else{let t=r.find(t=>o(e,t.keys,t.equal));t&&t.remove()}}},3718:(e,t,n)=>{n.d(t,{h:()=>s});var r=n(2115),o=n(8828);let i=e=>{let t,n=new Set,r=(e,r)=>{let o="function"==typeof e?e(t):e;if(!Object.is(o,t)){let e=t;t=(null!=r?r:"object"!=typeof o||null===o)?o:Object.assign({},t,o),n.forEach(n=>n(t,e))}},o=()=>t,i={setState:r,getState:o,getInitialState:()=>a,subscribe:e=>(n.add(e),()=>n.delete(e))},a=t=e(r,o,i);return i},{useSyncExternalStoreWithSelector:a}=o,l=(e,t)=>{let n=(e=>e?i(e):i)(e),o=(e,o=t)=>(function(e,t=e=>e,n){let o=a(e.subscribe,e.getState,e.getInitialState,t,n);return r.useDebugValue(o),o})(n,e,o);return Object.assign(o,n),o},s=(e,t)=>e?l(e,t):l},4735:(e,t,n)=>{n.d(t,{Af:()=>l,Go:()=>d,Nz:()=>o,u5:()=>s,y3:()=>f});var r=n(2115);function o(e,t,n){if(!e)return;if(!0===n(e))return e;let r=t?e.return:e.child;for(;r;){let e=o(r,t,n);if(e)return e;r=t?null:r.sibling}}function i(e){try{return Object.defineProperties(e,{_currentRenderer:{get:()=>null,set(){}},_currentRenderer2:{get:()=>null,set(){}}})}catch(t){return e}}(()=>{var e,t;return"undefined"!=typeof window&&((null==(e=window.document)?void 0:e.createElement)||(null==(t=window.navigator)?void 0:t.product)==="ReactNative")})()?r.useLayoutEffect:r.useEffect;let a=i(r.createContext(null));class l extends r.Component{render(){return r.createElement(a.Provider,{value:this._reactInternals},this.props.children)}}function s(){let e=r.useContext(a);if(null===e)throw Error("its-fine: useFiber must be called within a <FiberProvider />!");let t=r.useId();return r.useMemo(()=>{for(let n of[e,null==e?void 0:e.alternate]){if(!n)continue;let e=o(n,!1,e=>{let n=e.memoizedState;for(;n;){if(n.memoizedState===t)return!0;n=n.next}});if(e)return e}},[e,t])}let c=Symbol.for("react.context"),u=e=>null!==e&&"object"==typeof e&&"$$typeof"in e&&e.$$typeof===c;function f(){let e=function(){let e=s(),[t]=r.useState(()=>new Map);t.clear();let n=e;for(;n;){let e=n.type;u(e)&&e!==a&&!t.has(e)&&t.set(e,r.use(i(e))),n=n.return}return t}();return r.useMemo(()=>Array.from(e.keys()).reduce((t,n)=>o=>r.createElement(t,null,r.createElement(n.Provider,{...o,value:e.get(n)})),e=>r.createElement(l,{...e})),[e])}function d(){if(!r.Activity)throw Error("its-fine: useActivityBridge requires React 19.2 or later!");let e=s(),[t]=r.useState(()=>{let t,n=[],i=!1;o(e,!0,e=>{var t,o;if(e.elementType===r.Activity){let r=(null==(t=e.child)?void 0:t.tag)===22?e.child.stateNode:null;if("number"!=typeof(null==r?void 0:r._visibility))throw Error("its-fine: unsupported React Activity internals!");n.push(r)}else 22===e.tag&&(null==(o=e.return)?void 0:o.elementType)!==r.Activity&&(i=!0)});let a="hidden",l=new Set,s={mounted:!1,connected:!1,subscribe:e=>(l.add(e),()=>{l.delete(e)}),sync(e){s.mounted&&!s.connected&&i&&n.length>0?t||(t=function(e){if("function"==typeof requestAnimationFrame){let t=requestAnimationFrame(e);return()=>cancelAnimationFrame(t)}let t=setTimeout(e,16);return()=>clearTimeout(t)}(()=>{t=void 0,s.sync(!0)})):(null==t||t(),t=void 0);let r=a;if(s.mounted?s.connected?r="visible":e&&(r=n.every(e=>(1&e._visibility)!=0)?"visible":"hidden"):r="hidden",a!==r)for(let e of(a=r,l))e()},Bridge:({children:e})=>r.createElement(r.Activity,{mode:r.useSyncExternalStore(s.subscribe,()=>a,()=>"hidden")},e)};return s});return r.useInsertionEffect(()=>(t.mounted=!0,queueMicrotask(()=>t.sync(!1)),()=>{t.mounted=!1,queueMicrotask(()=>t.sync(!1))}),[t]),r.useLayoutEffect(()=>(t.connected=!0,t.sync(!1),()=>{t.connected=!1,t.sync(!0)}),[t]),t.Bridge}},4806:(e,t,n)=>{e.exports=n(125)},6451:(e,t)=>{function n(e,t){var n=e.length;for(e.push(t);0<n;){var r=n-1>>>1,o=e[r];if(0<i(o,t))e[r]=t,e[n]=o,n=r;else break}}function r(e){return 0===e.length?null:e[0]}function o(e){if(0===e.length)return null;var t=e[0],n=e.pop();if(n!==t){e[0]=n;for(var r=0,o=e.length,a=o>>>1;r<a;){var l=2*(r+1)-1,s=e[l],c=l+1,u=e[c];if(0>i(s,n))c<o&&0>i(u,s)?(e[r]=u,e[c]=n,r=c):(e[r]=s,e[l]=n,r=l);else if(c<o&&0>i(u,n))e[r]=u,e[c]=n,r=c;else break}}return t}function i(e,t){var n=e.sortIndex-t.sortIndex;return 0!==n?n:e.id-t.id}if(t.unstable_now=void 0,"object"==typeof performance&&"function"==typeof performance.now){var a,l=performance;t.unstable_now=function(){return l.now()}}else{var s=Date,c=s.now();t.unstable_now=function(){return s.now()-c}}var u=[],f=[],d=1,v=null,m=3,h=!1,p=!1,g=!1,y=!1,w="function"==typeof setTimeout?setTimeout:null,b="function"==typeof clearTimeout?clearTimeout:null,P="undefined"!=typeof setImmediate?setImmediate:null;function E(e){for(var t=r(f);null!==t;){if(null===t.callback)o(f);else if(t.startTime<=e)o(f),t.sortIndex=t.expirationTime,n(u,t);else break;t=r(f)}}function x(e){if(g=!1,E(e),!p)if(null!==r(u))p=!0,S||(S=!0,a());else{var t=r(f);null!==t&&j(x,t.startTime-e)}}var S=!1,C=-1,_=5,z=-1;function M(){return!!y||!(t.unstable_now()-z<_)}function k(){if(y=!1,S){var e=t.unstable_now();z=e;var n=!0;try{e:{p=!1,g&&(g=!1,b(C),C=-1),h=!0;var i=m;try{t:{for(E(e),v=r(u);null!==v&&!(v.expirationTime>e&&M());){var l=v.callback;if("function"==typeof l){v.callback=null,m=v.priorityLevel;var s=l(v.expirationTime<=e);if(e=t.unstable_now(),"function"==typeof s){v.callback=s,E(e),n=!0;break t}v===r(u)&&o(u),E(e)}else o(u);v=r(u)}if(null!==v)n=!0;else{var c=r(f);null!==c&&j(x,c.startTime-e),n=!1}}break e}finally{v=null,m=i,h=!1}}}finally{n?a():S=!1}}}if("function"==typeof P)a=function(){P(k)};else if("undefined"!=typeof MessageChannel){var T=new MessageChannel,R=T.port2;T.port1.onmessage=k,a=function(){R.postMessage(null)}}else a=function(){w(k,0)};function j(e,n){C=w(function(){e(t.unstable_now())},n)}t.unstable_IdlePriority=5,t.unstable_ImmediatePriority=1,t.unstable_LowPriority=4,t.unstable_NormalPriority=3,t.unstable_Profiling=null,t.unstable_UserBlockingPriority=2,t.unstable_cancelCallback=function(e){e.callback=null},t.unstable_forceFrameRate=function(e){0>e||125<e?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):_=0<e?Math.floor(1e3/e):5},t.unstable_getCurrentPriorityLevel=function(){return m},t.unstable_next=function(e){switch(m){case 1:case 2:case 3:var t=3;break;default:t=m}var n=m;m=t;try{return e()}finally{m=n}},t.unstable_requestPaint=function(){y=!0},t.unstable_runWithPriority=function(e,t){switch(e){case 1:case 2:case 3:case 4:case 5:break;default:e=3}var n=m;m=e;try{return t()}finally{m=n}},t.unstable_scheduleCallback=function(e,o,i){var l=t.unstable_now();switch(i="object"==typeof i&&null!==i&&"number"==typeof(i=i.delay)&&0<i?l+i:l,e){case 1:var s=-1;break;case 2:s=250;break;case 5:s=0x3fffffff;break;case 4:s=1e4;break;default:s=5e3}return s=i+s,e={id:d++,callback:o,priorityLevel:e,startTime:i,expirationTime:s,sortIndex:-1},i>l?(e.sortIndex=i,n(f,e),null===r(u)&&e===r(f)&&(g?(b(C),C=-1):g=!0,j(x,i-l))):(e.sortIndex=s,n(u,e),p||h||(p=!0,S||(S=!0,a()))),e},t.unstable_shouldYield=M,t.unstable_wrapCallback=function(e){var t=m;return function(){var n=m;m=t;try{return e.apply(this,arguments)}finally{m=n}}}},8587:(e,t,n)=>{n.d(t,{r:()=>r});let r=parseInt(n(5339).sPf.replace(/\D+/g,""))},8717:(e,t,n)=>{n.d(t,{m:()=>f});var r=n(8945),o=n(2115),i=n(5339);let a=parseInt(i.sPf.replace(/\D+/g,""));var l=Object.defineProperty,s=(e,t,n)=>(((e,t,n)=>t in e?l(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n)(e,"symbol"!=typeof t?t+"":t,n),n);let c=(()=>{let e={uniforms:{turbidity:{value:2},rayleigh:{value:1},mieCoefficient:{value:.005},mieDirectionalG:{value:.8},sunPosition:{value:new i.Pq0},up:{value:new i.Pq0(0,1,0)}},vertexShader:`
      uniform vec3 sunPosition;
      uniform float rayleigh;
      uniform float turbidity;
      uniform float mieCoefficient;
      uniform vec3 up;

      varying vec3 vWorldPosition;
      varying vec3 vSunDirection;
      varying float vSunfade;
      varying vec3 vBetaR;
      varying vec3 vBetaM;
      varying float vSunE;

      // constants for atmospheric scattering
      const float e = 2.71828182845904523536028747135266249775724709369995957;
      const float pi = 3.141592653589793238462643383279502884197169;

      // wavelength of used primaries, according to preetham
      const vec3 lambda = vec3( 680E-9, 550E-9, 450E-9 );
      // this pre-calcuation replaces older TotalRayleigh(vec3 lambda) function:
      // (8.0 * pow(pi, 3.0) * pow(pow(n, 2.0) - 1.0, 2.0) * (6.0 + 3.0 * pn)) / (3.0 * N * pow(lambda, vec3(4.0)) * (6.0 - 7.0 * pn))
      const vec3 totalRayleigh = vec3( 5.804542996261093E-6, 1.3562911419845635E-5, 3.0265902468824876E-5 );

      // mie stuff
      // K coefficient for the primaries
      const float v = 4.0;
      const vec3 K = vec3( 0.686, 0.678, 0.666 );
      // MieConst = pi * pow( ( 2.0 * pi ) / lambda, vec3( v - 2.0 ) ) * K
      const vec3 MieConst = vec3( 1.8399918514433978E14, 2.7798023919660528E14, 4.0790479543861094E14 );

      // earth shadow hack
      // cutoffAngle = pi / 1.95;
      const float cutoffAngle = 1.6110731556870734;
      const float steepness = 1.5;
      const float EE = 1000.0;

      float sunIntensity( float zenithAngleCos ) {
        zenithAngleCos = clamp( zenithAngleCos, -1.0, 1.0 );
        return EE * max( 0.0, 1.0 - pow( e, -( ( cutoffAngle - acos( zenithAngleCos ) ) / steepness ) ) );
      }

      vec3 totalMie( float T ) {
        float c = ( 0.2 * T ) * 10E-18;
        return 0.434 * c * MieConst;
      }

      void main() {

        vec4 worldPosition = modelMatrix * vec4( position, 1.0 );
        vWorldPosition = worldPosition.xyz;

        gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        gl_Position.z = gl_Position.w; // set z to camera.far

        vSunDirection = normalize( sunPosition );

        vSunE = sunIntensity( dot( vSunDirection, up ) );

        vSunfade = 1.0 - clamp( 1.0 - exp( ( sunPosition.y / 450000.0 ) ), 0.0, 1.0 );

        float rayleighCoefficient = rayleigh - ( 1.0 * ( 1.0 - vSunfade ) );

      // extinction (absorbtion + out scattering)
      // rayleigh coefficients
        vBetaR = totalRayleigh * rayleighCoefficient;

      // mie coefficients
        vBetaM = totalMie( turbidity ) * mieCoefficient;

      }
    `,fragmentShader:`
      varying vec3 vWorldPosition;
      varying vec3 vSunDirection;
      varying float vSunfade;
      varying vec3 vBetaR;
      varying vec3 vBetaM;
      varying float vSunE;

      uniform float mieDirectionalG;
      uniform vec3 up;

      const vec3 cameraPos = vec3( 0.0, 0.0, 0.0 );

      // constants for atmospheric scattering
      const float pi = 3.141592653589793238462643383279502884197169;

      const float n = 1.0003; // refractive index of air
      const float N = 2.545E25; // number of molecules per unit volume for air at 288.15K and 1013mb (sea level -45 celsius)

      // optical length at zenith for molecules
      const float rayleighZenithLength = 8.4E3;
      const float mieZenithLength = 1.25E3;
      // 66 arc seconds -> degrees, and the cosine of that
      const float sunAngularDiameterCos = 0.999956676946448443553574619906976478926848692873900859324;

      // 3.0 / ( 16.0 * pi )
      const float THREE_OVER_SIXTEENPI = 0.05968310365946075;
      // 1.0 / ( 4.0 * pi )
      const float ONE_OVER_FOURPI = 0.07957747154594767;

      float rayleighPhase( float cosTheta ) {
        return THREE_OVER_SIXTEENPI * ( 1.0 + pow( cosTheta, 2.0 ) );
      }

      float hgPhase( float cosTheta, float g ) {
        float g2 = pow( g, 2.0 );
        float inverse = 1.0 / pow( 1.0 - 2.0 * g * cosTheta + g2, 1.5 );
        return ONE_OVER_FOURPI * ( ( 1.0 - g2 ) * inverse );
      }

      void main() {

        vec3 direction = normalize( vWorldPosition - cameraPos );

      // optical length
      // cutoff angle at 90 to avoid singularity in next formula.
        float zenithAngle = acos( max( 0.0, dot( up, direction ) ) );
        float inverse = 1.0 / ( cos( zenithAngle ) + 0.15 * pow( 93.885 - ( ( zenithAngle * 180.0 ) / pi ), -1.253 ) );
        float sR = rayleighZenithLength * inverse;
        float sM = mieZenithLength * inverse;

      // combined extinction factor
        vec3 Fex = exp( -( vBetaR * sR + vBetaM * sM ) );

      // in scattering
        float cosTheta = dot( direction, vSunDirection );

        float rPhase = rayleighPhase( cosTheta * 0.5 + 0.5 );
        vec3 betaRTheta = vBetaR * rPhase;

        float mPhase = hgPhase( cosTheta, mieDirectionalG );
        vec3 betaMTheta = vBetaM * mPhase;

        vec3 Lin = pow( vSunE * ( ( betaRTheta + betaMTheta ) / ( vBetaR + vBetaM ) ) * ( 1.0 - Fex ), vec3( 1.5 ) );
        Lin *= mix( vec3( 1.0 ), pow( vSunE * ( ( betaRTheta + betaMTheta ) / ( vBetaR + vBetaM ) ) * Fex, vec3( 1.0 / 2.0 ) ), clamp( pow( 1.0 - dot( up, vSunDirection ), 5.0 ), 0.0, 1.0 ) );

      // nightsky
        float theta = acos( direction.y ); // elevation --> y-axis, [-pi/2, pi/2]
        float phi = atan( direction.z, direction.x ); // azimuth --> x-axis [-pi/2, pi/2]
        vec2 uv = vec2( phi, theta ) / vec2( 2.0 * pi, pi ) + vec2( 0.5, 0.0 );
        vec3 L0 = vec3( 0.1 ) * Fex;

      // composition + solar disc
        float sundisk = smoothstep( sunAngularDiameterCos, sunAngularDiameterCos + 0.00002, cosTheta );
        L0 += ( vSunE * 19000.0 * Fex ) * sundisk;

        vec3 texColor = ( Lin + L0 ) * 0.04 + vec3( 0.0, 0.0003, 0.00075 );

        vec3 retColor = pow( texColor, vec3( 1.0 / ( 1.2 + ( 1.2 * vSunfade ) ) ) );

        gl_FragColor = vec4( retColor, 1.0 );

      #include <tonemapping_fragment>
      #include <${a>=154?"colorspace_fragment":"encodings_fragment"}>

      }
    `},t=new i.BKk({name:"SkyShader",fragmentShader:e.fragmentShader,vertexShader:e.vertexShader,uniforms:i.LlO.clone(e.uniforms),side:i.hsX,depthWrite:!1});class n extends i.eaF{constructor(){super(new i.iNn(1,1,1),t)}}return s(n,"SkyShader",e),s(n,"material",t),n})();function u(e,t,n=new i.Pq0){let r=Math.PI*(e-.5),o=2*Math.PI*(t-.5);return n.x=Math.cos(o),n.y=Math.sin(r),n.z=Math.sin(o),n}let f=o.forwardRef(({inclination:e=.6,azimuth:t=.1,distance:n=1e3,mieCoefficient:a=.005,mieDirectionalG:l=.8,rayleigh:s=.5,turbidity:f=10,sunPosition:d=u(e,t),...v},m)=>{let h=o.useMemo(()=>new i.Pq0().setScalar(n),[n]),[p]=o.useState(()=>new c);return o.createElement("primitive",(0,r.A)({object:p,ref:m,"material-uniforms-mieCoefficient-value":a,"material-uniforms-mieDirectionalG-value":l,"material-uniforms-rayleigh-value":s,"material-uniforms-sunPosition-value":d,"material-uniforms-turbidity-value":f,scale:h},v))})},8828:(e,t,n)=>{e.exports=n(3654)},8945:(e,t,n)=>{n.d(t,{A:()=>r});function r(){return(r=Object.assign?Object.assign.bind():function(e){for(var t=1;t<arguments.length;t++){var n=arguments[t];for(var r in n)({}).hasOwnProperty.call(n,r)&&(e[r]=n[r])}return e}).apply(null,arguments)}},9625:(e,t,n)=>{n.d(t,{A:()=>c});var r=n(2115),o=n(6595),i=n(5339),a=n(8587);class l extends i.BKk{constructor(){super({uniforms:{time:{value:0},fade:{value:1}},vertexShader:`
      uniform float time;
      attribute float size;
      varying vec3 vColor;
      void main() {
        vColor = color;
        vec4 mvPosition = modelViewMatrix * vec4(position, 0.5);
        gl_PointSize = size * (30.0 / -mvPosition.z) * (3.0 + sin(time + 100.0));
        gl_Position = projectionMatrix * mvPosition;
      }`,fragmentShader:`
      uniform sampler2D pointTexture;
      uniform float fade;
      varying vec3 vColor;
      void main() {
        float opacity = 1.0;
        if (fade == 1.0) {
          float d = distance(gl_PointCoord, vec2(0.5, 0.5));
          opacity = 1.0 / (1.0 + exp(16.0 * (d - 0.25)));
        }
        gl_FragColor = vec4(vColor, opacity);

        #include <tonemapping_fragment>
	      #include <${a.r>=154?"colorspace_fragment":"encodings_fragment"}>
      }`})}}let s=e=>new i.Pq0().setFromSpherical(new i.YHV(e,Math.acos(1-2*Math.random()),2*Math.random()*Math.PI)),c=r.forwardRef(({radius:e=100,depth:t=50,count:n=5e3,saturation:a=0,factor:c=4,fade:u=!1,speed:f=1},d)=>{let v=r.useRef(null),[m,h,p]=r.useMemo(()=>{let r=[],o=[],l=Array.from({length:n},()=>(.5+.5*Math.random())*c),u=new i.Q1f,f=e+t,d=t/n;for(let e=0;e<n;e++)f-=d*Math.random(),r.push(...s(f).toArray()),u.setHSL(e/n,a,.9),o.push(u.r,u.g,u.b);return[new Float32Array(r),new Float32Array(o),new Float32Array(l)]},[n,t,c,e,a]);(0,o.F)(e=>v.current&&(v.current.uniforms.time.value=e.clock.elapsedTime*f));let[g]=r.useState(()=>new l);return r.createElement("points",{ref:d},r.createElement("bufferGeometry",null,r.createElement("bufferAttribute",{attach:"attributes-position",args:[m,3]}),r.createElement("bufferAttribute",{attach:"attributes-color",args:[h,3]}),r.createElement("bufferAttribute",{attach:"attributes-size",args:[p,1]})),r.createElement("primitive",{ref:v,object:g,attach:"material",blending:i.EZo,"uniforms-fade-value":u,depthWrite:!1,transparent:!0,vertexColors:!0}))})},9914:(e,t,n)=>{e.exports=n(6451)}}]);