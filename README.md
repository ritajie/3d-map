# 卫星图三维漫游

把两张俯视图做成可以旋转、平移和缩放的微缩场景。对应的卫星图片以 WebP 格式保存，在点「原图」时加载。

- [集镇地图](https://3d-map-021e62.gitlab.io/town/) 包括沿街集市、池塘、校园操场、田间公路和住宅区。
- [村落地图](https://3d-map-021e62.gitlab.io/village/) 包括村庄、田地、林地和温室。

## 操作

用鼠标左键拖动旋转，右键或 Shift 加左键拖动平移，滚轮缩放，双击靠近。按 R 回到初始视角。触屏支持单指旋转、双指平移和缩放。

左上角可以选择取景点或切换地图。右上角可以切换三维、俯视和卫星原图。俯视和原图共用一个缩放比例和中心点，便于比对。

## 本地运行

使用 Node.js 22 或更新版本，不用安装 npm 依赖。

```sh
node build.mjs --offline
```

直接打开 offline/town-3d.html 或 offline/village-3d.html 即可。保留两个文件在同一个目录能互相跳转。静态网站生成在 public/，可以用以下命令在本机预览。

```sh
python3 -m http.server 8771 --bind 127.0.0.1 --directory public
```

## 修改模型

- src/shared 存放渲染、基础建筑、植被和交互逻辑。
- src/village 和 src/town 分别存放两张图的取景点、建筑位置、路网和地形。
- layout.js 每栋房屋依次记录中心横坐标、纵坐标、屋脊长度、进深、顺时针角度和屋顶类型。坐标从图片左上角算起，村落采用 1690 × 1059，集镇采用 4449 × 2240。
- 建筑和水岸按图手绘。高度、立面、树木、车辆和图片外的环境为示意，无法作为测绘数据使用。

## 发布

GitHub 保存源码，GitLab 项目的默认分支触发 .gitlab-ci.yml 构建并发布 public/。两个仓库使用各自的远端，单独推送 GitHub 不会触发 GitLab Pages。

```sh
git remote add gitlab git@gitlab.com:luzhiyuan.deer/3d-map.git
git push origin main
git push gitlab main
```

已添加 gitlab 远端时可跳过第一行。Three.js r143 的 MIT 许可见 vendor/three-LICENSE。
