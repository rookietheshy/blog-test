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
			<el-table-column prop="articleName" label="文章名称" width="120">
			</el-table-column>
			<el-table-column prop="articleTag" label="文章标签" width="120">
			</el-table-column>
			<el-table-column prop="articlePic" label="文章封面" width="120">
				<template scope="scope">
					<img :src="scope.row.articlePic" alt="..." height="80px">
				</template>
			</el-table-column>
			<el-table-column prop="at.typeName" label="文章类型" width="120">
			</el-table-column>
			<el-table-column prop="articleState" label="文章状态" width="120">
				<template scope="scope">
					<span v-if="scope.row.articleState == 0" style="color: red;">草稿</span>
					<span v-if="scope.row.articleState == 1" style="color: green;">发布</span>
					<span v-if="scope.row.articleState == 2" style="color: blue;">弃用</span>
				</template>
			</el-table-column>
			<el-table-column prop="topState" label="是否置顶" width="120">
				<template scope="scope">
					<span v-if="scope.row.topState == 0" style="color: red;">不置顶</span>
					<span v-if="scope.row.topState == 1" style="color: green;">置顶</span>
				</template>
			</el-table-column>
			<el-table-column prop="user.realName" label="作者ID" width="120">
			</el-table-column>
			<el-table-column prop="articleReadCount" label="阅读量" width="120">
			</el-table-column>
			<el-table-column prop="articleStarNum" label="点赞数" width="120">
			</el-table-column>
			<el-table-column prop="articleCommentNum" label="评论数" width="120">
			</el-table-column>
			<el-table-column prop="createTime" label="发布时间" width="150">
			</el-table-column>
			<el-table-column prop="updateTime" label="修改时间" width="200">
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
				<el-form-item label="文章名字" prop="articleName">
					<el-input v-model="saveForm.articleName" auto-complete="off"></el-input>
				</el-form-item>
				<el-form-item label="文章封面" prop="articlePic">
					<el-upload class="upload-demo" action="http://localhost:8080/minio" :on-preview="handlePreview"
						:on-remove="handleRemove" :on-success="handleSuccess" :file-list="fileList" list-type="picture">
						<el-button size="small" type="primary">点击上传</el-button>
						<div slot="tip" class="el-upload__tip">只能上传jpg/png文件，且不超过500kb</div>
					</el-upload>
				</el-form-item>
				<el-form-item label="文章标签" prop="articleTag">
					<el-input v-model="saveForm.articleTag" auto-complete="off"></el-input>
				</el-form-item>
				<el-form-item label="文章类型" prop="articleType">
					<!-- <el-input v-model="saveForm.parentId" auto-complete="off"></el-input> -->
					<el-cascader v-model="saveForm.articleType" :options="options" :props="{
						checkStrictly: true,
						value: 'id',
						label: 'typeName',
						emitPath: false
					}" clearable></el-cascader>
				</el-form-item>
				<el-form-item label="文章状态">
					<template>
						<el-radio v-model="saveForm.articleState" :label="0">草稿</el-radio>
						<el-radio v-model="saveForm.articleState" :label="1">发布</el-radio>
						<el-radio v-model="saveForm.articleState" :label="2">弃用</el-radio>
					</template>
				</el-form-item>
				<el-form-item label="是否置顶">
					<template>
						<el-radio v-model="saveForm.topState" :label="0">不置顶</el-radio>
						<el-radio v-model="saveForm.topState" :label="1">置顶</el-radio>
					</template>
				</el-form-item>
				<el-form-item label="文章简介" prop="articleRemark">
					<el-input v-model="saveForm.articleRemark" auto-complete="off"></el-input>
				</el-form-item>
				<el-form-item label="文章内容" prop="articleContent">
					<div class="edit_container">
						<quill-editor v-model="saveForm.articleContent" :options="quillOption"
							@ready="onEditorReady($event)">
						</quill-editor>
					</div>
				</el-form-item>
			</el-form>
			<div slot="footer" class="dialog-footer">
				<el-button @click.native="_cancel">取消</el-button>
				<el-button type="primary" @click.native="saveSubmit">提交</el-button>
			</div>
		</el-dialog>
	</section>
</template>

