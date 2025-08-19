import Vue from 'vue'
import App from './App'
import ElementUI from 'element-ui'
import 'element-ui/lib/theme-chalk/index.css'
import VueRouter from 'vue-router'
import store from './vuex/store'
import Vuex from 'vuex'
import routes from './routes'
import 'font-awesome/css/font-awesome.min.css'
import axios from 'axios'
import '@/common/js/permission'

//配置axios的全局基本路径
axios.defaults.baseURL = 'http://localhost:8080';
//全局属性配置，在任意组件内可以使用this.$http获取axios对象
Vue.prototype.$http = axios

Vue.use(ElementUI)
Vue.use(VueRouter)
Vue.use(Vuex)

const router = new VueRouter({
  routes
})

// 添加请求拦截器
axios.interceptors.request.use(function (config) {
  // 在发送请求之前做些什么
  let token = localStorage.getItem("token");

  if (token) {
    config.headers['token'] = token;
  }

  return config;
}, function (error) {
  // 对请求错误做些什么
  return Promise.reject(error);
});

// 添加响应拦截器
axios.interceptors.response.use(function (response) {
  // 2xx 范围内的状态码都会触发该函数。
  // 对响应数据做点什么
  console.log("响应拦截器里面的响应对象的内容是:",response);
  if(response.data.success==false&&response.data.message=="toLogin"){
      localStorage.clear();//退出
      router.push('/login');
  }

  return response;
}, function (error) {
  // 超出 2xx 范围的状态码都会触发该函数。
  // 对响应错误做点什么
  return Promise.reject(error);
});

router.beforeEach((to, from, next) => {
  //
  if(to.path=="/login"){
      next();
  }else{
     let token = localStorage.getItem("token");
     
     if(token){
        next();
     }else{
        next('/login');
     }
  }
})

//处理页面刷新动态路由失效的问题
initIndexRouters();

function initIndexRouters() {
  if (!localStorage.menus) {
    return;
  }

  //防止重复配置路由：4就是main.js中已有的静态路由的个数
  if (router.options.routes.length > 4) {
    return;
  }

  let menus = localStorage.getItem('menus');
  menus = JSON.parse(menus);

  let tempRouters = [];

  menus.forEach(menu => {
    let indexRouter = {
      path: '/',
      iconCls: menu.icon,
      name: menu.name,
      component: resolve => require(['@/views/Home'], resolve),
      children: []
    }
    menu.children.forEach(cMenu => {
      let cr = {
        path: cMenu.url,
        name: cMenu.name,
        component: resolve => require(['@/views/' + cMenu.component], resolve)
      }
      indexRouter.children.push(cr)
    })
    tempRouters.push(indexRouter)
    router.options.routes.push(indexRouter)
  })
  //router路由对象,添加动态路由配置
  router.addRoutes(tempRouters);
}

new Vue({
  router,
  store,
  render: h => h(App) // index.html id为app的div标签下面使用<App/>和template: '<App/>',一样的效果
}).$mount('#app') // 和el: '#app'效果一样都是挂载在index.html id为app的div标签上面

