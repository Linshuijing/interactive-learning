# 物理研习室 · 主会话交接

先读根目录 AGENTS.md、此文件和 tasks.json，再查 git status --short。按最新文件和用户决定继续，聊天保持简短。切换会话无需导入完整历史。

## 当前优先级 · 2026-12-27 评审后调整

接手先读[开发方向调整与教学验收](../docs/project-direction-review.md)。暂停按课程目录批量扩写。先清点 Git 基线风险，再围绕「板块共速后摩擦力一定消失吗」串起学生首答、教师诊断、最少提示、独立换题与延后复查。优先核对 HW-01、REC-01、LAB-01、DIA-04、AI-01。技术通过与真实教学效果分别汇报。下文各阶段的「下一步」保留作历史记录，当前顺序以本节和用户最新决定为准。

- 项目面向山东高中物理。学生端 index.html 和 lab.html 已有本地原型，demo.html 由 node bundle.js 生成。原有大量文件未跟踪，切勿清理或假定新 worktree 能看到。未授权部署、推送或整体提交。
- 开发中心在本目录。双击启动开发中心.cmd，或从根目录运行 node dev-center/server.js，访问 http://127.0.0.1:4179/ 。只监听本机，改进度写入 tasks.json。新增任务按相同结构追加，ID 使用大写字母、数字和短横线。页面每 5 秒刷新，单个任务保存时检查冲突。
- 初始交接时 DEV-01 等待用户体验，DEV-02 已通过 OpenCode 只读派发与主会话复验。未启用 Orca 自动编排。任务状态以最新 JSON 为准。负责人和进度需登记，不代表实时进程。主会话负责核验差异、运行 node --test、登记证据。
- ARC-01、DAT-01 已验收。见 docs/learning-model.md 与 docs/sample-map.json。LAB-01 已完成技术验证，待体验验收。下一项 REC-01 尚未开工。重排题库前先固定位置生成的 ID。
- 每次阶段结束，更新任务状态、验收依据和未决事项。新会话可直接说「请读 dev-center/HANDOFF.md 和 tasks.json，作为主会话接手，简短汇报下一步」。


- 高三山东复习优先。学生用电脑和手机自学，教师可用平板线下答疑。真题先行，实验按需。docs/shandong-papers.html 为联网索引，未导入题库。2026 年第 13 题第 3 问有读图分歧。

- SRC-02 已完成逐题初标和统计。见 docs/shandong-review.md，短测入口在 docs/shandong-papers.html。SRC-03 已据 GitHub 山东卷补齐 42 题分值。DIA-01 从 http://127.0.0.1:4179/preview/checkup.html 进入，六道改编题已复算，其余 120 题仍仅供选题。学生交卷后自动同步到 http://127.0.0.1:4181/ 教师端，可逐题回复。两端随开发中心同时启动。仅本机单学生原型，无账号，记录在用户主目录 .interactive-learning/short-test-v1.json。不要直接开放端口。

- 用户已明确账号和跨设备开发留到最终部署。DIA-02 已接入短测重练和教师同题对比，重做同题不能作为掌握证据。

- DIA-03 保留首测，增加三组各六道单选，共 24 道可作答。来源见 quiz.js 的年份、题号和 docs/shandong-index.json，部分选项顺序有调整。OpenCode 交叉核验 2020 第 2、3、7 题与 2021 第 1、2、3 题。其余 102 道仅有索引。题目数组只追加，旧记录缺 indices 默认首测。当前每组 rows 长度为该组最大下标加一，扩至更多组之前应改为按稳定题号存储。

- ARC-02 学生端 http://127.0.0.1:4179/preview/knowledge.html ，知识数据 curriculum.js。课标主题、复习专题和必做实验共用单元 ID，先修建议不锁学习顺序。题号对应 docs/shandong-index.json，站内按年份和题号跳转，未复核的外部解析仅供参考。维护说明见 docs/learning-model.md。

- DIA-04 首页、题库、知识页和复习记录共享 sd.diagnosis.1 的短测证据。study.js 只读本地作答，批量读取已知答卷反馈。#practice/sd-YYYY-NN 为独立单题，#sd-YYYY-NN 沿用整组定位。quiz.js 的 pairs 只表示同方法验证机会，不能直接判定掌握。教师端待讨论跨卷保留未讲解提问。系统功能优先，视觉重做最后处理。后续应优先扩充多选和实验题，按稳定题号解耦旧数组判题。

- DIA-05 站内可练 27 题。判题规则见 docs/grading.md，grading.js 必须在 quiz.js 之前加载。新题型已覆盖多选、实验与数值计算，教师手动批过程。下一步可按薄弱模块扩充题库。

## 2026-12-27 文库验收

