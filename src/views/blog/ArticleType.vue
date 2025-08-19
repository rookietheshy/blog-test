<template>
	<section>
		<!--工具条-->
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
		<el-table :data="tableDatas" v-loading="listLoading" @selection-change="handleSelectionChange"
			highlight-current-row style="width: 100%;">
			<!--多选框-->
			<el-table-column type="selection" width="55">
			</el-table-column>
			<el-table-column type="index" width="70" label="序号">
			</el-table-column>
			<el-table-column prop="typeName" label="文章类型名称" width="120">
			</el-table-column>
			<el-table-column prop="status" label="文章状态" width="120">
				<template scope="scope">
					<span v-if="scope.row.status == 0" style="color: red;">不可用</span>
					<span v-if="scope.row.status == 1" style="color: green;">可用</span>
				</template>
			</el-table-column>
			<el-table-column prop="createTime" label="添加时间" width="150">
			</el-table-column>
			<el-table-column prop="updateTime" label="修改时间" width="200">
			</el-table-column>
			<el-table-column prop="parent.typeName" label="上级Id" width="300" show-overflow-tooltip>
			</el-table-column>
			<el-table-column label="操作">
				<template scope="scope">
					<el-button size="small" @click="handleEdit(scope.row)">编辑</el-button>
					<el-button type="danger" size="small" @click="handleDel(scope.row)">删除</el-button>
				</template>
			</el-table-column>
		</el-table>
		<!--工具条-->
		<el-col :span="24" class="toolbar">
			<el-button type="danger" :disabled="this.sels.length === 0" @click="handlePatchDel">批量删除</el-button>
			<el-pagination @size-change="handleSizeChange" @current-change="handleCurrentChange"
				:current-page="currentPage" :page-sizes="[5, 10, 15]" :page-size="pageSize"
				layout="total, sizes, prev, pager, next, jumper" :total="totals" style="float:right;">
			</el-pagination>
		</el-col>

		<!--添加或修改界面-->
		<el-dialog :title="title" :visible.sync="saveFormVisible" :close-on-click-modal="false">
			<el-form :model="saveForm" label-width="80px" :rules="saveFormRules" ref="saveForm">
				<el-form-item label="文章类型" prop="typeName">
					<el-input v-model="saveForm.typeName" auto-complete="off"></el-input>
				</el-form-item>
				<el-form-item label="文章状态">
					<!-- <el-input v-model="saveForm.status" auto-complete="off"></el-input> -->
					<template>
						<el-radio v-model="saveForm.status" :label="0">不可用</el-radio>
						<el-radio v-model="saveForm.status" :label="1">可用</el-radio>
					</template>
				</el-form-item>
				<el-form-item label="上级Id" prop="parentId">
					<!-- <el-input v-model="saveForm.parentId" auto-complete="off"></el-input> -->
					<el-cascader v-model="saveForm.parentId"
					:options="options" :props="{ 
						checkStrictly: true,
						value: 'id',
						label: 'typeName',
						emitPath: false
					 }" clearable></el-cascader>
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
			options:[],//类型树集合
			title: '',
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
			saveFormVisible: false,
			saveForm: {
				id: null,
				typeName: '',
				status: 1,
				parentId: null,
			},

			//6.添加和修改校验规则-表单项校验
			saveFormRules: {
				typeName: [
					{ required: true, message: '请输入文章类型名称', trigger: 'blur' }
				]
			},

		}
	},
	methods: {
		//1.分页查询相关方法
		//1.1.获取列表数据
		getTableData() {
			this.listLoading = true;//正在加载中...

			let params = {
				"currentPage": this.currentPage,
				"pageSize": this.pageSize,
				"keyword": this.keyword
			};

			this.$http.post('/articleType', params).then((res) => {
				console.log(res);
				this.tableDatas = res.data.list;
				this.totals = res.data.total;
				this.listLoading = false;//关闭正在加载中...
			}).catch((res) => {
				this.$message.error("服务器忙,请稍后重试400/404");
			});
		},
		//1.2.选择第几页时触发
		handleCurrentChange(curentPage) {
			console.log(curentPage);
			this.currentPage = curentPage;
			this.getTableData();
		},
		//1.3.选择每页显示记录条数时触发
		handleSizeChange(pageSize) {
			console.log(pageSize);
			this.pageSize = pageSize;
			this.getTableData();
		},

		//2.高级查询相关方法
		keywordQuery() {
			this.currentPage = 1;//搜索每次从第一页开始,目的是为了拿到所有的搜索到的数据
			this.getTableData();
		},

		//3.删除相关方法
		handleDel(row) {
			console.log(row.id);
			this.$confirm('此操作将永久删除该文章类型, 是否继续?', '提示', {
				confirmButtonText: '确定',
				cancelButtonText: '取消',
				type: 'warning'
			}).then(() => {
				this.$http.delete("/articleType/" + row.id).then((res) => {
					if (res.data.success) {
						this.$message.success(res.data.msg);

						//重新查询表格数据
						this.getTableData();
					} else {
						this.$message.error(res.data.msg);
					}
				}).catch((res) => {
					this.$message.error("服务器忙,请稍后重试400/404");
				});
			}).catch(() => {
				this.$message({
					type: 'info',
					message: '已取消删除'
				});
			});
		},


		//4.批量删除相关方法
		//4.1.选项改变时触发
		handleSelectionChange(val) {
			console.log(val);//行数组,数组是每一个行对象,行对象里面有id
			this.sels = val.map((r) => r.id);
			console.log(this.sels);
		},
		//4.2.批量删除
		handlePatchDel() {
			this.$confirm('此操作将永久删除勾选的文章类型, 是否继续?', '提示', {
				confirmButtonText: '确定',
				cancelButtonText: '取消',
				type: 'warning'
			}).then(() => {
				this.$http.patch('/articleType', this.sels).then((res) => {
					if (res.data.success) {
						this.$message.success(res.data.msg);

						//重新查询表格数据
						this.currentPage = 1;
						this.getTableData();
					} else {
						this.$message.error(res.data.msg);
					}
				}).catch((res) => {
					this.$message.error("服务器忙,请稍后重试400/404");
				});
			}).catch(() => {
				this.$message({
					type: 'info',
					message: '已取消删除'
				});
			});
		},

		//5.添加和修改相关方法
		//5.1.点击添加弹出对话框
		handleAdd() {
			this.title = "新增";
			this.saveFormVisible = true;//弹出对话框
			this.saveForm = { status: 1 };//清空表单数据
			this.getTypeTree();//调用类型树
		},
		//5.2.点击修改弹出对话框
		handleEdit(row) {
			this.title = "编辑";
			this.saveFormVisible = true;//弹出对话框
			this.saveForm = Object.assign({}, row);//深拷贝
			this.saveForm.updateTime=null;
			this.getTypeTree();//调用类型树
		},
		//5.3.提交表单数据操作数据库
		saveSubmit() {
			this.$refs['saveForm'].validate((valid) => {
				if (valid) {
					console.log(this.saveForm.parentId);
					//如果parentId是一个空数组,[1],[1,3]
					// if(this.saveForm.parentId==null||this.saveForm.parentId.length==0){
					// 	this.saveForm.parentId=null;//没有勾选
					// }else if(this.saveForm.parentId.length){//如果数组有内容,取数组元素最后一个(元素)id给它赋值
					// 	this.saveForm.parentId=this.saveForm.parentId[this.saveForm.parentId.length-1];
					// }

					this.$http.put('/articleType', this.saveForm).then((res) => {
						if (res.data.success) {
							this.$message.success(res.data.msg);
							this.saveFormVisible = false;//关闭对话框

							//如果是增加,应该跳转到最后一页,优化
							if (this.saveForm.id == null) {
								this.totals = this.totals + 1;//多增加了一条记录

								this.currentPage = Math.ceil(this.totals / this.pageSize);//向上取整
							}

							//查询表格数据
							this.getTableData();
						} else {
							this.$message.error(res.data.msg);
						}
					}).catch((res) => {
						this.$message.error("服务器忙,请稍后重试400/404");
					});
				} else {
					this.$message.error("表单检验没通过,必填项没写");
					return false;
				}
			});
		},
		getTypeTree(){//得到类型树
			this.$http.get("/articleType/getTypeTree").then((res)=>{
				this.options=res.data.data;
			}).catch((res)=>{
				this.$message.error("服务器忙,请稍后重试400/404");
			});
		}
	},
	mounted() {
		this.getTableData();
	}
}

</script>

<style scoped></style>
