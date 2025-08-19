<template>
	<section>
		<!--工具条: 高级查询 + 新增-->
		<el-col :span="24" class="toolbar" style="padding-bottom: 0px;">
			<el-form :inline="true">
				<el-form-item>
					<el-input v-model="keyword" placeholder="关键字"></el-input>
				</el-form-item>
				<el-form-item>
					<el-button type="warning" v-on:click="keywordQuery">查询</el-button>
				</el-form-item>
				<el-form-item>
					<el-button type="primary" @click="handleAdd">新增</el-button>
				</el-form-item>
			</el-form>
		</el-col>

		<!--列表v-loading="listLoading"-->
		<!-- 
			:data="tableDatas"  : 表格数据
			v-loading="listLoading" : 加载框
			@selection-change="handleSelectionChange" : 选项改变时触发-批量删除时会用
			highlight-current-row : 当前行高亮
			style="width: 100%;
		 -->
		<el-table :data="tableDatas" v-loading="listLoading" @selection-change="handleSelectionChange" highlight-current-row
			style="width: 100%;">
			<!--多选框-->
			<el-table-column type="selection" width="55">
			</el-table-column>
			<el-table-column type="index" width="70" label="序号">
			</el-table-column>
			<el-table-column prop="name" label="菜单名称" width="150">
			</el-table-column>
			<el-table-column prop="component" label="菜单组件" width="200" show-overflow-tooltip>
			</el-table-column>
			<el-table-column prop="url" label="接口地址" width="120">
			</el-table-column>
			<el-table-column  label="菜单图标" width="100">
				<template scope="scope">
					<i :class="scope.row.icon"></i>
				</template>
			</el-table-column>
			<el-table-column prop="index" label="菜单索引" width="100">
			</el-table-column>
			<el-table-column prop="parentMenu.name" label="上级菜单" width="150" >
			</el-table-column>
			<el-table-column label="操作">
				<template scope="scope">
					<el-button size="small" @click="handleEdit(scope.row)">编辑</el-button>
					<el-button type="danger" size="small" @click="handleDel(scope.row)">删除</el-button>
				</template>
			</el-table-column>
		</el-table>
		<!--工具条: 批量删除 + 分页栏-->
		<el-col :span="24" class="toolbar">
			<el-button type="danger" :disabled="this.sels.length === 0" @click="handlePatchDel">批量删除</el-button>
			<!-- 
				@size-change="handleSizeChange"  : pageSize改变的时候会触发
				@current-change="handleCurrentChange" : 当前页改变时触发
				:current-page="currentPage" :当前页
				:page-sizes="[5, 10, 15]"  : pageSize选择框
				:page-size="pageSize" : 每页显示的条数
				layout="total, sizes, prev, pager, next, jumper" : 布局
				:total="totals" : 总条数
				style="float:right;" - 右边
			 -->
			<el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange" :current-page="currentPage"
				:page-sizes="[5, 10, 15]" :page-size="pageSize" layout="total, sizes, prev, pager, next, jumper"
				:total="totals" style="float:right;">
			</el-pagination>
		</el-col>

		<!--添加或修改界面-->
		<!-- 
			:visible.sync="saveFormVisible" : 控制当前对话框是否显示,默认不显示
			:close-on-click-modal="false" : 点击对话框外不关闭对话框

			:model="saveForm" : 表单对象
			label-width="80px" : 标签的宽度
			:rules="saveFormRules" : 表单项校验
			ref="saveForm" : 给表单取一个别名,到时可以通过这个别名定位当前表单做表单校验
		 -->
		<el-dialog :title="title" :visible.sync="saveFormVisible" :close-on-click-modal="false">
			<el-form :model="saveForm" label-width="80px" :rules="saveFormRules" ref="saveForm">
				<!--  
					如果当前表单项要做校验,必须写prop="menuName"
					如果不做校验,就不用写
				-->
				<el-form-item label="菜单名称" prop="name">
					<el-input v-model="saveForm.name" auto-complete="off"></el-input>
				</el-form-item>
				<el-form-item label="菜单组件" prop="component">
					<el-input v-model="saveForm.component" auto-complete="off"></el-input>
				</el-form-item>
				<el-form-item label="接口地址" prop="url">
					<el-input v-model="saveForm.url" auto-complete="off"></el-input>
				</el-form-item>
				<el-form-item label="菜单图标">
					<el-input v-model="saveForm.icon" auto-complete="off"></el-input>
				</el-form-item>
				<el-form-item label="菜单索引">
					<el-input-number v-model="saveForm.index" auto-complete="off"></el-input-number>
				</el-form-item>
				<el-form-item label="父级菜单">
					<el-cascader style="width: 300px" v-model="saveForm.parentId"
						:options="menuTree" 
						:props="{ 
							checkStrictly: true,
							label: 'name',
							value: 'id' 
						}" 
						clearable>
					</el-cascader>
				</el-form-item>
			</el-form>
			<div slot="footer" class="dialog-footer">
				<el-button @click.native="saveFormVisible = false">取消</el-button>
				<el-button type="primary" @click.native="saveSubmit">提交</el-button>
			</div>
		</el-dialog>
	</section>
