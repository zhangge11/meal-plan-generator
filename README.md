# Meal Planner Generator

一个面向备考场景的离线每日 / 每周食谱生成器。项目不需要安装，也不依赖服务器，直接打开 `index.html` 即可使用。

## 功能

- 生成今日或一周四餐计划，并按人数自动换算食材用量
- 中式省时、地中海风格、中式与地中海混合三种模式
- 40 道内置菜式，每个餐位至少 8 道地中海风格候选
- 每餐显示两个备选方案，并支持“换一道”即时替换
- 根据做饭时间、预算、学习强度、厨具、库存和忌口筛选
- 七天总览、前后日期切换、分组购物清单和备餐任务
- 设置保存在浏览器本机，支持离线使用、复制和打印

## 使用方法

1. 下载或克隆项目。
2. 双击打开 `index.html`。
3. 选择人数、做饭时间、饮食风格、预算和已有食材。
4. 选择“今天”或“一周”，点击“生成食谱”。
5. 不喜欢某一餐时，点击对应餐卡上的“换一道”。

## 地中海风格

地中海模式优先安排蔬菜、全谷物、豆类、鱼类、坚果和适量禽蛋奶。它是便于日常执行的中式适配版本，不要求购买全部进口食材，也不将饮酒作为饮食要求。

## 数据与隐私

本项目是单文件静态网页，不会上传饮食设置。人数、偏好和库存仅通过浏览器本地存储保存在当前设备。

## 开源项目参考

交互和功能思路参考了：

- [Mealie](https://github.com/mealie-recipes/mealie)
- [Tandoor Recipes](https://github.com/TandoorRecipes/recipes)
- [KitchenOwl](https://github.com/TomBursch/kitchenowl)
- [groceri.es](https://github.com/juriansluiman/groceri.es)
- [CookCLI](https://github.com/cooklang/CookCLI)

## 说明

食材用量为日常估算值，不替代医生或注册营养师针对疾病、过敏、孕期等情况给出的个体化建议。