以 LIB-01 至 LIB-07 及开发中心首页验收入口为准。学生端 /preview/library.html#middle。readings.js 是单元短讲，chapters.js 是深入讲解，experiments.js 为复核后的实验卡，topics.js 放方法和模型。原题索引单独维护，勿将 126 条索引计为已改编。运行 node --test，服务启动后运行 node dev-center/preflight.js。笔记和收藏仅在当前浏览器来源，师生服务仍是本地单学生原型。第六阶段待共同设计，第七阶段未部署。

## 第四、第五阶段 · 2026-12-27 更新

以 LIB-04、LIB-05 最新条目为准。运行 node dev-center/server.js 后检查 node dev-center/preflight.js 与 node --test。本机已有七套题面缓存，目录 .local-papers/ 不提交。其他机器或缓存丢失时，安装 Python requests 和 beautifulsoup4 后运行 python tools/import_papers.py。源页面为 docs/shandong-index.json 逐题链接所指的快易知，选择题答案另外核对 deekur/gaokaophysics 各年度山东 PDF。两份转载可能同源，不能称作官方评分细则。维护时检查选项顺序、MathML、图片和解析。题面及解析仅供个人本地练习，发布前需处理来源与使用授权。

学生原卷 /preview/exam.html，教师批阅 http://127.0.0.1:4181/exam.html。原卷与旧短测分开。草稿按浏览器保存，交卷与批阅写入用户目录 .interactive-learning/papers-v1.json，切勿提交。实验与计算题自评或由老师复核，老师分优先。模拟计时依据浏览器时间，离开页面时不会后台交卷，回到该卷再检查截止时间。间隔为 1、3、7、14、30 天，按实际答题记录和自选错因排序，不能当作能力测量。当前仅本机单学生使用，两个端口不能代替账号隔离。

cases.js 提供 74 组进阶例题与变式，chapters.js 保留 14 篇运动学精讲。figures.js 是静态教材示意图和原生 MathML 公式。experiments.js 按 curriculum.experiments 顺序维护，paper-models.js 管理原卷主模型，topics.js 中 families 是改编练习的分组。原卷、短测、原创练习三种口径不能相加当作独立真题。

## 学生自带题与手写作答

学生首页两项主任务为山东原卷与拍题作业，保留旧练习记录。/preview/photos.html 接受题图和作答，/preview/photos.html#source=sd-2024-13 可直接关联原卷。教师端 / 为收件箱，/exam.html 仍为原卷批阅，/legacy.html 是改编题记录。原卷手写照片和在线判分相互独立，收件箱已看不表示已判分。
照片保存在用户目录 .interactive-learning/photos-v1，不入库，不经第三方。学生端上传前浏览器压缩并重新编码 JPEG。临时手机入口默认关闭，老师可从收件箱主动开启，限定选中的局域网网卡，15 分钟有效，最多 20 次。仅适合互相信任的网络，HTTP 明文，二维码等同上传凭据，不可转发。二维码由本机 Python qrcode 生成，缺少时可手动打开链接。手机只可上传，不可读历史。账号与公网部署未做。
内容建设 LIB-04 尚未通过教学验收。开发中心 /sources.html 为资料选读。不要继续用条目数衡量质量。

## 文库逐篇重写 · 首批

在 /preview/library.html#forces 查看力与运动八节，另有 #field 与 #firstLaw。TEXT-01～03 各自待验收，LIB-04 仍在开发。首批是 /sources.html 教学标准的落地，内容为本站原创讲解，重新核对的是本机山东卷缓存。2026 年第 13 题保留两种转载读数的来由。2020 年第 16 题按腾空后的运动改归抛体，原卷和作答 ID 不变。

guides.js 的键沿用单元 ID，parts 中 source 指向原卷，文库按 #单元ID/原卷ID 定位到小节。图由 guide-figures.js 绘制。每讲保留独立变式、可选提示和推理，旧 cases.js 例题折叠为补充练习。无新前测、计分或解锁要求。node --test library.test.js 核对新增内容路由、图、答案、数值边界及模型归类，node --test 和 node dev-center/preflight.js 做回归。其他章节和实验未按这次标准全部重写，不能据此推定全册验收通过。

## 能量与动量、万有引力

TEXT-04 和 TEXT-05 待验收。新写 11 讲、11 幅图，涉及 12 道不同原题。#energy 重点看 #mechanical/sd-2024-07 和 #collision/sd-2026-11。#gravity 重点看 #orbit/sd-2024-05 与 #space/sd-2025-06。#relative 是原创光钟推演，未关联真题。

guideRoutes 按题号保留多个单元的讲解，同篇内题号不可重复。2025 第 6 题同时出现在动量守恒和航天与变轨中，只计一道真题。重写讲义累计 21 篇，覆盖 25 道不同原题。LIB-04 保留开发中状态，下一批内容按教学样板暴露的困难选取。原有题号、作答、笔记结构不变。
