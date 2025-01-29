import{r as c,P as ie,c as V,f as S,D as y,p as se,e as L,I as ce,i as ue}from"./app-DfRVSzcg.js";import{C as pe,a as fe,b as ye,m as ve,c as de,d as me,f as be,h as ge,P as he,E as Oe,R as Pe}from"./ripple.esm-CTWjmbTI.js";import{C as Ee,T as xe}from"./index.esm-CJIrlDGU.js";import{O as j}from"./overlayservice.esm-BTpmvr9e.js";function R(){return R=Object.assign?Object.assign.bind():function(e){for(var n=1;n<arguments.length;n++){var t=arguments[n];for(var r in t)Object.prototype.hasOwnProperty.call(t,r)&&(e[r]=t[r])}return e},R.apply(this,arguments)}function w(e){"@babel/helpers - typeof";return w=typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"?function(n){return typeof n}:function(n){return n&&typeof Symbol=="function"&&n.constructor===Symbol&&n!==Symbol.prototype?"symbol":typeof n},w(e)}function Ce(e,n){if(w(e)!=="object"||e===null)return e;var t=e[Symbol.toPrimitive];if(t!==void 0){var r=t.call(e,n||"default");if(w(r)!=="object")return r;throw new TypeError("@@toPrimitive must return a primitive value.")}return(n==="string"?String:Number)(e)}function Se(e){var n=Ce(e,"string");return w(n)==="symbol"?n:String(n)}function we(e,n,t){return n=Se(n),n in e?Object.defineProperty(e,n,{value:t,enumerable:!0,configurable:!0,writable:!0}):e[n]=t,e}function Ie(e){if(Array.isArray(e))return e}function ke(e,n){var t=e==null?null:typeof Symbol<"u"&&e[Symbol.iterator]||e["@@iterator"];if(t!=null){var r,o,I,b,u=[],g=!0,v=!1;try{if(I=(t=t.call(e)).next,n!==0)for(;!(g=(r=I.call(t)).done)&&(u.push(r.value),u.length!==n);g=!0);}catch(d){v=!0,o=d}finally{try{if(!g&&t.return!=null&&(b=t.return(),Object(b)!==b))return}finally{if(v)throw o}}return u}}function Y(e,n){(n==null||n>e.length)&&(n=e.length);for(var t=0,r=new Array(n);t<n;t++)r[t]=e[t];return r}function _e(e,n){if(e){if(typeof e=="string")return Y(e,n);var t=Object.prototype.toString.call(e).slice(8,-1);if(t==="Object"&&e.constructor&&(t=e.constructor.name),t==="Map"||t==="Set")return Array.from(e);if(t==="Arguments"||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t))return Y(e,n)}}function je(){throw new TypeError(`Invalid attempt to destructure non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}function K(e,n){return Ie(e)||ke(e,n)||_e(e,n)||je()}var Re={root:function(n){n.props;var t=n.context;return V("p-overlaypanel p-component",{"p-input-filled":t&&t.inputStyle==="filled"||S.inputStyle==="filled","p-ripple-disabled":t&&t.ripple===!1||S.ripple===!1})},closeIcon:"p-overlaypanel-close-icon",closeButton:"p-overlaypanel-close p-link",content:"p-overlaypanel-content",transition:"p-overlaypanel"},Te=`
@layer primereact {
    .p-overlaypanel {
        position: absolute;
        margin-top: 10px;
        /* Github #3122: Prevent animation flickering  */
        top: -9999px;
        left: -9999px;
    }
    
    .p-overlaypanel-flipped {
        margin-top: -10px;
        margin-bottom: 10px;
    }
    
    .p-overlaypanel-close {
        display: flex;
        justify-content: center;
        align-items: center;
        overflow: hidden;
        position: relative;
    }
    
    /* Animation */
    .p-overlaypanel-enter {
        opacity: 0;
        transform: scaleY(0.8);
    }
    
    .p-overlaypanel-enter-active {
        opacity: 1;
        transform: scaleY(1);
        transition: transform .12s cubic-bezier(0, 0, 0.2, 1), opacity .12s cubic-bezier(0, 0, 0.2, 1);
    }
    
    .p-overlaypanel-enter-done {
        transform: none;
    }
    
    .p-overlaypanel-exit {
        opacity: 1;
    }
    
    .p-overlaypanel-exit-active {
        opacity: 0;
        transition: opacity .1s linear;
    }
    
    .p-overlaypanel:after, .p-overlaypanel:before {
        bottom: 100%;
        left: calc(var(--overlayArrowLeft, 0) + 1.25rem);
        content: " ";
        height: 0;
        width: 0;
        position: absolute;
        pointer-events: none;
    }
    
    .p-overlaypanel:after {
        border-width: 8px;
        margin-left: -8px;
    }
    
    .p-overlaypanel:before {
        border-width: 10px;
        margin-left: -10px;
    }
    
    .p-overlaypanel-flipped:after, .p-overlaypanel-flipped:before {
        bottom: auto;
        top: 100%;
    }
    
    .p-overlaypanel.p-overlaypanel-flipped:after {
        border-bottom-color: transparent;
    }
    
    .p-overlaypanel.p-overlaypanel-flipped:before {
        border-bottom-color: transparent
    }
}
`,C=pe.extend({defaultProps:{__TYPE:"OverlayPanel",id:null,dismissable:!0,showCloseIcon:!1,closeIcon:null,style:null,className:null,appendTo:null,breakpoints:null,ariaCloseLabel:null,transitionOptions:null,onShow:null,onHide:null,children:void 0,closeOnEscape:!0},css:{classes:Re,styles:Te}});function M(e,n){var t=Object.keys(e);if(Object.getOwnPropertySymbols){var r=Object.getOwnPropertySymbols(e);n&&(r=r.filter(function(o){return Object.getOwnPropertyDescriptor(e,o).enumerable})),t.push.apply(t,r)}return t}function Ae(e){for(var n=1;n<arguments.length;n++){var t=arguments[n]!=null?arguments[n]:{};n%2?M(Object(t),!0).forEach(function(r){we(e,r,t[r])}):Object.getOwnPropertyDescriptors?Object.defineProperties(e,Object.getOwnPropertyDescriptors(t)):M(Object(t)).forEach(function(r){Object.defineProperty(e,r,Object.getOwnPropertyDescriptor(t,r))})}return e}var Ne=c.forwardRef(function(e,n){var t=fe(),r=c.useContext(ie),o=C.getProps(e,r),I=c.useState(!1),b=K(I,2),u=b[0],g=b[1],v=C.setMetaData({props:o,state:{visible:u}}),d=v.ptm,h=v.cx;v.sx;var T=v.isUnstyled;ye(C.css.styles,T,{name:"overlaypanel"});var A=c.useRef(""),l=c.useRef(null),p=c.useRef(null),O=c.useRef(!1),P=c.useRef(null),m=c.useRef(null),$=ve({target:p,overlay:l,listener:function(a,i){var f=i.type,x=i.valid;if(x)switch(f){case"outside":o.dismissable&&!O.current&&E();break;case"resize":case"scroll":case"orientationchange":k();break}O.current=!1},when:u}),D=K($,2),G=D[0],Z=D[1],B=u&&o.closeOnEscape,H=de("overlay-panel",B);me({callback:function(){E()},when:B&&H,priority:[Oe.OVERLAY_PANEL,H]});var q=function(a){return l&&l.current&&!(l.current.isSameNode(a)||l.current.contains(a))},J=function(a,i){return p.current!=null&&p.current!==(i||a.currentTarget||a.target)},W=function(a){E(),a.preventDefault()},X=function(a){O.current=!0,j.emit("overlay-click",{originalEvent:a,target:p.current})},U=function(){O.current=!0},F=function(a,i){u?(E(),J(a,i)&&(p.current=i||a.currentTarget||a.target,setTimeout(function(){N(a,p.current)},200))):N(a,i)},N=function(a,i){p.current=i||a.currentTarget||a.target,u?k():(g(!0),m.current=function(f){!q(f.target)&&(O.current=!0)},j.on("overlay-click",m.current))},E=function(){g(!1),j.off("overlay-click",m.current),m.current=null},Q=function(){l.current.setAttribute(A.current,""),L.set("overlay",l.current,r&&r.autoZIndex||S.autoZIndex,r&&r.zIndex.overlay||S.zIndex.overlay),y.addStyles(l.current,{position:"absolute",top:"0",left:"0"}),k()},ee=function(){G(),o.onShow&&o.onShow()},ne=function(){Z()},te=function(){L.clear(l.current),o.onHide&&o.onHide()},k=function(){if(p.current&&l.current){y.absolutePosition(l.current,p.current);var a=y.getOffset(l.current),i=y.getOffset(p.current),f=0;a.left<i.left&&(f=i.left-a.left),l.current.style.setProperty("--overlayArrowLeft","".concat(f,"px")),a.top<i.top?(l.current.setAttribute("data-p-overlaypanel-flipped","true"),T&&y.addClass(l.current,"p-overlaypanel-flipped")):(l.current.setAttribute("data-p-overlaypanel-flipped","false"),T&&y.removeClass(l.current,"p-overlaypanel-flipped"))}},re=function(){if(!P.current){P.current=y.createInlineStyle(r&&r.nonce||S.nonce,r&&r.styleContainer);var a="";for(var i in o.breakpoints)a=a+`
                    @media screen and (max-width: `.concat(i,`) {
                        .p-overlaypanel[`).concat(A.current,`] {
                            width: `).concat(o.breakpoints[i],`;
                        }
                    }
                `);P.current.innerHTML=a}};be(function(){A.current=se(),o.breakpoints&&re()}),ge(function(){P.current=y.removeInlineStyle(P.current),m.current&&(j.off("overlay-click",m.current),m.current=null),L.clear(l.current)}),c.useImperativeHandle(n,function(){return{props:o,toggle:F,show:N,hide:E,align:k,isVisible:function(){return u},getElement:function(){return l.current}}});var ae=function(){var a=t({className:h("closeIcon"),"aria-hidden":!0},d("closeIcon")),i=o.closeIcon||c.createElement(xe,a),f=ce.getJSXIcon(i,Ae({},a),{props:o}),x=t({type:"button",className:h("closeButton"),onClick:function(_){return W(_)},"aria-label":o.ariaCloseLabel||ue("close")},d("closeButton"));return o.showCloseIcon?c.createElement("button",x,f,c.createElement(Pe,null)):null},oe=function(){var a=ae(),i=t({id:o.id,className:V(o.className,h("root",{context:r})),style:o.style,onClick:function(_){return X(_)}},C.getOtherProps(o),d("root")),f=t({className:h("content"),onClick:function(_){return U()},onMouseDown:U},C.getOtherProps(o),d("content")),x=t({classNames:h("transition"),in:u,timeout:{enter:120,exit:100},options:o.transitionOptions,unmountOnExit:!0,onEnter:Q,onEntered:ee,onExit:ne,onExited:te},d("transition"));return c.createElement(Ee,R({nodeRef:l},x),c.createElement("div",R({ref:l},i),c.createElement("div",f,o.children),a))},le=oe();return c.createElement(he,{element:le,appendTo:o.appendTo})});Ne.displayName="OverlayPanel";export{Ne as O};