<script>
//引入Vue的ueditor的资源
import { quillEditor } from "vue-quill-editor"; //调用编辑器
import 'quill/dist/quill.core.css';
import 'quill/dist/quill.snow.css';
import 'quill/dist/quill.bubble.css';
import quillConfig from '../../common/js/quill-config'
// 工具栏配置
const toolbarOptions = [
	["bold", "italic", "underline", "strike"], // 加粗 斜体 下划线 删除线 -----['bold', 'italic', 'underline', 'strike']
	["blockquote", "code-block"], // 引用  代码块-----['blockquote', 'code-block']
	[{ header: 1 }, { header: 2 }], // 1、2 级标题-----[{ header: 1 }, { header: 2 }]
	[{ list: "ordered" }, { list: "bullet" }], // 有序、无序列表-----[{ list: 'ordered' }, { list: 'bullet' }]
	[{ script: "sub" }, { script: "super" }], // 上标/下标-----[{ script: 'sub' }, { script: 'super' }]
	[{ indent: "-1" }, { indent: "+1" }], // 缩进-----[{ indent: '-1' }, { indent: '+1' }]
	[{ direction: "rtl" }], // 文本方向-----[{'direction': 'rtl'}]
	[{ size: ["small", false, "large", "huge"] }], // 字体大小-----[{ size: ['small', false, 'large', 'huge'] }]
	[{ header: [1, 2, 3, 4, 5, 6, false] }], // 标题-----[{ header: [1, 2, 3, 4, 5, 6, false] }]
	[{ color: [] }, { background: [] }], // 字体颜色、字体背景颜色-----[{ color: [] }, { background: [] }]
	[{ font: [] }], // 字体种类-----[{ font: [] }]
	[{ align: [] }], // 对齐方式-----[{ align: [] }]
	["clean"], // 清除文本格式-----['clean']
	["image", "link"] // 链接、图片、视频-----['link', 'image', 'video']
];
export default {
	components: {
		quillEditor
	},
	data() {
		return {
			uploadFile: null,
			quillOption: quillConfig,
			fileList: [],//文件列表
			//富文本编辑器配置
			editorOption: {
				modules: {
					//工具栏定义的
					toolbar: toolbarOptions
				},
				//主题
				theme: "snow",
				placeholder: "请开始书写您的博客内容..."
			},
			options: [],//类型树集合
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
				articlePic: null,
				articleName: null,
				articleTag: null,
				articleType: null,
				articleState: null,
				topState: null,
				publishId: null,
				createTime: null,
				//updateTime: null,
				articleReadCount: null,
				articleStarNum: null,
				articleCommentNum: null,
				articleRemark: null,
				articleContent: null
			},

			//6.添加和修改校验规则-表单项校验
			saveFormRules: {
				articleName: [
					{ required: true, message: '请输入文章名称', trigger: 'blur' }
				],
				articleRemark: [
					{ required: true, message: '请输入文章简介', trigger: 'blur' }
				],
				articleContent: [
					{ required: true, message: '请输入文章内容', trigger: 'blur' }
				]
			},

		}
	},
	methods: {
		handleSuccess(response, file, fileList) {
			console.log("响应的对象是:", response);
			console.log("file是:", file);
			console.log("文件列表是:", fileList);
			//保存图片完整访问地址到表单对象,存储到数据库
			//http://localhost:9000/testbucket/my.png
			this.saveForm.articlePic = "http://localhost:9000/testbucket/" + response.data;
			this.uploadFile = response.data;
		},
		handleRemove(file, fileList) {
			var flag = confirm("您确定要删除吗,如果确定将删除现在的图片并且点击取消也无法还原,需要你再上传图片并且提交才能修改封面图片");
			if (flag) {
				console.log("删除图文时:", file);
				//如果是刚上传的文件,file有响应对象,不是刚上传的没有file.url
				let fileName = null;

				if (file.response) {
					fileName = file.response.data;

					console.log("删除文件名:", fileName);
					this.$http.delete('/minio/' + fileName).then((res) => {
						if (res.data.success) {
							this.$message.success("删除成功");
							this.fileList = [];//清空文件列表
							this.saveForm.articlePic = null;//清空表单绑定封面图片插入到数据库进行修改为null
						} else {
							this.$message.error("删除失败");
						}
					}).catch((res) => {
						this.$message.error("服务器忙,请稍后重试400/404");
					});
				} else {
					fileName = file.url.substring(file.url.lastIndexOf("/") + 1);

					console.log("删除文件名:", fileName);
					this.$http.delete('/minio/' + fileName).then((res) => {
						if (res.data.success) {
							this.$message.success("删除成功");
							this.fileList = [];//清空文件列表
							this.saveForm.articlePic = null;//清空表单绑定封面图片插入到数据库进行修改为null

							this.$http.put('/article', this.saveForm).then((res) => {
								if (res.data.success) {
									this.$message.success(res.data.msg);
								} else {
									this.$message.error(res.data.msg);
								}
							}).catch((res) => {
								this.$message.error("服务器忙,请稍后重试400/404");
							});
						} else {
							this.$message.error("删除失败");
						}
					}).catch((res) => {
						this.$message.error("服务器忙,请稍后重试400/404");
					});
				}
			} else {
				this.fileList = [];//清空上一次缓存
				if (this.saveForm.articlePic) {
					this.fileList.push({ url: this.saveForm.articlePic });
				}
			}
		},
		handlePreview(file) {
			console.log(file);
		},
		onEditorReady(editor) {
			//当富文本编辑框初始化好执行
			console.log('富文本编辑框初始化---------完成');
		},
		//1.分页查询相关方法
		//1.1.获取列表数据
		getTableData() {
			this.listLoading = true;//正在加载中...

			let params = {
				"currentPage": this.currentPage,
				"pageSize": this.pageSize,
				"keyword": this.keyword
			};

			this.$http.post('/article', params).then((res) => {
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
				this.$http.delete("/article/" + row.id).then((res) => {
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
				this.$http.patch('/article', this.sels).then((res) => {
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
			this.saveForm = { articleState: 0, topState: 0 };//清空表单数据
			this.getTypeTree();//调用类型树
			this.fileList = [];//清空上一次缓存
		},
		//5.2.点击修改弹出对话框
		handleEdit(row) {
			this.title = "编辑";
			this.saveFormVisible = true;//弹出对话框
			this.saveForm = Object.assign({}, row);//深拷贝
			this.saveForm.updateTime = null;//这里最好后端做,前端不要做!
			this.getTypeTree();//调用类型树

			this.fileList = [];//清空上一次缓存
			if (this.saveForm.articlePic) {
				this.fileList.push({ url: row.articlePic });
			}
		},
		//5.3.提交表单数据操作数据库
		saveSubmit() {
			this.$refs['saveForm'].validate((valid) => {
				if (valid) {
					//console.log(this.saveForm.parentId);
					//如果parentId是一个空数组,[1],[1,3]
					// if(this.saveForm.parentId==null||this.saveForm.parentId.length==0){
					// 	this.saveForm.parentId=null;//没有勾选
					// }else if(this.saveForm.parentId.length){//如果数组有内容,取数组元素最后一个(元素)id给它赋值
					// 	this.saveForm.parentId=this.saveForm.parentId[this.saveForm.parentId.length-1];
					// }

					this.$http.put('/article', this.saveForm).then((res) => {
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
		getTypeTree() {//得到类型树
			this.$http.get("/articleType/getTypeTree").then((res) => {
				this.options = res.data.data;
			}).catch((res) => {
				this.$message.error("服务器忙,请稍后重试400/404");
			});
		},
		_cancel() {
			alert("你点击了取消");
			console.log("取消图片内容是:", this.uploadFile);
			this.saveFormVisible = false;
			if (this.uploadFile) {
				//http://localhost:8080/article/getByFileName/1750770421678.png
				this.$http.get('/article/getByFileName/' + this.uploadFile).then((res) => {
					if (!res.data) {
						this.$http.delete('/minio/' + this.uploadFile).then((res) => {
							if (res.data.success) {
								this.$message.success("删除成功");
								this.fileList = [];//清空文件列表
								this.saveForm.articlePic = null;//清空表单绑定封面图片插入到数据库进行修改为null

								//
								this.uploadFile = null;//重置为null
							} else {
								this.$message.error("删除失败");
							}
						}).catch((res) => {
							this.$message.error("服务器忙,请稍后重试400/404");
						});
					}
				}).catch((res) => {
					this.$message.error("服务器忙,请稍后重试400/404");
				});
			}

			//如果是增加,应该跳转到最后一页,优化
			if (this.saveForm.id == null) {
				this.totals = this.totals + 1;//多增加了一条记录

				this.currentPage = Math.ceil(this.totals / this.pageSize);//向上取整
			}

			//查询表格数据
			this.getTableData();
		}
	},
	mounted() {
		this.getTableData();
	}
}

</script>

<style scoped></style>
