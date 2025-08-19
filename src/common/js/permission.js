import Vue from 'vue';

// 注册一个全局自定义指令 `v-focus`
Vue.directive('permission', {
  // 当被绑定的元素插入到 DOM 中时……
  inserted: function (el, binding, vnode) {
    //
    let value = binding.value;

    let permissionStr = localStorage.getItem("permissions");
    if(permissionStr){
        let arr = JSON.parse(permissionStr);
        if(arr.join(",").indexOf(value)==-1){
            el.parentNode.removeChild(el);
        }
    }
  }
})