</template>

<script>

export default {
	data() {
		return {
			//1.分页查询相关数据
			totals: 0,//总记录条数
			currentPage: 1,//当前页,要传递到后台的
			pageSize: 5, //每页显示多少条
			tableDatas: [], //当前页数据
			listLoading: false,

			//2.高级查询相关数据
			keyword: '',
			
			//3.删除相关数据

			//4.批量删除相关数据
			sels: [], //存储多选记录

			//5.添加和修改相关数据
			title:"",
			saveFormVisible: false,
			saveForm: {
				id: null,
				name: '',
				component: '',
				url: '',
				icon: '', //后端需要通过md5加密
				index: 1,
				parentId: null
			},
			
			//6.添加和修改校验规则-表单项校验
			saveFormRules: {
				name: [
					{ required: true, message: '请输入菜单名称', trigger: 'blur' }
				],
				component: [
					{ required: true, message: '请输入菜单组件', trigger: 'blur' }
				],
				url: [
					{ required: true, message: '请输入接口地址', trigger: 'blur' }
				]
			},
			//7.菜单树
			menuTree: []

		}
	},
	methods: {
		//1.分页查询相关方法
		//1.1.获取列表数据
		getTableData() {
			//组装请求参数
			let params = {
				"currentPage": this.currentPage,
				"pageSize": this.pageSize,
				"keyword": this.keyword
			}
			this.listLoading = true;
			this.$http.post("/menu", params).then(res => {
				this.tableDatas = res.data.list;//list和total来自于pageInfo
				this.totals = res.data.total;
				this.listLoading = false;
			}).catch(res => {
				this.$message.error("系统繁忙,请稍后重试");
				this.listLoading = false;
			})
		},
		//1.2.选择第几页时触发
		handleCurrentChange(currentPage) {
			this.currentPage = currentPage;
			this.getTableData();
		},
		//1.3.选择每页显示记录条数时触发
		handleSizeChange(pageSize) {
			this.pageSize = pageSize;
			this.getTableData();
		},

		//2.高级查询相关方法
		keywordQuery() {
			//高级查询的数据从第1页展示
			this.currentPage = 1;
			this.getTableData();
		},

		//3.删除相关方法
		handleDel(row) {
			this.$confirm('确定要删除当前数据吗?', '提示', {
				confirmButtonText: '确定',
				cancelButtonText: '取消',
				type: 'warning'
			}).then(() => { //点击确定走这里
				this.$http.delete("/menu/" + row.id).then(res => {
					if (res.data.success) {//删除数据成功
						this.$message.success(res.data.msg);
						//3.1针对当前页处理,获取到最后一页
						let tatalPage = Math.ceil(this.totals/this.pageSize);
						//3.2 判断：1.最后一页；2.最后一条数据；3.并且不是第一页
						if (
							this.currentPage==tatalPage
							&& (this.totals-1)%this.pageSize==0
							&& this.currentPage!=1
						){
						//3.3 设置当前页为上一页
						this.currentPage=this.currentPage-1;
						}
						//删除成功重新获取最新的数据
						this.getTableData();
					} else {
						this.$message.error("系统繁忙,请稍后重试-500");
					}
				}).catch(res => {
					this.$message.error("系统繁忙,请稍后重试-400,404");
				})
			})
		},


		//4.批量删除相关方法
		//4.1.选项改变时触发
		handleSelectionChange(val) { //val - 选中的对象组成的数组
			this.sels = val;
		},
		//4.2.批量删除
		handlePatchDel() {
			//快捷方式: map方法, map就是数组遍历方法 ,obj数组中的每一个元素[每个json对象] 
			var arr = this.sels.map(obj => obj.id);
			this.$confirm('确定要删除选中数据吗?', '提示', {
				confirmButtonText: '确定',
				cancelButtonText: '取消',
				type: 'warning'
			}).then(() => { //点击确定走这里
				this.$http.patch("/menu", arr).then(res => {
					if (res.data.success) {//删除数据成功
						this.$message.success("删除成功");
						this.currentPage=1;//默认返回首页
						//删除成功重新获取最新的数据
						this.getTableData();
					} else {
						this.$message.error("系统繁忙,请稍后重试-500");
					}
				}).catch(res => {
					this.$message.error("系统繁忙,请稍后重试-400,404");
				})
			})
		},

		//5.添加和修改相关方法
		//5.1.点击添加弹出对话框
		handleAdd() {
			//清空
			//this.saveForm = {};
			//重置
			this.saveForm = {}
			this.title="新增";
			this.getMenuTree(-1);
			this.saveFormVisible = true;
		},
		//5.2.点击修改弹出对话框
		handleEdit(row) {
			//使用拷贝将 row当前行对象  拷贝给一个新对象。防止修改新的数据会影响列表数据
			this.saveForm = Object.assign({}, row);
			this.title="编辑";
			this.getMenuTree(row.id);
			//显示对话框
			this.saveFormVisible = true;
		},
		//5.3.提交表单数据操作数据库
		saveSubmit() {
			//对表单 [saveForm]进行校验, 所有表达项校验成功返回true,只要有一个表达项校验未通过,都返回fasle
			this.$refs.saveForm.validate((valid) => {
				if (valid) {

					//parentId[Long]可能得值: null,[1],[1,3],[],1 - 后端用Long接收不处理就会报400,因为Long 无法接收数组
					let temp = this.saveForm.parentId;
					if(temp == null || temp.length==0){
						this.saveForm.parentId = null;
					}else if(temp.length){
						this.saveForm.parentId = temp[temp.length-1];
					}

					this.$http.put("/menu", this.saveForm).then(res => {
						if (res.data.success) {//操作数据成功
							this.$message.success("操作成功");
							//如果是新增后需要总条数+1 并且是新增业务
							//【新增】我们希望跳转到最后一页,是否需要增加一页
							if(this.saveForm.id==null){//【新增】  最后一页了
								//总条数改变事件，重新算总页数
								this.totals=this.totals+1;
								this.currentPage=Math.ceil(this.totals/this.pageSize);
							}
							//如果不修改页码，默认就是当前页，【修改】是要在当前页
							//重新获取列表数据
							this.getTableData();
						} else {
							this.$message.error("系统繁忙,请稍后重试-500");
						}
						//关闭对话框
						this.saveFormVisible = false;
					}).catch(res => {
						this.$message.error("系统繁忙,请稍后重试-400,404");
						this.saveFormVisible = false;
					})
				} else {
					this.$message.error("校验未通过");
				}
			});
		},

		//查询菜单数
		getMenuTree(id){
			this.$http.get("/menu/menuTree/"+id).then(res=>{
				this.menuTree = res.data;
			})
		}

	},
	mounted() {
		this.getTableData();
	}
}

</script>

<style scoped></style>
