# 交互式 AI 学习工具

## 物理研习室 · v1.0 本地原型

使用 Node.js 22 在项目根目录运行 `node dev-center/server.js`，打开[学生首页](http://127.0.0.1:4179/preview/index.html)、[教师收件箱](http://127.0.0.1:4181/)和[开发中心](http://127.0.0.1:4179/)。本机单学生使用，默认不开放公网。照片、原卷与改编练习记录存放在当前用户目录的 `.interactive-learning`，请勿提交。临时手机入口仅供可信局域网，传输未加密。

`git clone --branch v1.0 --single-branch git@github.com:Linshuijing/interactive-learning.git` 可恢复第一版。无需原卷缓存也可以使用知识文库、实验及自带题拍照。原卷功能需要按文末指引另行准备缓存，缓存缺失时测试会跳过依赖题面的检查。此版未将作业、提示及延后复查串联，技术检查不代表教学效果已验证。

### 基础练习

打开 [index.html](index.html) 使用学习首页、山东题库、分步训练与复习记录。无需安装依赖。默认数据来自 catalog.js 的原创练习与研究表索引。按[整理说明](docs/question-bank.md)准备 [template.json](template.json) 同结构文件，在山东题库导入。练习记录只保存在当前浏览器，实验室独立记录。

运行 node --test 验收。更新研究表后执行 node make-index.js。木箱实验源入口为 lab.html，执行 node bundle.js 可重建单独实验页。

## 本地原型 · 力、运动与功

直接用浏览器打开 [demo.html](demo.html)，无需联网或启动服务。练习记录只保留在当前页面内，可在刷新前从“练习记录”导出 JSON。页面不上传数据。

1. **自由探索**。初始演示在 2.50 s 松手。拖动播放条，核对木箱在 5 m 处松手、约 5.67 m 处停止。调节拉力后，轨迹从当前时刻重新计算。
2. **双轨对照**。先填写预测和依据，再观察同一时钟下的运动。第三组之后可按需调取位置、初速度和接触状态，检验功的计算依据。
3. **测量与解释**。使用独立记录，点击拉力图选段。作答后点击图线定位时刻，比较位置变化。核对功后回看 C 段的正负功。
4. **独立挑战**。按行李箱、器材箱、雪橇的顺序练习。只有器材箱题给出松手速度。先提交整题，再用反馈区的假设速度检验缺失条件。

系统仅核对数值和选项。首次作答、提示等级、重试和文字依据分别保留，不能仅凭答对判定掌握。

### 修改与验收

修改源文件后运行 `node bundle.js` 重建离线页面，然后运行 `node --test motion.test.js flow.test.js`。流程测试通过模拟页面元素和时钟执行打包后的脚本，不能代替浏览器视觉验收。教学参数见 [山东物理研究](docs/shandong-physics-research.md)。

## 早期项目设想

先做一个 408 LRU 页面置换的小练习：让学习者操作、看反馈，然后独立做一道迁移题，暂不搭通用课程平台。

## 第一次打开

先用一个页框数与访问序列和 Codex 手算，明确哪一步学习者必须自己判断，再定界面。

## 分工示例

- Codex / GPT-6.3-Astra：设计状态转换、提示递减逻辑和掌握度判据；用手算序列验证核心模拟器。
- OpenCode：根据固定接口做可视化组件、编写表驱动测试或整理案例。

当前仅供本地试用，未部署。协作见 [AGENTS.md](AGENTS.md)。

## 山东高三复习 · 本机验收

从项目根目录运行 `node dev-center/server.js`。打开 [学生原卷](http://127.0.0.1:4179/preview/exam.html)、[知识文库](http://127.0.0.1:4179/preview/library.html) 或 [教师批阅](http://127.0.0.1:4181/exam.html)。

七套原卷题面、题图与解析使用本机缓存，不随 Git 分发。首次在新环境运行时，使用带有 requests、beautifulsoup4 的 Python 执行 `python tools/import_papers.py`。验证命令为 `node --test` 和服务启动后的 `node dev-center/preflight.js`。详见 [开发交接](dev-center/HANDOFF.md)。
