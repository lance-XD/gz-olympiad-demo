(function () {
  "use strict";
  var S = {
    meta: { version: 2, today: "2026-11-21", semester: "2026 年秋季学期" },
    schools: [
      { id: "s_gz2", name: "广州市第二中学", stages: ["初中", "高中"], district: "越秀区" },
      { id: "s_zx", name: "广州市执信中学", stages: ["初中", "高中"], district: "海珠区" },
      { id: "s_df", name: "广州市东风东路小学", stages: ["小学"], district: "越秀区" }
    ],
    users: [
      { id: "u_t1", account: "teacher_lin", password: "12345678", role: "teacher", name: "林教练", title: "信息学教练", schoolId: "s_gz2", stages: ["初中", "高中"] },
      { id: "u_t2", account: "teacher_wang", password: "12345678", role: "teacher", name: "王老师", title: "小学信息科技教师", schoolId: "s_df", stages: ["小学"] },
      { id: "u_t3", account: "teacher_chen", password: "12345678", role: "teacher", name: "陈老师", title: "信息学教练", schoolId: "s_zx", stages: ["初中", "高中"] },
      { id: "u_a1", account: "admin_chen", password: "12345678", role: "admin", name: "陈校管", title: "教务管理员", schoolId: "s_gz2" },
      { id: "u_a2", account: "admin_li", password: "12345678", role: "admin", name: "李校管", title: "教务管理员", schoolId: "s_df" },
      { id: "u_r1", account: "researcher_zhou", password: "12345678", role: "researcher", name: "周教研员", title: "市教研院", level: "city" },
      { id: "u_r2", account: "researcher_wu", password: "12345678", role: "researcher", name: "吴教研员", title: "越秀区教研院", level: "district", district: "越秀区" },
      { id: "u_p1", account: "parent_li", password: "12345678", role: "parent", name: "李女士", title: "家长", childId: "stu_li" },
      { id: "u_s_li", account: "student_li", password: "12345678", role: "student", name: "李小明", studentId: "stu_li" },
      { id: "u_s_chen", account: "student_chen", password: "12345678", role: "student", name: "陈小雨", studentId: "stu_chen" },
      { id: "u_s_zhang", account: "student_zhang", password: "12345678", role: "student", name: "张思远", studentId: "stu_zhang" },
      { id: "u_s_wang", account: "student_wang", password: "12345678", role: "student", name: "王浩然", studentId: "stu_wang" },
      { id: "u_s_liu", account: "student_liu", password: "12345678", role: "student", name: "刘子涵", studentId: "stu_liu" },
      { id: "u_s_ma", account: "student_ma", password: "12345678", role: "student", name: "马嘉诚", studentId: "stu_ma" },
      { id: "u_s_sun", account: "student_sun", password: "12345678", role: "student", name: "孙悦", studentId: "stu_sun" },
      { id: "u_s_zhao", account: "student_zhao", password: "12345678", role: "student", name: "赵欣然", studentId: "stu_zhao" },
      { id: "u_s_zhou", account: "student_zhou", password: "12345678", role: "student", name: "周子轩", studentId: "stu_zhou" }
    ],
    students: [
      { id: "stu_li", name: "李小明", schoolId: "s_df", stage: "小学", grade: "五年级", teacherId: "u_t2", cspJ: null, cspS: null },
      { id: "stu_chen", name: "陈小雨", schoolId: "s_df", stage: "小学", grade: "六年级", teacherId: "u_t2", cspJ: null, cspS: null },
      { id: "stu_zhang", name: "张思远", schoolId: "s_gz2", stage: "初中", grade: "初二", teacherId: "u_t1", cspJ: 76, cspS: 42 },
      { id: "stu_wang", name: "王浩然", schoolId: "s_gz2", stage: "初中", grade: "初三", teacherId: "u_t1", cspJ: 88, cspS: 58 },
      { id: "stu_liu", name: "刘子涵", schoolId: "s_gz2", stage: "高中", grade: "高二", teacherId: "u_t1", cspJ: 92, cspS: 74 },
      { id: "stu_ma", name: "马嘉诚", schoolId: "s_gz2", stage: "高中", grade: "高一", teacherId: "u_t1", cspJ: 70, cspS: 48 },
      { id: "stu_sun", name: "孙悦", schoolId: "s_gz2", stage: "高中", grade: "高二", teacherId: "u_t1", cspJ: 85, cspS: 55 },
      { id: "stu_zhao", name: "赵欣然", schoolId: "s_zx", stage: "高中", grade: "高二", teacherId: "u_t3", cspJ: 90, cspS: 65 },
      { id: "stu_zhou", name: "周子轩", schoolId: "s_zx", stage: "初中", grade: "初二", teacherId: "u_t3", cspJ: 72, cspS: 40 }
    ],
    gesps: [
      { id: "g_1", studentId: "stu_li", level: 3, score: 78, date: "2026-06-14" },
      { id: "g_2", studentId: "stu_chen", level: 4, score: 82, date: "2026-06-14" },
      { id: "g_3", studentId: "stu_zhang", level: 4, score: 68, date: "2026-06-14" },
      { id: "g_4", studentId: "stu_wang", level: 5, score: 76, date: "2026-06-14" },
      { id: "g_5", studentId: "stu_liu", level: 7, score: 85, date: "2025-12-20" },
      { id: "g_6", studentId: "stu_ma", level: 5, score: 72, date: "2026-06-14" },
      { id: "g_7", studentId: "stu_sun", level: 8, score: 92, date: "2025-12-20" },
      { id: "g_8", studentId: "stu_zhao", level: 6, score: 88, date: "2025-12-20" },
      { id: "g_9", studentId: "stu_zhou", level: 3, score: 70, date: "2026-06-14" }
    ],
    screenings: [
      { id: "scr_1", title: "2026 年秋季小学五、六年级计算思维素养筛查（第一轮）", grades: ["五年级", "六年级"], status: "进行中", start: "2026-10-12", end: "2026-11-30", createdBy: "u_t2" },
      { id: "scr_0", title: "2026 年春季小学五年级计算思维启蒙观察", grades: ["五年级"], status: "已结束", start: "2026-03-02", end: "2026-04-15", createdBy: "u_t2" }
    ],
    screeningTasks: [
      { id: "t1", text: "小禾发现一串图案：○ △ ○ △ ○ ？，下一个应该是什么？", options: ["○", "△", "□", "◇"], dimension: "规律发现" },
      { id: "t2", text: "把 12 颗种子平均装进 3 个花盆，每个花盆几颗？", options: ["3 颗", "4 颗", "5 颗", "6 颗"], dimension: "数量关系" },
      { id: "t3", text: "要给 4 位同学每人倒一杯水，最少需要准备几个杯子？", options: ["2 个", "3 个", "4 个", "5 个"], dimension: "生活建模" },
      { id: "t4", text: "整理书包时，下面哪种做法更有条理？", options: ["把所有东西一起塞进去", "先按科目分类，再放进对应夹层", "先把书倒在地上再捡", "只带自己喜欢的文具"], dimension: "任务拆解" },
      { id: "t5", text: "小组合作找规律，遇到不同想法时，下一步最好怎么做？", options: ["坚持自己一定对", "听听别人的理由，再一起验证", "直接放弃不做了", "马上让老师给答案"], dimension: "协作与验证" }
    ],
    screeningParticipants: [
      { id: "sp_1", screeningId: "scr_1", studentId: "stu_li", status: "completed", completedAt: "2026-10-20", observations: ["完成了全部 5 项小任务", "愿意尝试不同的方法", "在拆解任务时能按步骤思考"] },
      { id: "sp_2", screeningId: "scr_1", studentId: "stu_chen", status: "completed", completedAt: "2026-10-21", observations: ["完成了全部 5 项小任务", "会与同伴交流自己的想法", "在生活中能主动寻找数学关系"] },
      { id: "sp_3", screeningId: "scr_0", studentId: "stu_li", status: "completed", completedAt: "2026-04-08", observations: ["完成了 5 项启蒙小任务", "对图形和数字规律保持好奇"] },
      { id: "sp_4", screeningId: "scr_0", studentId: "stu_chen", status: "completed", completedAt: "2026-04-09", observations: ["完成了 5 项启蒙小任务", "能认真观察并说明理由"] }
    ],
    activities: [
      { id: "act_pattern", title: "找规律小侦探", desc: "观察图形和数字的排列规律，试着说出下一个。" },
      { id: "act_steps", title: "拆解任务小达人", desc: "把一个生活任务拆成 3 到 4 个步骤，再动手完成。" },
      { id: "act_order", title: "顺序与步骤", desc: "给一组打乱的步骤排好顺序，体会先做什么、后做什么。" }
    ],
    activityCompletions: [
      { studentId: "stu_li", activityId: "act_pattern" },
      { studentId: "stu_li", activityId: "act_steps" },
      { studentId: "stu_chen", activityId: "act_pattern" }
    ],
    problems: [
      { id: "p_gz2_1", schoolId: "s_gz2", stage: "初中", title: "输出 Hello, Guangzhou", difficulty: "入门", desc: "输出一行 Hello, Guangzhou。", sampleOut: "Hello, Guangzhou", accept: ["Hello, Guangzhou"], sample: `print("Hello, Guangzhou")` },
      { id: "p_gz2_2", schoolId: "s_gz2", stage: "初中", title: "计算 1 + 2 的和", difficulty: "入门", desc: "输出 1 + 2 的结果。", sampleOut: "3", accept: ["print(3)", "print(1+2)", "print(1 + 2)", "cout << 3", "cout<<3", "cout << 1 + 2", "cout<<1+2", "System.out.println(3)", "System.out.println(1 + 2)"], sample: `print(1 + 2)` },
      { id: "p_gz2_3", schoolId: "s_gz2", stage: "初中", title: "输出你的学校名称", difficulty: "入门", desc: "输出一行「广州市第二中学」。", sampleOut: "广州市第二中学", accept: ["广州市第二中学"], sample: `print("广州市第二中学")` },
      { id: "p_zx_1", schoolId: "s_zx", stage: "初中", title: "输出 Hello, 执信", difficulty: "入门", desc: "输出一行 Hello, 执信。", sampleOut: "Hello, 执信", accept: ["Hello, 执信"], sample: `print("Hello, 执信")` },
      { id: "p_zx_2", schoolId: "s_zx", stage: "初中", title: "输出 2 的 10 次方", difficulty: "基础", desc: "计算 2 的 10 次方并输出。", sampleOut: "1024", accept: ["1024"], sample: `print(2 ** 10)` }
    ],
    submissions: [
      { id: "sub_1", problemId: "p_gz2_1", studentId: "stu_wang", language: "Python 3", code: `print("Hello, Guangzhou")`, status: "passed", verdict: "passed", detail: "模拟判题通过：命中期望输出", tests: "3/3", timeMs: 860, date: "2026-11-18 16:20" },
      { id: "sub_2", problemId: "p_gz2_2", studentId: "stu_wang", language: "Python 3", code: `print("hello")`, status: "failed", verdict: "failed", detail: "输出与题目期望不符（模拟判题）", tests: "0/3", timeMs: 820, date: "2026-11-18 16:25" },
      { id: "sub_3", problemId: "p_gz2_1", studentId: "stu_zhang", language: "Python 3", code: `print("Hello, Guangzhou")`, status: "passed", verdict: "passed", detail: "模拟判题通过：命中期望输出", tests: "3/3", timeMs: 910, date: "2026-11-12 15:10" },
      { id: "sub_4", problemId: "p_zx_1", studentId: "stu_zhou", language: "Python 3", code: `print("Hello, 执信")`, status: "passed", verdict: "passed", detail: "模拟判题通过：命中期望输出", tests: "3/3", timeMs: 880, date: "2026-11-15 14:30" }
    ],
    events: [
      { id: "ev_inf_2026", title: "2026 年广州市高中信息学竞赛", subject: "信息学", stage: "高中", status: "报名中", deadline: "2026-12-05", exam: "2026-12-20", createdBy: "u_a1", desc: "面向高中在籍学生；报名需满足信息学资格规则（CSP-S 门槛或 GESP 免考）。" },
      { id: "ev_math_pre", title: "2026 年广州市高中数学联赛（预赛）", subject: "数学", stage: "高中", status: "报名中", deadline: "2026-12-10", exam: "2026-12-20", createdBy: "u_a1", desc: "高中数学联赛预赛，面向高中在籍学生；报名不设学科前置成绩门槛。" },
      { id: "ev_phy", title: "2026 年广州市中学生物理竞赛初赛", subject: "物理", stage: "高中", status: "报名中", deadline: "2026-12-12", exam: "2026-12-27", createdBy: "u_a1", desc: "物理竞赛初赛，面向高中在籍学生；由学校统一审核报名。" },
      { id: "ev_chem", title: "2026 年广州市青少年化学竞赛", subject: "化学", stage: "高中", status: "进行中", deadline: "2026-12-20", exam: "2026-12-26", createdBy: "u_a1", desc: "化学竞赛进行中，已开放成绩录入与证书生成。" },
      { id: "ev_bio", title: "2026 年广州市中学生生物学联赛", subject: "生物", stage: "高中", status: "进行中", deadline: "2026-12-28", exam: "2027-01-09", createdBy: "u_a1", desc: "生物学联赛进行中，报名审核与成绩录入同步开放。" },
      { id: "ev_inf_2025", title: "2025 年信息学奥林匹克市级选拔", subject: "信息学", stage: "高中", status: "已结束", deadline: "2025-12-01", exam: "2025-12-14", createdBy: "u_a1", desc: "已完成的历史赛事，保留成绩与证书记录。" },
      { id: "ev_math_2026", title: "2026 年广州市高中数学联赛", subject: "数学", stage: "高中", status: "已结束", deadline: "2026-04-10", exam: "2026-04-18", createdBy: "u_a1", desc: "已完成的历史赛事，保留成绩与证书记录。" }
    ],
    registrations: [
      { id: "reg_1", eventId: "ev_inf_2026", studentId: "stu_liu", status: "pending", ruleOk: true, ruleNote: "GESP 7 级 85 分，符合免考条件", createdAt: "2026-11-18 09:20" },
      { id: "reg_2", eventId: "ev_inf_2026", studentId: "stu_sun", status: "pending", ruleOk: true, ruleNote: "GESP 8 级 92 分，符合免考条件", createdAt: "2026-11-18 10:05" },
      { id: "reg_3", eventId: "ev_math_pre", studentId: "stu_ma", status: "pending", ruleOk: true, ruleNote: "高中学段，符合学段要求", createdAt: "2026-11-18 11:30" },
      { id: "reg_4", eventId: "ev_math_pre", studentId: "stu_liu", status: "pending", ruleOk: true, ruleNote: "高中学段，符合学段要求", createdAt: "2026-11-18 11:40" },
      { id: "reg_5", eventId: "ev_inf_2025", studentId: "stu_liu", status: "approved", ruleOk: true, ruleNote: "高中学段，CSP-S 达标", createdAt: "2025-11-20 09:00", reviewedBy: "u_t1", reviewedAt: "2025-11-22 10:00", score: 86, award: "一等奖", certNo: "GZ-INF-2025-001" },
      { id: "reg_6", eventId: "ev_math_2026", studentId: "stu_sun", status: "approved", ruleOk: true, ruleNote: "高中学段，符合学段要求", createdAt: "2026-04-02 10:00", reviewedBy: "u_t1", reviewedAt: "2026-04-03 09:30", score: 82, award: "二等奖", certNo: "GZ-MATH-2026-001" },
      { id: "reg_7", eventId: "ev_phy", studentId: "stu_liu", status: "approved", ruleOk: true, ruleNote: "高中学段，符合学段要求", createdAt: "2026-11-17 14:00", reviewedBy: "u_t1", reviewedAt: "2026-11-19 09:15" },
      { id: "reg_8", eventId: "ev_inf_2026", studentId: "stu_ma", status: "rejected", ruleOk: false, ruleNote: "CSP-S 48 分未达 60 分门槛，且无 GESP 免考记录", rejectNote: "CSP-S 48 分未达 60 分门槛，且无 GESP 免考记录", createdAt: "2026-11-17 10:20", reviewedBy: "u_t1", reviewedAt: "2026-11-19 09:30" }
    ],
    shortlists: [
      { studentId: "stu_wang", confirmedBy: "u_t1", date: "2026-10-20" }
    ],
    interests: [
      { studentId: "stu_zhang", directions: ["数学", "信息学"], updatedAt: "2026-10-15" },
      { studentId: "stu_zhou", directions: ["物理"], updatedAt: "2026-10-16" }
    ],
    growthRecords: [],
    approvals: [
      { id: "ap_1", type: "primary_export", title: "小学筛查批量导出", applicantId: "u_t2", schoolId: "s_df", screeningId: "scr_1", studentIds: ["stu_li", "stu_chen"], reason: "期末教学观察汇总", status: "pending", createdAt: "2026-11-19 10:12" },
      { id: "ap_2", type: "cross_school", title: "跨校查询成长记录", applicantId: "u_t1", schoolId: "s_gz2", studentId: "stu_zhao", targetSchoolId: "s_zx", reason: "了解学生初中阶段训练基础（拟接收转入）", status: "pending", createdAt: "2026-11-19 15:40" },
      { id: "ap_3", type: "primary_export", title: "小学筛查批量导出", applicantId: "u_a2", schoolId: "s_df", screeningId: "scr_1", studentIds: ["stu_li", "stu_chen"], reason: "学校教学工作检查", status: "approved", createdAt: "2026-10-24 16:20", reviewerId: "u_r1", reviewedAt: "2026-10-25 11:00", reviewNote: "仅限校内教学观察使用，不得二次分发" },
      { id: "ap_4", type: "cross_school", title: "跨校查询成长记录", applicantId: "u_t2", schoolId: "s_df", studentId: "stu_liu", targetSchoolId: "s_gz2", reason: "了解毕业生走向", status: "rejected", createdAt: "2026-10-21 14:05", reviewerId: "u_r1", reviewedAt: "2026-10-22 09:30", reviewNote: "理由不充分，且涉及跨校信息；请补充授权说明后重新申请" }
    ],
    auditLogs: [
      { id: "log_s1", time: "2026-11-18 09:20", actorId: "u_t1", actorName: "林教练", actorRole: "teacher", action: "报名提交", detail: "刘子涵 报名「2026 年广州市高中信息学竞赛」，GESP 7 级 85 分符合免考条件", schoolId: "s_gz2" },
      { id: "log_s2", time: "2026-11-19 10:12", actorId: "u_t2", actorName: "王老师", actorRole: "teacher", action: "申请导出", detail: "申请小学筛查批量导出（第一轮筛查），理由：期末教学观察汇总", schoolId: "s_df" },
      { id: "log_s3", time: "2026-10-25 11:00", actorId: "u_r1", actorName: "周教研员", actorRole: "researcher", action: "审批通过", detail: "通过 李校管 的小学筛查批量导出申请", schoolId: "s_df" },
      { id: "log_s4", time: "2026-10-20 09:10", actorId: "u_t1", actorName: "林教练", actorRole: "teacher", action: "校内初筛", detail: "确认 王浩然 进入 NOIP 体验资格校内初筛名单", schoolId: "s_gz2" }
    ],
    announcements: [
      { date: "11-18", tag: "赛事", text: "2026 年广州市高中信息学竞赛报名开放" },
      { date: "11-15", tag: "规则", text: "年度资格规则更新：GESP 免考分数线可配置" },
      { date: "11-10", tag: "训练", text: "初中 CSP-J/S 训练空间新增 20 题" },
      { date: "11-06", tag: "记录", text: "学段迁移窗口开启，请学校确认升学名单" }
    ],
    rules: {
      gespExempt: { enabled: true, minLevel: 7, minScore: 80 },
      cspSGate: { enabled: true, minScore: 60 },
      stageLimit: { enabled: true },
      noipMinScore: 55
    },
    importBatches: [],
    analysisItems: [
      { id: "inf_p_01", subject: "信息学", stage: "小学", module: "模式与规律", topic: "周期规律", stem: "小禾用积木摆出一排图形：红、黄、蓝、红、黄、蓝、红、？按照这个规律，下一个应该是什么颜色？", options: ["黄色","蓝色","绿色","红色"], answer: 0, analysis: "图形按“红、黄、蓝”三个一组重复出现，第 8 个是下一组的第 2 个，应该是黄色。", difficulty: 1, level: "基础", cognitive: "方法运用", literacy: ["计算思维","逻辑推理"], source: "演示原创", verified: "待教师复核" },
      { id: "inf_p_02", subject: "信息学", stage: "小学", module: "顺序与步骤", topic: "画图步骤", stem: "要让计算机画出一个正方形，下面哪一组步骤的顺序最合理？", options: ["先抬笔 → 画四条边 → 落笔","先落笔 → 画四条边 → 抬笔","画四条边 → 落笔 → 抬笔","先抬笔 → 再抬笔 → 画四条边"], answer: 1, analysis: "画线之前要先落笔，四条边画完后再抬笔，所以合理的顺序是“落笔 → 画四条边 → 抬笔”。", difficulty: 1, level: "基础", cognitive: "方法运用", literacy: ["计算思维","问题建模"], source: "演示原创", verified: "待教师复核" },
      { id: "inf_p_03", subject: "信息学", stage: "小学", module: "分类与排序", topic: "从小到大排序", stem: "把 8、3、5、1 按从小到大的顺序排列，结果是？", options: ["1、5、3、8","3、1、5、8","1、3、5、8","8、5、3、1"], answer: 2, analysis: "比较四个数的大小，最小的是 1，接着是 3、5，最大的是 8，所以顺序是 1、3、5、8。", difficulty: 1, level: "基础", cognitive: "方法运用", literacy: ["逻辑推理","计算思维"], source: "演示原创", verified: "待教师复核" },
      { id: "inf_p_04", subject: "信息学", stage: "小学", module: "简单逻辑", topic: "真话与位置", stem: "红、黄、蓝三个盒子里只有一个装着小球。红盒上写“球在黄盒”，黄盒上写“球不在红盒”，蓝盒上写“球不在黄盒”。已知三句话中只有一句是真的，那么小球在哪个盒子里？", options: ["黄盒","蓝盒","无法判断","红盒"], answer: 3, analysis: "逐个假设：若球在红盒，红盒的话是假，黄盒的话是假，蓝盒的话是真，恰好一句为真；若球在黄盒或蓝盒，都会有两句真话，不符合条件。所以球在红盒。", difficulty: 2, level: "拓展", cognitive: "分析综合", literacy: ["逻辑推理","计算思维"], source: "演示原创", verified: "待教师复核" },
      { id: "inf_j_01", subject: "信息学", stage: "初中", module: "程序设计基础", topic: "循环累加", stem: "执行下面的程序段后，变量 s 的值是多少？s ← 0；对 i 从 1 到 5，依次执行 s ← s + i。", options: ["15","5","20","10"], answer: 0, analysis: "循环依次把 1、2、3、4、5 加到 s 上，s = 1 + 2 + 3 + 4 + 5 = 15。", difficulty: 1, level: "基础", cognitive: "方法运用", literacy: ["计算思维","算法理解"], source: "演示原创", verified: "待教师复核" },
      { id: "inf_j_02", subject: "信息学", stage: "初中", module: "程序设计基础", topic: "变量交换", stem: "要交换两个变量 a 和 b 的值，下面哪种做法是正确的？", options: ["直接写 a = b；b = a","借助临时变量 t：t = a；a = b；b = t","把 a 和 b 都赋值为 0","只交换变量名，不修改其中的值"], answer: 1, analysis: "先把 a 的值保存到临时变量 t，再把 b 的值赋给 a，最后把 t 中保存的原 a 值赋给 b，即可完成交换。", difficulty: 1, level: "基础", cognitive: "方法运用", literacy: ["计算思维","算法理解"], source: "演示原创", verified: "待教师复核" },
      { id: "inf_j_03", subject: "信息学", stage: "初中", module: "数据结构初步", topic: "栈的特点", stem: "栈这种数据结构的特点是？", options: ["只能从两端删除元素","先进先出","后进先出","可以随机访问任意位置"], answer: 2, analysis: "栈只允许在栈顶插入和删除元素，最后放入的元素最先取出，即“后进先出”。", difficulty: 1, level: "基础", cognitive: "识记理解", literacy: ["计算思维","算法理解"], source: "演示原创", verified: "待教师复核" },
      { id: "inf_j_04", subject: "信息学", stage: "初中", module: "算法与复杂度", topic: "二分查找", stem: "在长度为 n 的有序数组中用二分查找查找一个数，最坏情况下需要比较多少次？", options: ["n² 次","1 次","n 次","大约 log₂n 次"], answer: 3, analysis: "每次比较后都能把待查找范围缩小一半，因此最坏情况下的比较次数与 log₂n 同阶。", difficulty: 3, level: "拓展", cognitive: "分析综合", literacy: ["计算思维","算法理解"], source: "演示原创", verified: "待教师复核" },
      { id: "inf_j_05", subject: "信息学", stage: "初中", module: "进制与编码", topic: "二进制转十进制", stem: "二进制数 1011 转换成十进制数是多少？", options: ["11","13","15","9"], answer: 0, analysis: "1011 = 1×8 + 0×4 + 1×2 + 1×1 = 8 + 2 + 1 = 11。", difficulty: 1, level: "基础", cognitive: "方法运用", literacy: ["计算思维","数学运算"], source: "演示原创", verified: "待教师复核" },
      { id: "inf_j_06", subject: "信息学", stage: "初中", module: "进制与编码", topic: "字节与状态数", stem: "用一个字节（8 位二进制）最多可以表示多少个不同的无符号整数？", options: ["255 个","256 个","8 个","128 个"], answer: 1, analysis: "8 位二进制共有 2⁸ = 256 种不同的 0、1 组合，可表示 0 到 255 共 256 个无符号整数。", difficulty: 2, level: "拓展", cognitive: "方法运用", literacy: ["计算思维","数学运算"], source: "演示原创", verified: "待教师复核" },
      { id: "inf_h_01", subject: "信息学", stage: "高中", module: "算法与复杂度", topic: "时间复杂度", stem: "下列关于时间复杂度 O(n log n) 的说法，正确的是？", options: ["表示运行时间与 n 无关","表示算法一定比 O(n²) 慢","表示运行时间随 n 增大按 n log n 的量级增长","表示算法最多执行 n log n 次运算"], answer: 2, analysis: "O(n log n) 描述的是运行时间随输入规模 n 增长的数量级：随 n 增大按 n log n 的量级增长，并不是指精确的运算次数，也不能简单与其它复杂度的算法比较快慢。", difficulty: 2, level: "拓展", cognitive: "识记理解", literacy: ["算法理解","计算思维"], source: "演示原创", verified: "待教师复核" },
      { id: "inf_h_02", subject: "信息学", stage: "高中", module: "算法与复杂度", topic: "排序复杂度", stem: "归并排序在平均情况下的时间复杂度是？", options: ["O(n²)","O(log n)","O(n)","O(n log n)"], answer: 3, analysis: "归并排序每一层合并需要 O(n) 的时间，共进行 O(log n) 层，因此平均时间复杂度为 O(n log n)。", difficulty: 2, level: "拓展", cognitive: "识记理解", literacy: ["算法理解","计算思维"], source: "演示原创", verified: "待教师复核" },
      { id: "inf_h_03", subject: "信息学", stage: "高中", module: "数据结构", topic: "循环队列", stem: "在一个有 n 个元素的循环队列中，若用数组实现并留出一个空位来区分队空与队满，则队列最多能存放多少个元素？", options: ["n-1 个","n+1 个","2n 个","n 个"], answer: 0, analysis: "留出一个空位时，队满的条件是尾指针的下一个位置等于头指针，因此最多只能存放 n-1 个元素。", difficulty: 3, level: "竞赛", cognitive: "分析综合", literacy: ["算法理解","问题建模"], source: "演示原创", verified: "待教师复核" },
      { id: "inf_h_04", subject: "信息学", stage: "高中", module: "数据结构", topic: "完全二叉树", stem: "在一棵有 n 个结点的完全二叉树中，若根结点编号为 1，则编号为 i 的结点的左孩子编号（如果存在）是？", options: ["i+1","2i","2i+1","i/2"], answer: 1, analysis: "完全二叉树按层从左到右编号时，编号为 i 的结点左孩子编号为 2i，右孩子编号为 2i+1。", difficulty: 2, level: "拓展", cognitive: "识记理解", literacy: ["算法理解","数学运算"], source: "演示原创", verified: "待教师复核" },
      { id: "inf_h_05", subject: "信息学", stage: "高中", module: "图论", topic: "完全图的边数", stem: "在一个有 n 个顶点的无向完全图中，边的条数是多少？", options: ["n","n-1","n(n-1)/2","n(n-1)"], answer: 2, analysis: "任意两个不同顶点之间都有一条边，共有 n(n-1)/2 对顶点，因此边数为 n(n-1)/2。", difficulty: 1, level: "拓展", cognitive: "方法运用", literacy: ["逻辑推理","数学运算"], source: "演示原创", verified: "待教师复核" },
      { id: "inf_h_06", subject: "信息学", stage: "高中", module: "图论", topic: "广度优先搜索", stem: "在无权图中，用广度优先搜索（BFS）从起点出发求到其它顶点的最短路径，得到的路径长度表示的是？", options: ["边权之和最小的路径","经过顶点数最多的路径","任意一条路径","边数最少的路径"], answer: 3, analysis: "BFS 按距离起点的边数由近到远逐层扩展，第一次到达某顶点时经过的边数最少，因此得到的是边数最少的路径。", difficulty: 2, level: "拓展", cognitive: "方法运用", literacy: ["算法理解","逻辑推理"], source: "演示原创", verified: "待教师复核" },
      { id: "inf_h_07", subject: "信息学", stage: "高中", module: "动态规划", topic: "动态规划特点", stem: "动态规划与普通递归相比，最突出的特点是？", options: ["保存子问题的解，避免重复计算","只能处理没有重叠子问题的情况","不需要定义状态和状态转移","把问题分解后不再合并结果"], answer: 0, analysis: "动态规划会把已经求出的子问题答案保存下来，再次需要时直接使用，从而避免大量重复计算；普通递归往往会反复求解同一个子问题。", difficulty: 2, level: "拓展", cognitive: "方法运用", literacy: ["算法理解","问题建模"], source: "演示原创", verified: "待教师复核" },
      { id: "inf_h_08", subject: "信息学", stage: "高中", module: "数学基础", topic: "模运算", stem: "在模 7 的意义下，3 × 5 的结果是多少？", options: ["0","1","2","15"], answer: 1, analysis: "3 × 5 = 15，15 除以 7 的余数是 1，所以在模 7 意义下结果是 1。", difficulty: 1, level: "拓展", cognitive: "方法运用", literacy: ["数学运算","逻辑推理"], source: "演示原创", verified: "待教师复核" },
      { id: "math_j_01", subject: "数学", stage: "初中", module: "数论", topic: "余数与个位", stem: "若正整数 n 除以 5 余 3，则 n 的个位数字可能是？", options: ["1 或 6","2 或 7","3 或 8","4 或 9"], answer: 2, analysis: "一个数除以 5 的余数等于它个位数字除以 5 的余数。个位是 3 或 8 的数除以 5 都余 3，所以应选“3 或 8”。", difficulty: 1, level: "基础", cognitive: "方法运用", literacy: ["数学运算","逻辑推理"], source: "演示原创", verified: "待教师复核" },
      { id: "math_j_02", subject: "数学", stage: "初中", module: "数论", topic: "因数与最值", stem: "已知 a、b 都是正整数，且 ab = 36，则 a + b 的最小值是多少？", options: ["13","37","10","12"], answer: 3, analysis: "当两个正整数的乘积一定时，它们越接近，和越小。36 = 6 × 6 时 a + b 取得最小值 6 + 6 = 12。", difficulty: 2, level: "拓展", cognitive: "分析综合", literacy: ["数学运算","逻辑推理"], source: "演示原创", verified: "待教师复核" },
      { id: "math_j_03", subject: "数学", stage: "初中", module: "代数", topic: "一元二次方程", stem: "方程 x² - 5x + 6 = 0 的解是？", options: ["x = 2 或 x = 3","x = -2 或 x = -3","x = 3 或 x = 5","x = 1 或 x = 6"], answer: 0, analysis: "因式分解得 (x - 2)(x - 3) = 0，所以 x = 2 或 x = 3。", difficulty: 1, level: "基础", cognitive: "方法运用", literacy: ["数学运算"], source: "演示原创", verified: "待教师复核" },
      { id: "math_j_04", subject: "数学", stage: "初中", module: "代数", topic: "完全平方公式", stem: "已知 a + b = 7，ab = 10，则 a² + b² 的值是？", options: ["69","29","39","49"], answer: 1, analysis: "a² + b² = (a + b)² - 2ab = 7² - 2 × 10 = 49 - 20 = 29。", difficulty: 2, level: "拓展", cognitive: "方法运用", literacy: ["数学运算","逻辑推理"], source: "演示原创", verified: "待教师复核" },
      { id: "math_j_05", subject: "数学", stage: "初中", module: "几何", topic: "直角三角形", stem: "一个直角三角形的两条直角边分别为 3 和 4，则斜边上的高是多少？", options: ["4","2","2.4","3"], answer: 2, analysis: "由勾股定理，斜边长为 5；直角三角形面积既等于 3 × 4 ÷ 2，也等于 5 × 斜边上的高 ÷ 2，所以高为 12 ÷ 5 = 2.4。", difficulty: 3, level: "拓展", cognitive: "分析综合", literacy: ["直观想象","数学运算"], source: "演示原创", verified: "待教师复核" },
      { id: "math_j_06", subject: "数学", stage: "初中", module: "组合", topic: "组合计数", stem: "从 5 名同学中选出 2 名参加比赛，共有多少种不同的选法？", options: ["20 种","25 种","5 种","10 种"], answer: 3, analysis: "选出 2 名同学不考虑先后顺序，选法数为 5 × 4 ÷ 2 = 10 种。", difficulty: 1, level: "基础", cognitive: "方法运用", literacy: ["逻辑推理","数学运算"], source: "演示原创", verified: "待教师复核" },
      { id: "math_h_01", subject: "数学", stage: "高中", module: "数论", topic: "容斥计数", stem: "不超过 100 的正整数中，能被 3 或 5 整除的数有多少个？", options: ["47 个","53 个","33 个","40 个"], answer: 0, analysis: "1 到 100 中能被 3 整除的有 33 个，能被 5 整除的有 20 个，同时能被 15 整除的有 6 个。用容斥原理：33 + 20 - 6 = 47 个。", difficulty: 3, level: "竞赛", cognitive: "分析综合", literacy: ["逻辑推理","数学运算"], source: "演示原创", verified: "待教师复核" },
      { id: "math_h_02", subject: "数学", stage: "高中", module: "代数", topic: "二次函数最值", stem: "函数 f(x) = x² - 2x + 3 的最小值是？", options: ["1","2","3","4"], answer: 1, analysis: "配方得 f(x) = (x - 1)² + 2，当 x = 1 时取得最小值 2。", difficulty: 1, level: "拓展", cognitive: "方法运用", literacy: ["数学运算","数学抽象"], source: "演示原创", verified: "待教师复核" },
      { id: "math_h_03", subject: "数学", stage: "高中", module: "代数", topic: "递推数列", stem: "数列 {aₙ} 满足 a₁ = 1，aₙ₊₁ = 2aₙ + 1，则 a₄ 的值是？", options: ["31","7","15","16"], answer: 2, analysis: "依次计算：a₁ = 1，a₂ = 2×1+1 = 3，a₃ = 2×3+1 = 7，a₄ = 2×7+1 = 15。", difficulty: 2, level: "拓展", cognitive: "方法运用", literacy: ["数学运算","逻辑推理"], source: "演示原创", verified: "待教师复核" },
      { id: "math_h_04", subject: "数学", stage: "高中", module: "几何", topic: "圆与距离", stem: "圆心在点 (2, 0)、半径为 3 的圆上，到原点的距离的最大值是多少？", options: ["7","9","3","5"], answer: 3, analysis: "圆心到原点的距离为 2，圆上点到圆心的距离为 3，所以圆上点到原点的最大距离为 2 + 3 = 5。", difficulty: 2, level: "拓展", cognitive: "直观想象", literacy: ["直观想象","数学运算"], source: "演示原创", verified: "待教师复核" },
      { id: "math_h_05", subject: "数学", stage: "高中", module: "组合", topic: "排列计数", stem: "用 1、2、3、4、5 这五个数字组成没有重复数字的三位数，共有多少个？", options: ["60 个","100 个","120 个","125 个"], answer: 0, analysis: "百位有 5 种选择，十位有 4 种，个位有 3 种，共 5 × 4 × 3 = 60 个。", difficulty: 1, level: "拓展", cognitive: "方法运用", literacy: ["逻辑推理","数学运算"], source: "演示原创", verified: "待教师复核" },
      { id: "math_h_06", subject: "数学", stage: "高中", module: "组合", topic: "排列计数", stem: "从 6 名同学中选出 3 名排成一排，共有多少种不同的排法？", options: ["60 种","120 种","216 种","20 种"], answer: 1, analysis: "从 6 名同学中选 3 名并考虑顺序，排法数为 6 × 5 × 4 = 120 种。", difficulty: 2, level: "拓展", cognitive: "方法运用", literacy: ["逻辑推理","数学运算"], source: "演示原创", verified: "待教师复核" },
      { id: "phy_j_01", subject: "物理", stage: "初中", module: "力学", topic: "力与运动", stem: "一辆小车在水平路面上做匀速直线运动，下列说法正确的是？", options: ["小车的速度不断增大","小车的惯性不断增大","小车受到的合力为零","小车一定不受任何力的作用"], answer: 2, analysis: "物体做匀速直线运动时运动状态不变，根据牛顿第一定律，它受到的合力为零；它可能受平衡力，也可能不受力，惯性大小只与质量有关。", difficulty: 1, level: "基础", cognitive: "方法运用", literacy: ["物理观念","科学思维"], source: "演示原创", verified: "待教师复核" },
      { id: "phy_j_02", subject: "物理", stage: "初中", module: "力学", topic: "功的计算", stem: "把一个重 10 N 的物体匀速提升 2 m，拉力做的功是多少？", options: ["40 J","5 J","10 J","20 J"], answer: 3, analysis: "匀速提升时拉力等于物重 10 N，做功 W = Fs = 10 N × 2 m = 20 J。", difficulty: 1, level: "基础", cognitive: "方法运用", literacy: ["物理观念","科学思维"], source: "演示原创", verified: "待教师复核" },
      { id: "phy_j_03", subject: "物理", stage: "初中", module: "电学", topic: "串联电阻", stem: "两个阻值均为 20 Ω 的电阻串联后，总电阻是多少？", options: ["40 Ω","80 Ω","10 Ω","20 Ω"], answer: 0, analysis: "串联电路的总电阻等于各电阻之和，20 Ω + 20 Ω = 40 Ω。", difficulty: 1, level: "基础", cognitive: "方法运用", literacy: ["物理观念","科学思维"], source: "演示原创", verified: "待教师复核" },
      { id: "phy_j_04", subject: "物理", stage: "初中", module: "热学", topic: "沸腾特点", stem: "标准大气压下水的沸点是 100 ℃。在水沸腾的过程中继续吸热，水的温度将？", options: ["继续升高","保持不变","逐渐降低","先升高后降低"], answer: 1, analysis: "液体沸腾时不断吸热，但温度保持在沸点不变，直到液体全部汽化。", difficulty: 1, level: "基础", cognitive: "识记理解", literacy: ["物理观念","科学思维"], source: "演示原创", verified: "待教师复核" },
      { id: "phy_h_01", subject: "物理", stage: "高中", module: "力学", topic: "牛顿第二定律", stem: "质量为 2 kg 的物体受到 10 N 的合外力，它的加速度是多少？", options: ["20 m/s²","0.2 m/s²","5 m/s²","8 m/s²"], answer: 2, analysis: "由牛顿第二定律 a = F/m = 10 N ÷ 2 kg = 5 m/s²。", difficulty: 1, level: "拓展", cognitive: "方法运用", literacy: ["物理观念","科学思维"], source: "演示原创", verified: "待教师复核" },
      { id: "phy_h_02", subject: "物理", stage: "高中", module: "力学", topic: "自由落体", stem: "一个物体从某一高度自由下落（不计空气阻力），下落 2 s 时的速度大小是多少？（g 取 10 m/s²）", options: ["30 m/s","40 m/s","10 m/s","20 m/s"], answer: 3, analysis: "自由落体的速度 v = gt = 10 m/s² × 2 s = 20 m/s。", difficulty: 1, level: "拓展", cognitive: "方法运用", literacy: ["物理观念","科学思维"], source: "演示原创", verified: "待教师复核" },
      { id: "phy_h_03", subject: "物理", stage: "高中", module: "电磁学", topic: "库仑定律", stem: "两个点电荷之间的静电力大小为 F。若保持距离不变，使其中一个电荷的电荷量变为原来的 3 倍，则静电力变为？", options: ["3F","9F","F/3","F"], answer: 0, analysis: "由库仑定律 F = kq₁q₂/r²，静电力与电荷量的乘积成正比。距离不变、一个电荷量变为 3 倍，静电力也变为 3F。", difficulty: 1, level: "拓展", cognitive: "方法运用", literacy: ["物理观念","科学思维"], source: "演示原创", verified: "待教师复核" },
      { id: "phy_h_04", subject: "物理", stage: "高中", module: "电磁学", topic: "带电粒子在磁场中", stem: "一个带正电的粒子以速度 v 沿垂直于匀强磁场的方向射入磁场（不计重力），它将做？", options: ["匀加速直线运动","匀速圆周运动","抛体运动","匀速直线运动"], answer: 1, analysis: "洛伦兹力始终与速度方向垂直，只改变速度方向、不改变速度大小，因此粒子做匀速圆周运动。", difficulty: 2, level: "拓展", cognitive: "方法运用", literacy: ["物理观念","科学思维"], source: "演示原创", verified: "待教师复核" },
      { id: "phy_h_05", subject: "物理", stage: "高中", module: "热学", topic: "理想气体状态方程", stem: "一定质量的理想气体在温度保持不变的过程中体积增大，它的压强将？", options: ["先增大后减小","增大","减小","不变"], answer: 2, analysis: "由理想气体状态方程 pV/T = 常量，温度 T 不变时，p 与 V 成反比。体积增大，压强减小。", difficulty: 1, level: "拓展", cognitive: "方法运用", literacy: ["物理观念","科学思维"], source: "演示原创", verified: "待教师复核" },
      { id: "phy_h_06", subject: "物理", stage: "高中", module: "光学", topic: "光的折射", stem: "一束光从空气斜射入玻璃，下列描述正确的是？", options: ["折射角等于入射角","光不发生折射","折射角大于入射角","折射角小于入射角"], answer: 3, analysis: "光从光疏介质（空气）斜射入光密介质（玻璃）时，折射光线向法线偏折，折射角小于入射角。", difficulty: 2, level: "拓展", cognitive: "方法运用", literacy: ["物理观念","科学思维"], source: "演示原创", verified: "待教师复核" },
      { id: "chem_j_01", subject: "化学", stage: "初中", module: "物质构成", topic: "物质的构成微粒", stem: "下列物质中，由原子直接构成的是？", options: ["金刚石","二氧化碳","水","氯化钠"], answer: 0, analysis: "水由水分子构成，氯化钠由钠离子和氯离子构成，二氧化碳由二氧化碳分子构成；金刚石由碳原子直接构成。", difficulty: 2, level: "拓展", cognitive: "方法运用", literacy: ["宏观辨识与微观探析","证据推理"], source: "演示原创", verified: "待教师复核" },
      { id: "chem_j_02", subject: "化学", stage: "初中", module: "化学计算", topic: "元素质量比", stem: "在 H₂O 中，氢元素与氧元素的质量比是多少？", options: ["8 : 1","1 : 8","1 : 16","2 : 1"], answer: 1, analysis: "水中氢、氧原子的个数比为 2 : 1，质量比为 (2 × 1) : (1 × 16) = 2 : 16 = 1 : 8。", difficulty: 1, level: "基础", cognitive: "方法运用", literacy: ["证据推理","化学计算"], source: "演示原创", verified: "待教师复核" },
      { id: "chem_j_03", subject: "化学", stage: "初中", module: "常见物质", topic: "二氧化碳性质", stem: "下列气体中，能使澄清石灰水变浑浊的是？", options: ["氢气","氧气","二氧化碳","氮气"], answer: 2, analysis: "二氧化碳能与澄清石灰水中的氢氧化钙反应生成难溶于水的碳酸钙，使石灰水变浑浊。", difficulty: 1, level: "基础", cognitive: "识记理解", literacy: ["宏观辨识与微观探析","证据推理"], source: "演示原创", verified: "待教师复核" },
      { id: "chem_j_04", subject: "化学", stage: "初中", module: "常见物质", topic: "金属活动性顺序", stem: "在金属活动性顺序中，排在氢前面的金属能与稀盐酸反应放出氢气。下列金属中，不能与稀盐酸反应的是？", options: ["镁","锌","铁","铜"], answer: 3, analysis: "在金属活动性顺序中，铜排在氢的后面，不能与稀盐酸反应放出氢气；镁、锌、铁都排在氢的前面，能与稀盐酸反应。", difficulty: 1, level: "基础", cognitive: "方法运用", literacy: ["证据推理","科学探究"], source: "演示原创", verified: "待教师复核" },
      { id: "chem_h_01", subject: "化学", stage: "高中", module: "物质的量", topic: "气体摩尔体积", stem: "标准状况下，1 mol 任何理想气体的体积约为多少？", options: ["22.4 L","44.8 L","2.24 L","11.2 L"], answer: 0, analysis: "标准状况下，理想气体的摩尔体积约为 22.4 L/mol，所以 1 mol 该气体的体积约为 22.4 L。", difficulty: 1, level: "拓展", cognitive: "识记理解", literacy: ["宏观辨识与微观探析","证据推理"], source: "演示原创", verified: "待教师复核" },
      { id: "chem_h_02", subject: "化学", stage: "高中", module: "氧化还原", topic: "氧化还原反应", stem: "在反应 2Na + Cl₂ → 2NaCl 中，被氧化的物质是？", options: ["Na⁺","Na","Cl₂","NaCl"], answer: 1, analysis: "反应中钠元素的化合价由 0 升高到 +1，失去电子，被氧化；氯元素的化合价由 0 降低到 -1，被还原。", difficulty: 2, level: "拓展", cognitive: "方法运用", literacy: ["变化观念与平衡思想","证据推理"], source: "演示原创", verified: "待教师复核" },
      { id: "chem_h_03", subject: "化学", stage: "高中", module: "氧化还原", topic: "氧化剂与还原剂", stem: "下列变化中，需要加入氧化剂才能实现的是？", options: ["Fe³⁺ → Fe²⁺","SO₂ → SO₃²⁻","H₂S → S","CO₃²⁻ → CO₂"], answer: 2, analysis: "加入氧化剂意味着该物质本身被氧化、化合价升高。H₂S 中硫为 -2 价，转化为单质硫（0 价），化合价升高，需要氧化剂；其余变化中 Fe³⁺ 被还原，SO₂ → SO₃²⁻ 与 CO₃²⁻ → CO₂ 均不涉及元素化合价变化。", difficulty: 3, level: "竞赛", cognitive: "分析综合", literacy: ["变化观念与平衡思想","证据推理"], source: "演示原创", verified: "待教师复核" },
      { id: "chem_h_04", subject: "化学", stage: "高中", module: "反应原理", topic: "化学平衡移动", stem: "对于可逆反应 N₂ + 3H₂ ⇌ 2NH₃（正反应放热），升高温度会使？", options: ["平衡不移动","正反应速率减小","平衡向正反应方向移动","平衡向逆反应方向移动"], answer: 3, analysis: "升高温度，正、逆反应速率都增大，但平衡向吸热方向移动。该反应正反应放热，逆反应吸热，所以平衡向逆反应方向移动。", difficulty: 2, level: "拓展", cognitive: "分析综合", literacy: ["变化观念与平衡思想","证据推理"], source: "演示原创", verified: "待教师复核" },
      { id: "chem_h_05", subject: "化学", stage: "高中", module: "反应原理", topic: "pH 与浓度", stem: "在 25 ℃ 时，某溶液的 pH = 3，则该溶液中 c(H⁺) 为？", options: ["10⁻³ mol/L","10⁻⁷ mol/L","10⁻¹¹ mol/L","3 mol/L"], answer: 0, analysis: "pH = -lg c(H⁺)，所以 pH = 3 时 c(H⁺) = 10⁻³ mol/L。", difficulty: 2, level: "拓展", cognitive: "方法运用", literacy: ["变化观念与平衡思想","证据推理"], source: "演示原创", verified: "待教师复核" },
      { id: "chem_h_06", subject: "化学", stage: "高中", module: "有机化学", topic: "常见有机物类别", stem: "下列物质中，属于醇类的是？", options: ["CH₃OCH₃","CH₃OH","CH₃CHO","CH₃COOH"], answer: 1, analysis: "CH₃OH 是甲醇，羟基直接连在碳原子上，属于醇；CH₃CHO 是醛，CH₃COOH 是羧酸，CH₃OCH₃ 是醚。", difficulty: 1, level: "拓展", cognitive: "识记理解", literacy: ["宏观辨识与微观探析","证据推理"], source: "演示原创", verified: "待教师复核" },
      { id: "bio_j_01", subject: "生物", stage: "初中", module: "细胞与生物体", topic: "植物细胞结构", stem: "与动物细胞相比，植物细胞特有的结构是？", options: ["细胞膜","细胞质","细胞壁","细胞核"], answer: 2, analysis: "植物细胞和动物细胞都具有细胞膜、细胞质、细胞核等结构；细胞壁是植物细胞特有的结构。", difficulty: 1, level: "基础", cognitive: "识记理解", literacy: ["生命观念","科学思维"], source: "演示原创", verified: "待教师复核" },
      { id: "bio_j_02", subject: "生物", stage: "初中", module: "遗传与变异", topic: "染色体", stem: "在人的体细胞中，染色体通常是怎样存在的？", options: ["三条一组","数量随机变化","只有一条","成对存在"], answer: 3, analysis: "人的体细胞中染色体成对存在，共 23 对；在形成生殖细胞时，成对的染色体彼此分开。", difficulty: 1, level: "基础", cognitive: "识记理解", literacy: ["生命观念","科学思维"], source: "演示原创", verified: "待教师复核" },
      { id: "bio_j_03", subject: "生物", stage: "初中", module: "生态系统", topic: "食物链", stem: "在食物链“草 → 兔 → 狐”中，兔属于？", options: ["初级消费者","次级消费者","分解者","生产者"], answer: 0, analysis: "草是生产者，兔直接以草为食，属于初级消费者；狐以兔为食，属于次级消费者。", difficulty: 1, level: "基础", cognitive: "方法运用", literacy: ["生命观念","科学思维"], source: "演示原创", verified: "待教师复核" },
      { id: "bio_j_04", subject: "生物", stage: "初中", module: "生态系统", topic: "生态系统的稳定性", stem: "下列生态系统中，自我调节能力通常最强的是？", options: ["北极苔原","热带雨林","农田","荒漠"], answer: 1, analysis: "生态系统的成分越复杂、营养结构越稳定，自我调节能力通常越强。热带雨林物种丰富、营养结构复杂，自我调节能力比苔原、农田和荒漠强。", difficulty: 2, level: "拓展", cognitive: "分析综合", literacy: ["生命观念","科学思维"], source: "演示原创", verified: "待教师复核" },
      { id: "bio_h_01", subject: "生物", stage: "高中", module: "细胞代谢", topic: "有氧呼吸", stem: "有氧呼吸过程中，产生 ATP 最多的阶段是？", options: ["第一阶段（糖酵解）","第二阶段（三羧酸循环）","第三阶段（电子传递链）","三个阶段产生的 ATP 一样多"], answer: 2, analysis: "有氧呼吸第三阶段在线粒体内膜上进行，[H] 与氧气结合生成水并释放大量能量，产生的 ATP 最多。", difficulty: 2, level: "拓展", cognitive: "方法运用", literacy: ["生命观念","科学思维"], source: "演示原创", verified: "待教师复核" },
      { id: "bio_h_02", subject: "生物", stage: "高中", module: "细胞代谢", topic: "光合作用", stem: "在光合作用的光反应阶段，能够产生的物质是？", options: ["葡萄糖和氧气","CO₂ 和 H₂O","淀粉和 ATP","ATP 和 NADPH"], answer: 3, analysis: "光合作用的光反应阶段吸收光能，将水分解并产生氧气，同时生成 ATP 和 NADPH，供暗反应使用；葡萄糖和淀粉在暗反应及之后形成。", difficulty: 1, level: "拓展", cognitive: "识记理解", literacy: ["生命观念","科学思维"], source: "演示原创", verified: "待教师复核" },
      { id: "bio_h_03", subject: "生物", stage: "高中", module: "遗传", topic: "分离定律", stem: "根据孟德尔的分离定律，基因型为 Aa 的个体自交，后代中基因型为 Aa 的比例是？", options: ["1/2","3/4","1","1/4"], answer: 0, analysis: "Aa 自交的后代基因型为 AA : Aa : aa = 1 : 2 : 1，所以 Aa 占 2/4 = 1/2。", difficulty: 2, level: "拓展", cognitive: "方法运用", literacy: ["生命观念","科学思维"], source: "演示原创", verified: "待教师复核" },
      { id: "bio_h_04", subject: "生物", stage: "高中", module: "遗传", topic: "碱基互补配对", stem: "某双链 DNA 片段中，腺嘌呤（A）占全部碱基的 20%，则胞嘧啶（C）占全部碱基的比例是？", options: ["20%","30%","40%","60%"], answer: 1, analysis: "双链 DNA 中 A = T = 20%，所以 A + T = 40%，G + C = 60%。又因为 G = C，所以 C 占 30%。", difficulty: 3, level: "竞赛", cognitive: "分析综合", literacy: ["生命观念","科学思维"], source: "演示原创", verified: "待教师复核" },
      { id: "bio_h_05", subject: "生物", stage: "高中", module: "稳态与调节", topic: "水盐平衡", stem: "当人体大量出汗后，血浆渗透压升高，机体抗利尿激素的分泌量会？", options: ["不变","先减少后不变","增加","减少"], answer: 2, analysis: "大量出汗使血浆渗透压升高，下丘脑渗透压感受器受到刺激，促使垂体释放抗利尿激素增加，促进肾小管和集合管对水的重吸收。", difficulty: 2, level: "拓展", cognitive: "方法运用", literacy: ["生命观念","科学思维"], source: "演示原创", verified: "待教师复核" },
      { id: "bio_h_06", subject: "生物", stage: "高中", module: "生态系统", topic: "能量流动", stem: "关于生态系统中的能量流动，下列说法正确的是？", options: ["相邻营养级之间的能量传递效率通常为 100%","分解者不参与能量流动","能量可以在食物链中循环利用","能量沿食物链逐级递减"], answer: 3, analysis: "生态系统的能量流动是单向的、逐级递减的，相邻营养级之间的能量传递效率一般为 10%～20%，分解者也会参与能量流动。", difficulty: 1, level: "拓展", cognitive: "识记理解", literacy: ["生命观念","科学思维"], source: "演示原创", verified: "待教师复核" }
    ],
    analysisPapers: [
      { id: "ap_seed_inf_high", title: "高中信息学 · 算法与复杂度小测（演示）", subject: "信息学", stage: "高中", prompt: "高中信息学，算法与复杂度，难度中等，6 题", criteria: {"modules":["算法与复杂度","数据结构","图论","动态规划"],"difficulty":3,"count":6}, round: 1, itemIds: ["inf_h_01","inf_h_02","inf_h_03","inf_h_04","inf_h_05","inf_h_07"], observation: false, createdBy: "u_t1", schoolId: "s_gz2", district: "越秀区", createdAt: "2026-11-10" },
      { id: "ap_seed_math_junior", title: "初中数学 · 数论与组合小测（演示）", subject: "数学", stage: "初中", prompt: "初中数学，数论与组合，难度中等，6 题", criteria: {"modules":["数论","代数","几何","组合"],"difficulty":2,"count":6}, round: 1, itemIds: ["math_j_01","math_j_02","math_j_03","math_j_04","math_j_05","math_j_06"], observation: false, createdBy: "u_t3", schoolId: "s_zx", district: "海珠区", createdAt: "2026-11-08" },
      { id: "ap_seed_primary", title: "小学高年级 · 计算思维观察任务（演示）", subject: "信息学", stage: "小学", prompt: "小学高年级，计算思维观察任务，4 题", criteria: {"modules":[],"difficulty":1,"count":4}, round: 1, itemIds: ["inf_p_01","inf_p_02","inf_p_03","inf_p_04"], observation: true, createdBy: "u_t2", schoolId: "s_df", district: "越秀区", createdAt: "2026-11-06" }
    ],
    analysisAttempts: [
      { id: "att_seed_inf_01", paperId: "ap_seed_inf_high", answers: [2,3,0,1,2,0], score: 6, createdBy: null, createdAt: "2026-11-13 09:10", comment: "" },
      { id: "att_seed_inf_02", paperId: "ap_seed_inf_high", answers: [2,3,3,1,2,0], score: 5, createdBy: null, createdAt: "2026-11-13 09:35", comment: "" },
      { id: "att_seed_inf_03", paperId: "ap_seed_inf_high", answers: [2,3,3,1,2,0], score: 5, createdBy: null, createdAt: "2026-11-13 10:02", comment: "" },
      { id: "att_seed_inf_04", paperId: "ap_seed_inf_high", answers: [2,3,3,1,2,1], score: 4, createdBy: null, createdAt: "2026-11-14 14:20", comment: "" },
      { id: "att_seed_inf_05", paperId: "ap_seed_inf_high", answers: [2,3,3,1,3,0], score: 4, createdBy: null, createdAt: "2026-11-14 14:44", comment: "" },
      { id: "att_seed_inf_06", paperId: "ap_seed_inf_high", answers: [2,0,0,1,2,2], score: 4, createdBy: null, createdAt: "2026-11-14 15:08", comment: "" },
      { id: "att_seed_inf_07", paperId: "ap_seed_inf_high", answers: [2,3,3,2,2,3], score: 3, createdBy: null, createdAt: "2026-11-15 09:30", comment: "" },
      { id: "att_seed_inf_08", paperId: "ap_seed_inf_high", answers: [2,2,3,1,2,0], score: 4, createdBy: null, createdAt: "2026-11-15 09:52", comment: "" },
      { id: "att_seed_inf_09", paperId: "ap_seed_inf_high", answers: [1,3,0,1,2,2], score: 4, createdBy: null, createdAt: "2026-11-16 10:15", comment: "" },
      { id: "att_seed_inf_10", paperId: "ap_seed_inf_high", answers: [1,3,3,2,2,2], score: 2, createdBy: null, createdAt: "2026-11-17 15:05", comment: "" },
      { id: "att_seed_inf_11", paperId: "ap_seed_inf_high", answers: [1,2,0,1,3,2], score: 2, createdBy: null, createdAt: "2026-11-17 15:28", comment: "" },
      { id: "att_seed_inf_12", paperId: "ap_seed_inf_high", answers: [1,2,3,1,2,2], score: 2, createdBy: null, createdAt: "2026-11-18 11:06", comment: "" },
      { id: "att_seed_math_01", paperId: "ap_seed_math_junior", answers: [2,3,0,1,2,3], score: 6, createdBy: null, createdAt: "2026-11-09 10:00", comment: "" },
      { id: "att_seed_math_02", paperId: "ap_seed_math_junior", answers: [2,3,0,1,2,3], score: 6, createdBy: null, createdAt: "2026-11-09 10:22", comment: "" },
      { id: "att_seed_math_03", paperId: "ap_seed_math_junior", answers: [2,3,0,1,2,0], score: 5, createdBy: null, createdAt: "2026-11-10 15:10", comment: "" },
      { id: "att_seed_math_04", paperId: "ap_seed_math_junior", answers: [2,3,3,1,2,3], score: 5, createdBy: null, createdAt: "2026-11-11 09:40", comment: "" },
      { id: "att_seed_math_05", paperId: "ap_seed_math_junior", answers: [2,2,1,1,2,3], score: 4, createdBy: null, createdAt: "2026-11-11 10:05", comment: "" },
      { id: "att_seed_math_06", paperId: "ap_seed_math_junior", answers: [2,3,0,3,2,3], score: 5, createdBy: null, createdAt: "2026-11-12 14:30", comment: "" },
      { id: "att_seed_math_07", paperId: "ap_seed_math_junior", answers: [0,3,0,1,2,3], score: 5, createdBy: null, createdAt: "2026-11-12 14:55", comment: "" },
      { id: "att_seed_math_08", paperId: "ap_seed_math_junior", answers: [2,3,2,1,1,3], score: 4, createdBy: null, createdAt: "2026-11-13 16:20", comment: "" },
      { id: "att_seed_math_09", paperId: "ap_seed_math_junior", answers: [1,1,0,1,2,3], score: 4, createdBy: null, createdAt: "2026-11-14 09:15", comment: "" },
      { id: "att_seed_math_10", paperId: "ap_seed_math_junior", answers: [2,0,2,0,0,2], score: 1, createdBy: null, createdAt: "2026-11-14 09:40", comment: "" },
      { id: "att_seed_pri_01", paperId: "ap_seed_primary", answers: [0,1,2,3], score: 4, createdBy: null, createdAt: "2026-11-07 08:50", comment: "" },
      { id: "att_seed_pri_02", paperId: "ap_seed_primary", answers: [0,1,2,0], score: 3, createdBy: null, createdAt: "2026-11-07 09:05", comment: "" },
      { id: "att_seed_pri_03", paperId: "ap_seed_primary", answers: [0,0,2,3], score: 3, createdBy: null, createdAt: "2026-11-08 08:45", comment: "" },
      { id: "att_seed_pri_04", paperId: "ap_seed_primary", answers: [3,1,2,3], score: 3, createdBy: null, createdAt: "2026-11-08 09:00", comment: "" },
      { id: "att_seed_pri_05", paperId: "ap_seed_primary", answers: [0,1,3,3], score: 3, createdBy: null, createdAt: "2026-11-09 08:40", comment: "" },
      { id: "att_seed_pri_06", paperId: "ap_seed_primary", answers: [2,1,2,1], score: 2, createdBy: null, createdAt: "2026-11-09 08:55", comment: "" }
    ],
    analysisRecent: []
  };
  var seq = 0;
  function rec(studentId, stage, type, title, detail, date) {
    seq += 1;
    S.growthRecords.push({ id: "gr_" + seq, studentId: studentId, stage: stage, type: type, title: title, detail: detail, date: date, source: "seed" });
  }
  // 李小明（小学五年级）
  rec("stu_li", "小学", "筛查", "完成 2026 年春季小学五年级计算思维启蒙观察", "参与 5 项启蒙小任务，仅记录观察，不排名、不下结论", "2026-04-08");
  rec("stu_li", "小学", "启蒙", "完成「找规律小侦探」启蒙活动", "在观察、比较和表达中积累经验", "2026-04-12");
  rec("stu_li", "小学", "GESP", "参加 GESP 3 级认证", "成绩：78 分（教练端记录）", "2026-06-14");
  rec("stu_li", "小学", "筛查", "完成 2026 年秋季小学五、六年级计算思维素养筛查（第一轮）", "已完成全部 5 项小任务；仅作观察记录，不排名、不下结论", "2026-10-20");
  // 陈小雨（小学六年级）
  rec("stu_chen", "小学", "筛查", "完成 2026 年春季小学五年级计算思维启蒙观察", "参与 5 项启蒙小任务", "2026-04-09");
  rec("stu_chen", "小学", "启蒙", "完成「找规律小侦探」启蒙活动", "在观察、比较和表达中积累经验", "2026-04-13");
  rec("stu_chen", "小学", "GESP", "参加 GESP 4 级认证", "成绩：82 分（教练端记录）", "2026-06-14");
  rec("stu_chen", "小学", "筛查", "完成 2026 年秋季小学五、六年级计算思维素养筛查（第一轮）", "已完成全部 5 项小任务；仅作观察记录，不排名、不下结论", "2026-10-21");
  // 张思远（初二）
  rec("stu_zhang", "初中", "GESP", "参加 GESP 4 级认证", "成绩：68 分（教练端记录）", "2026-06-14");
  rec("stu_zhang", "初中", "训练", "CSP-J/S 训练：输出 Hello, Guangzhou（模拟判题通过）", "完成训练题并通过模拟判题", "2026-11-12");
  rec("stu_zhang", "初中", "成绩", "CSP-J/S 成绩记录", "CSP-J 76 分 · CSP-S 42 分（教练端记录）", "2025-10-26");
  rec("stu_zhang", "初中", "初筛", "NOIP 体验资格校内初筛待确认", "目前 CSP-S 42 分，未达校内初筛线；可继续参加 CSP-J/S 训练", "2026-10-28");
  // 王浩然（初三）
  rec("stu_wang", "初中", "GESP", "参加 GESP 5 级认证", "成绩：76 分（教练端记录）", "2026-06-14");
  rec("stu_wang", "初中", "训练", "CSP-J/S 训练：输出 Hello, Guangzhou（模拟判题通过）", "完成训练题并通过模拟判题", "2026-11-18");
  rec("stu_wang", "初中", "初筛", "进入 NOIP 体验资格校内初筛名单", "CSP-S 58 分，校内初筛线 55 分；仅校内体验资格初筛，不代表正式资格", "2026-10-20");
  rec("stu_wang", "初中", "成绩", "CSP-J/S 成绩记录", "CSP-J 88 分 · CSP-S 58 分（教练端记录）", "2025-10-26");
  // 刘子涵（高二，跨学段记录）
  rec("stu_liu", "小学", "筛查", "完成小学五年级计算思维启蒙观察", "参与 5 项启蒙小任务，重点记录参与与兴趣表现", "2020-04-10");
  rec("stu_liu", "小学", "GESP", "参加 GESP 3 级认证", "成绩：86 分（教练端记录）", "2020-06-14");
  rec("stu_liu", "初中", "迁移", "完成小学→初中学段升学迁移", "学籍转入广州市第二中学初中部；学生账号与历史记录完整保留", "2021-09-01");
  rec("stu_liu", "初中", "训练", "参与 CSP-J/S 训练", "完成 30 道训练题并通过模拟判题", "2023-11-05");
  rec("stu_liu", "初中", "初筛", "进入 NOIP 体验资格校内初筛名单", "CSP-S 74 分，达到校内初筛线；仅校内体验资格初筛，不代表正式资格", "2024-10-28");
  rec("stu_liu", "初中", "成绩", "CSP-J/S 成绩记录", "CSP-J 92 分 · CSP-S 74 分（教练端记录）", "2024-10-26");
  rec("stu_liu", "高中", "迁移", "完成初中→高中学段升学迁移", "学籍转入广州市第二中学高中部；学生账号与历史记录完整保留", "2025-09-01");
  rec("stu_liu", "高中", "GESP", "参加 GESP 7 级认证", "成绩：85 分（教练端记录）", "2025-12-20");
  rec("stu_liu", "高中", "成绩", "2025 年信息学奥林匹克市级选拔 · 一等奖", "成绩 86 分 · 一等奖 · 证书编号 GZ-INF-2025-001", "2025-12-20");
  rec("stu_liu", "高中", "报名", "报名「2026 年广州市高中信息学竞赛」", "资格校验通过（GESP 7 级 85 分，符合免考条件），等待学校审核", "2026-11-18");
  rec("stu_liu", "高中", "报名", "报名「2026 年广州市高中数学联赛（预赛）」", "资格校验通过（高中学段，符合学段要求），等待学校审核", "2026-11-18");
  rec("stu_liu", "高中", "报名", "报名「2026 年广州市中学生物理竞赛初赛」", "资格校验通过（高中学段，符合学段要求）", "2026-11-17");
  // 马嘉诚（高一）
  rec("stu_ma", "初中", "GESP", "参加 GESP 5 级认证", "成绩：72 分（教练端记录）", "2026-06-14");
  rec("stu_ma", "初中", "训练", "参与 CSP-J/S 训练", "完成基础训练题并通过模拟判题", "2026-05-10");
  rec("stu_ma", "初中", "成绩", "CSP-J/S 成绩记录", "CSP-J 70 分 · CSP-S 48 分（教练端记录）", "2025-10-26");
  rec("stu_ma", "高中", "迁移", "完成初中→高中学段升学迁移", "学籍转入广州市第二中学高中部；学生账号与历史记录完整保留", "2026-09-01");
  rec("stu_ma", "高中", "报名", "报名「2026 年广州市高中数学联赛（预赛）」", "资格校验通过（高中学段，符合学段要求），等待学校审核", "2026-11-18");
  // 孙悦（高二）
  rec("stu_sun", "初中", "训练", "参与 CSP-J/S 训练", "完成 CSP-J/S 训练并通过模拟判题", "2024-11-06");
  rec("stu_sun", "初中", "GESP", "参加 GESP 8 级认证", "成绩：92 分（教练端记录）", "2025-12-20");
  rec("stu_sun", "高中", "迁移", "完成初中→高中学段升学迁移", "学籍转入广州市第二中学高中部；学生账号与历史记录完整保留", "2025-09-01");
  rec("stu_sun", "高中", "成绩", "2026 年广州市高中数学联赛 · 二等奖", "成绩 82 分 · 二等奖 · 证书编号 GZ-MATH-2026-001", "2026-04-18");
  rec("stu_sun", "高中", "报名", "报名「2026 年广州市高中信息学竞赛」", "资格校验通过（GESP 8 级 92 分，符合免考条件），等待学校审核", "2026-11-18");
  // 赵欣然（执信中学，跨校查询对象）
  rec("stu_zhao", "初中", "训练", "参与 CSP-J/S 训练", "完成 24 道训练题并通过模拟判题", "2024-11-08");
  rec("stu_zhao", "初中", "GESP", "参加 GESP 6 级认证", "成绩：88 分（教练端记录）", "2025-12-20");
  rec("stu_zhao", "高中", "迁移", "完成初中→高中学段升学迁移", "学籍转入广州市执信中学高中部；学生账号与历史记录完整保留", "2025-09-01");
  rec("stu_zhao", "高中", "成绩", "2025 年广州市青少年化学竞赛 · 三等奖", "成绩 81 分 · 三等奖（历史记录）", "2025-12-10");
  // 周子轩（执信中学，初中）
  rec("stu_zhou", "初中", "GESP", "参加 GESP 3 级认证", "成绩：70 分（教练端记录）", "2026-06-14");
  rec("stu_zhou", "初中", "训练", "CSP-J/S 训练：输出 Hello, 执信（模拟判题通过）", "完成训练题并通过模拟判题", "2026-11-15");
  rec("stu_zhou", "初中", "成绩", "CSP-J/S 成绩记录", "CSP-J 72 分 · CSP-S 40 分（教练端记录）", "2025-10-26");
  window.GZ_SEED = S;
})();
