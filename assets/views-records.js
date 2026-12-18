(function () {
  "use strict";
  var GZ = window.GZ = window.GZ || {};
  GZ.views = GZ.views || {};
  GZ.actions = GZ.actions || {};
  function growthTimelineHTML(records, parent) {
    return records.map(function (r) {
      var title = parent ? GZ.parentText(r.type) : r.title;
      return `<div class="gc-tl"><div class="gc-tl-date">${GZ.esc(r.date)}</div><div class="gc-tl-axis"><span class="gc-tl-dot"></span></div><div class="gc-tl-card"><div class="gc-tl-meta"><span class="badge badge-muted">${GZ.esc(r.stage)}</span>${GZ.badge(r.type, "primary")}${r.source === "import" ? GZ.badge("旧数据导入", "accent") : ""}</div><h4>${GZ.esc(title)}</h4>${parent ? "" : (r.detail ? `<p>${GZ.esc(r.detail)}</p>` : "")}</div></div>`;
    }).join("");
  }
  function studentStageBadge(student) {
    return GZ.badge(student.stage, student.stage === "小学" ? "success" : student.stage === "初中" ? "accent" : "warning");
  }

  /* ---------- 成长记录本 ---------- */
  GZ.views.growth = function (user, state) {
    var isStaff = GZ.isStaff(user);
    var parent = user.role === "parent";
    var students = GZ.growthStudents(user);
    var head = GZ.pageHead("成长记录本", "一个记录本，跟着学生走：跨学段、跨学校，记录可追溯。", isStaff ? `<button class="btn btn-ghost btn-sm" type="button" data-action="goto" data-route="approvals">审批中心</button>` : "");
    if (!students.length) return head + `<div class="gc-panel">${GZ.emptyHTML("当前身份暂无可查看的学生。", "record")}</div>`;
    var selected = null;
    if (user.role === "student") selected = GZ.studentById(user.studentId);
    else if (parent) selected = GZ.studentById(user.childId);
    else {
      selected = students[0];
      students.forEach(function (s) { if (s.id === state.growthStudent) selected = s; });
    }
    if (!selected) return head + `<div class="gc-panel">${GZ.emptyHTML("未找到学生信息。", "record")}</div>`;
    var base = GZ.scopeStudents(user).some(function (s) { return s.id === selected.id; });
    var cross = isStaff && !base;
    if (isStaff && state.growthLoggedFor !== selected.id) {
      state.growthLoggedFor = selected.id;
      GZ.logGrowthAccess(user, selected);
    }
    var recs = GZ.data.growthRecords.filter(function (r) { return r.studentId === selected.id; }).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var stageMap = {};
    recs.forEach(function (r) { stageMap[r.stage] = true; });
    var parentScr = GZ.data.screeningParticipants.filter(function (p) { return p.studentId === selected.id; }).length;
    var parentAct = GZ.data.activityCompletions.filter(function (c) { return c.studentId === selected.id; }).length;
    var gespCount = GZ.data.gesps.filter(function (g) { return g.studentId === selected.id; }).length;
    var certs = parent ? [] : GZ.data.registrations.filter(function (r) { return r.studentId === selected.id && r.certNo; });
    var stats = "";
    if (parent) {
      stats += GZ.statHTML("record", "", "成长记录", recs.length, "条");
      stats += GZ.statHTML("leaf", "i2", "覆盖学段", Object.keys(stageMap).length, "个");
      stats += GZ.statHTML("check", "i3", "已完成筛查", parentScr, "次");
      stats += GZ.statHTML("award", "i4", "启蒙活动", parentAct, "项");
    } else {
      stats += GZ.statHTML("record", "", "成长记录", recs.length, "条");
      stats += GZ.statHTML("leaf", "i2", "覆盖学段", Object.keys(stageMap).length, "个");
      stats += GZ.statHTML("award", "i3", "证书", certs.length, "份");
      stats += GZ.statHTML("dash", "i4", "GESP 记录", gespCount, "条");
    }
    var selector = "";
    if (isStaff) {
      var opts = students.map(function (s) {
        return `<option value="${s.id}"${s.id === selected.id ? " selected" : ""}>${GZ.esc(s.name)} · ${GZ.esc(GZ.schoolName(s.schoolId))} · ${GZ.esc(s.stage)} · ${GZ.esc(s.grade)}${GZ.hasCrossAccess(user, s.id) ? "（跨校已审批）" : ""}</option>`;
      }).join("");
      selector = `<div class="gc-toolbar"><div class="field" style="margin:0;min-width:280px"><span>选择学生</span><select class="gc-control" data-change="selectGrowthStudent">${opts}</select></div><div class="gc-row"><b>${GZ.esc(selected.name)}</b>${studentStageBadge(selected)}<span class="gc-small">${GZ.esc(GZ.schoolName(selected.schoolId))} · ${GZ.esc(selected.grade)}</span>${cross ? GZ.badge("跨校查询（已审批）", "warning") : ""}</div></div>`;
    } else {
      selector = `<div class="gc-row"><b>${GZ.esc(selected.name)}</b>${studentStageBadge(selected)}<span class="gc-small">${GZ.esc(GZ.schoolName(selected.schoolId))} · ${GZ.esc(selected.grade)}</span></div>`;
    }
    var notes = "";
    if (parent) notes += `<div class="gc-note-box">家长端脱敏视图：仅显示参与情况，不显示分数、排名、奖项等级、结论标签与证书详情。</div>`;
    if (isStaff && user.role === "researcher" && user.level === "city") notes += `<div class="gc-note-box">市级教研员可直接查询全市学生；每次切换学生查看都会写入查询留痕。</div>`;
    if (cross) notes += `<div class="gc-note-box warn">该学生不在你的当前身份范围内，本次查看基于已审批的跨校查询申请，并已写入留痕。</div>`;
    var timeline = recs.length ? growthTimelineHTML(recs, parent) : GZ.emptyHTML("还没有成长记录。", "record");
    var certHtml = "";
    if (!parent) {
      certHtml = certs.length ? certs.map(function (r) {
        var ev = GZ.eventById(r.eventId) || { title: "竞赛" };
        return `<div class="gc-req"><div class="gc-req-head"><b>${GZ.esc(ev.title)}</b>${GZ.badge(r.award || "已获证书", "success")}${GZ.badge("证书", "muted")}</div><div class="gc-req-meta">证书编号：${GZ.esc(r.certNo)} · 成绩：${GZ.esc(r.score == null ? "—" : r.score + " 分")}</div><div class="gc-req-actions"><button class="btn btn-ghost btn-sm" type="button" data-action="openCert" data-id="${r.id}">查看证书</button><button class="btn btn-primary btn-sm" type="button" data-action="downloadCert" data-id="${r.id}">下载证书</button></div></div>`;
      }).join("") : GZ.emptyHTML("暂无已生成的证书。", "award");
    }
    return head + notes + selector + `<div class="gc-stats" style="margin-top:14px">${stats}</div>` +
      `<div class="gc-stack">` +
      GZ.panelHTML("成长时间线", timeline, `<span class="gc-small">共 ${recs.length} 条</span>`) +
      (parent ? "" : GZ.panelHTML("证书", certHtml)) +
      `</div>` +
      `<p class="gc-modal-note">记录由筛查、启蒙活动、GESP 认证、CSP-J/S 训练、校内初筛、学段迁移、赛事报名与成绩等业务动作自动生成；旧数据模板导入的记录会单独标注来源。</p>`;
  };
  GZ.actions.selectGrowthStudent = function (el) {
    GZ.state.growthStudent = el.value;
    GZ.state.growthLoggedFor = null;
    GZ.render();
  };

  /* ---------- 学生名单 ---------- */
  GZ.views.students = function (user, state) {
    if (!GZ.isStaff(user)) return `<div class="gc-panel">${GZ.emptyHTML("当前身份无法访问学生名单。", "users")}</div>`;
    var scope = GZ.scopeStudents(user);
    var tabsList = ["全部", "小学", "初中", "高中"];
    var tab = state.studentStage || "全部";
    if (tabsList.indexOf(tab) < 0) tab = "全部";
    var list = scope.filter(function (s) { return tab === "全部" || s.stage === tab ? true : false; });
    var tabs = tabsList.map(function (t) { return `<button class="tab${t === tab ? " active" : ""}" type="button" data-action="studentStage" data-stage="${t}">${t}</button>`; }).join("");
    var rows = list.map(function (s) {
      var teacher = s.teacherId ? GZ.userById(s.teacherId) : null;
      var g = GZ.bestGesp(s.id);
      var gespText = g ? "GESP " + g.level + " 级" + (s.stage === "小学" ? "" : " · " + g.score + " 分") : "—";
      var cspText = (s.cspJ == null && s.cspS == null) ? "—" : "J " + (s.cspJ == null ? "—" : s.cspJ) + " · S " + (s.cspS == null ? "—" : s.cspS);
      return `<tr><td><b>${GZ.esc(s.name)}</b></td><td>${GZ.esc(GZ.schoolName(s.schoolId))}</td><td>${GZ.esc(s.stage)} · ${GZ.esc(s.grade)}</td><td>${GZ.esc(teacher ? teacher.name : "未分配 / 跨校")}</td><td>${GZ.esc(cspText)}</td><td>${GZ.esc(gespText)}</td><td><div class="gc-table-actions"><button class="btn btn-ghost btn-sm" type="button" data-action="viewGrowth" data-id="${s.id}">成长记录</button><button class="btn btn-ghost btn-sm" type="button" data-action="gotoRulecheck" data-id="${s.id}">规则校验</button></div></td></tr>`;
    }).join("");
    var table = list.length ? `<div class="gc-table-wrap"><div class="gc-table-scroll"><table class="gc-table"><thead><tr><th>姓名</th><th>学校</th><th>学段 / 年级</th><th>教练</th><th>CSP-J / CSP-S</th><th>GESP 最佳</th><th>操作</th></tr></thead><tbody>${rows}</tbody></table></div></div>` : GZ.emptyHTML("该学段暂无学生。", "users");
    return GZ.pageHead("学生名单", "按当前身份范围查看学生；不提供排名，仅做成长与规则校验入口。", `<span class="gc-small">当前显示 ${list.length} 名</span>`) + `<div class="gc-toolbar"><div class="tabs">${tabs}</div></div>` + table +
      `<p class="gc-modal-note">教师仅见自己名下学生，管理员见本校，区教研员见本区，市教研员见全市；跨校学生需经审批后在成长记录本中查看。</p>`;
  };
  GZ.actions.studentStage = function (el) {
    GZ.state.studentStage = el.getAttribute("data-stage") || "全部";
    GZ.render();
  };

  /* ---------- 教师名单（仅管理员） ---------- */
  GZ.views.teachers = function (user, state) {
    if (user.role !== "admin") return `<div class="gc-panel">${GZ.emptyHTML("仅学校管理员可以查看教师名单。", "user")}</div>`;
    var list = GZ.data.users.filter(function (u) { return u.role === "teacher" && u.schoolId === user.schoolId; });
    var rows = list.map(function (t) {
      var students = GZ.data.students.filter(function (s) { return s.teacherId === t.id; });
      return `<tr><td><b>${GZ.esc(t.name)}</b></td><td class="gc-mono">${GZ.esc(t.account)}</td><td>${GZ.esc(t.title || "教师")}</td><td>${GZ.esc((t.stages || []).join(" / "))}</td><td>${students.length} 名</td></tr>`;
    }).join("");
    var table = list.length ? `<div class="gc-table-wrap"><div class="gc-table-scroll"><table class="gc-table"><thead><tr><th>姓名</th><th>账号</th><th>职务</th><th>所带学段</th><th>名下学生</th></tr></thead><tbody>${rows}</tbody></table></div></div>` : GZ.emptyHTML("本校暂无教师账号。", "user");
    return GZ.pageHead("教师名单", "仅查看本校教师账号信息；账号沿用科技教育网统一身份，不在此新增或删除。") + table;
  };

  /* ---------- 学段升学迁移 ---------- */
  GZ.views.migration = function (user, state) {
    var can = user.role === "admin" || (user.role === "researcher" && user.level === "city");
    if (!can) return `<div class="gc-panel">${GZ.emptyHTML("只有学校管理员或市级教研员可以办理学段升学迁移。", "migrate")}</div>`;
    var scope = GZ.scopeStudents(user);
    var cands = scope.filter(function (s) { return !!GZ.promotable(s); });
    var rows = cands.map(function (s) {
      var p = GZ.promotable(s);
      return `<tr><td><b>${GZ.esc(s.name)}</b></td><td>${GZ.esc(GZ.schoolName(s.schoolId))}</td><td>${GZ.esc(s.stage)} · ${GZ.esc(s.grade)}</td><td>${GZ.esc(p.stage)} · ${GZ.esc(p.grade)}</td><td><button class="btn btn-primary btn-sm" type="button" data-action="openMigration" data-id="${s.id}">办理迁移</button></td></tr>`;
    }).join("");
    var table = cands.length ? `<div class="gc-table-wrap"><div class="gc-table-scroll"><table class="gc-table"><thead><tr><th>姓名</th><th>当前学校</th><th>当前学段年级</th><th>迁移方向</th><th>操作</th></tr></thead><tbody>${rows}</tbody></table></div></div>` : GZ.emptyHTML("当前没有处于升学窗口（六年级、初三）的学生。", "migrate");
    return GZ.pageHead("学段升学迁移", "小学六年级→初一、初三→高一；学生账号与历史记录随学生迁移。") + table +
      `<div class="gc-note-box" style="margin-top:14px">迁移后学生账号与历史记录保持不变；跨校迁移时，原校教师不再自动拥有该学生的访问权限；目标学校须具备对应学段。迁移操作会写入审计留痕。</div>` +
      `<p class="gc-modal-note">演示环境仅模拟学籍数据更新，不连接真实学籍系统。</p>`;
  };
  GZ.actions.openMigration = function (el) {
    var user = GZ.user;
    var st = GZ.studentById(el.getAttribute("data-id"));
    if (!st) return;
    if (!(user.role === "admin" || (user.role === "researcher" && user.level === "city"))) { GZ.toast("只有学校管理员或市级教研员可以办理迁移"); return; }
    if (user.role === "admin" && st.schoolId !== user.schoolId) { GZ.toast("只能办理本校学生的迁移"); return; }
    var p = GZ.promotable(st);
    if (!p) { GZ.toast("该学生不在升学窗口（仅六年级、初三可迁移）"); return; }
    var schools = GZ.data.schools.filter(function (s) { return s.stages.indexOf(p.stage) >= 0; });
    if (!schools.length) { GZ.toast("没有具备「" + p.stage + "」学段的学校"); return; }
    var opts = schools.map(function (s) {
      return `<option value="${s.id}"${s.id === st.schoolId ? " selected" : ""}>${GZ.esc(s.name)} · ${s.stages.join(" / ")}</option>`;
    }).join("");
    var body = `<form id="migrate-form" data-action="promoteStudent" data-id="${st.id}" class="gc-stack">` +
      `<div class="gc-note-box">学生：<b>${GZ.esc(st.name)}</b> · 当前 ${GZ.esc(GZ.schoolName(st.schoolId))} ${GZ.esc(st.stage)} · ${GZ.esc(st.grade)} → 目标 ${GZ.esc(p.stage)} · ${GZ.esc(p.grade)}</div>` +
      `<div class="field"><span>目标学校（须具备 ${GZ.esc(p.stage)} 学段）</span><select name="schoolId" required>${opts}</select></div>` +
      `<p class="gc-modal-note">跨校时原校教师不再自动拥有该学生访问权限；学生账号与历史记录完整保留。本操作会写入审计留痕。</p></form>`;
    GZ.openModal(GZ.modal("办理学段升学迁移", body, `<button class="btn btn-ghost" type="button" data-modal-close>取消</button><button class="btn btn-primary" type="submit" form="migrate-form">确认迁移</button>`));
  };
  GZ.actions.promoteStudent = function (el) {
    var fd = new FormData(el);
    var res = GZ.promoteStudent(GZ.user, el.getAttribute("data-id"), String(fd.get("schoolId") || ""));
    if (!res.ok) { GZ.toast(res.msg); return; }
    GZ.closeModal();
    GZ.toast("已办理 " + res.student.name + " 的学段升学迁移：" + res.target.stage + " · " + res.target.grade + " · " + res.targetSchool.name);
    GZ.render();
  };

  /* ---------- 演示说明 ---------- */
  GZ.views.about = function (user, state) {
    var accounts = GZ.data.users.slice().sort(function (a, b) {
      var order = { teacher: 0, admin: 1, researcher: 2, student: 3, parent: 4 };
      return (order[a.role] || 9) - (order[b.role] || 9);
    });
    var accRows = accounts.map(function (u) {
      return `<tr><td class="gc-mono">${GZ.esc(u.account)}</td><td>${GZ.esc(u.name)}</td><td>${GZ.esc(GZ.roleLabel(u))}</td></tr>`;
    }).join("");
    var paint = GZ.firstPaintMs == null ? "—" : GZ.firstPaintMs + " ms";
    var html = GZ.pageHead("演示说明", "依据《广州市五大学科奥赛管理平台方案》制作的静态演示 Demo，覆盖「一个入口、三层空间、一个记录本」的主要构想。") +
      `<div class="gc-two">` +
      GZ.panelHTML("项目定位", `<div class="gc-muted">依托「广州市青少年科技教育网」的统一入口设计，不新增账号、不提供注册；按小学、初中、高中三层空间组织业务；以学生成长记录本贯穿筛查、训练、初筛、报名、成绩、证书与学段迁移。</div><div class="gc-divider"></div><div class="gc-muted">小学只看苗：筛查与启蒙活动只记录参与和观察，不排名、不下结论。初中做 CSP-J/S 训练与兴趣发现，校内初筛只用于体验资格。高中统一管理五科赛事报名、审核、成绩与证书。</div>`) +
      GZ.panelHTML("已覆盖的功能", `<div class="gc-muted" style="line-height:1.95">· 统一登录与五类角色：学生、教师 / 教练、学校管理员、市 / 区教研员、家长；<br>· 小学：筛查轮次与 5 项小任务、计算思维启蒙活动、GESP 记录、观察短语；<br>· 初中：CSP-J/S 训练与模拟判题、学校 × 学段题库隔离、NOIP 体验资格校内初筛、兴趣方向；<br>· 高中：五科赛事发布、报名、审核、成绩录入与证书生成 / 下载；<br>· 资格规则引擎与可配置规则（GESP 免考、CSP-S 门槛、学段限制、NOIP 初筛线）；<br>· 成长记录本、学段升学迁移、跨校查询审批与留痕；<br>· 小学筛查批量导出审批与 CSV 下载、区域 / 学校汇总报表、旧竞赛数据模板导入；<br>· 命题分析平台（教师 / 管理员 / 教研员）：五学科 × 三学段、命题设计、多维细目表、匿名试答、诊断报告、题目分析、HTML / CSV 导出、小学观察任务。</div>`) +
      `</div>` +
      `<div class="gc-two" style="margin-top:14px">` +
      GZ.panelHTML("演示边界（请先阅读）", `<div class="gc-muted" style="line-height:1.95">· 仅静态前端 + 浏览器 localStorage，无后端、无真实数据库；<br>· 不接入真实统一身份认证与真实学籍系统，登录为演示账号；<br>· 不执行真实代码：判题仅检查输出语句与关键词匹配，页面明确标注「模拟判题」；正式版对接 HydroOJ 执行真实评测；<br>· 证书、赛事编号、审批流程均为演示数据，证书为非正式文件；<br>· 未做真实并发、安全等保与性能压测；页面中的并发和时限仅为方案设计目标；<br>· 不发送真实短信 / 邮件 / 通知，通知由当前数据派生；<br>· 所有权限校验均在浏览器端演示，正式版须在服务端实现统一鉴权与审计；<br>· 命题分析平台的题库为演示原创题、非竞赛真题，不接 AI 命题；试答匿名、不关联学生账号，也不写入成长记录；导出为自包含 HTML / CSV；分析统计基于演示样本，仅作教研参考；小学段仅做观察任务，不评分、不排名、不下结论。</div>`) +
      GZ.panelHTML("正式建设选型（方案目标）", `<div class="gc-muted" style="line-height:1.95">· 建议技术栈：Java + HydroKit / HydroOJ；<br>· 真实 OJ 判题：接入 HydroOJ 执行真实代码评测，目标评测时限 30s / 60s；<br>· 并发设计指标：300 / 200（按方案设计目标，本 Demo 未做真实压测）；<br>· 网络安全：按等保三级目标建设（本 Demo 未落地验证）；<br>· 身份：接入科技教育网统一身份，不再新增账号体系；<br>· 数据：资格规则、审批留痕、导入批次等在正式版中应由服务端保存并审计。</div>`) +
      `</div>` +
      `<div class="gc-two" style="margin-top:14px">` +
      GZ.panelHTML("本地数据与运行信息", `<dl class="gc-kv"><dt>数据键</dt><dd class="gc-mono">gzol_demo_v1</dd><dt>会话键</dt><dd class="gc-mono">gzol_demo_session</dd><dt>演示日期</dt><dd>${GZ.esc(GZ.data.meta.today)}（固定演示日，避免真实日期影响资格判断）</dd><dt>当前学期</dt><dd>${GZ.esc(GZ.data.meta.semester)}</dd><dt>首屏渲染耗时</dt><dd>${GZ.esc(paint)}（performance.now()，本机静态文件实测，不含网络请求）</dd></dl><div class="gc-row" style="margin-top:12px"><button class="btn btn-danger btn-sm" type="button" data-action="resetDemo">重置演示数据</button><a class="btn btn-ghost btn-sm" href="README.md">查看 README.md</a></div><p class="gc-modal-note">重置会清空本机保存的所有演示操作并恢复种子数据；图标全部为内联 SVG，不使用 emoji、外链字体或 CDN。</p>`) +
      GZ.panelHTML("演示账号（统一密码 12345678）", `<div class="gc-table-wrap" style="box-shadow:none"><div class="gc-table-scroll"><table class="gc-table"><thead><tr><th>账号</th><th>姓名</th><th>角色</th></tr></thead><tbody>${accRows}</tbody></table></div></div><p class="gc-modal-note">登录页可直接一键进入 8 个演示账号；其余账号可手动输入。家长账号仅查看脱敏后的参与情况。</p>`) +
      `</div>` +
      `<p class="gc-modal-note">本页面中的功能覆盖清单与演示边界为演示环境自述；如与《方案》原文有出入，以方案原文为准。</p>`;
    return html;
  };
  /* ---------- 审批中心 ---------- */
  function approvalBadge(ap) {
    var tone = ap.status === "pending" ? "warning" : ap.status === "approved" ? "success" : "danger";
    var label = ap.status === "pending" ? "待审批" : ap.status === "approved" ? "已通过" : "已驳回";
    return GZ.badge(label, tone);
  }
  function approvalSummary(ap) {
    if (ap.type === "primary_export") {
      var round = GZ.screeningById(ap.screeningId);
      return "筛查轮次：" + (round ? round.title : "—") + " · 学生数：" + (ap.studentIds || []).length;
    }
    var st = GZ.studentById(ap.studentId);
    return "目标学生：" + (st ? st.name + " · " + GZ.schoolName(st.schoolId) : "—") + (ap.targetSchoolId ? " · 目标学校：" + GZ.schoolName(ap.targetSchoolId) : "");
  }
  function approvalCardHTML(ap, viewer, isCity, pendingActions) {
    var applicant = GZ.userById(ap.applicantId);
    var applicantSchool = applicant ? GZ.schoolName(applicant.schoolId) : "";
    var meta = "申请人：" + (applicant ? applicant.name + "（" + GZ.roleLabel(applicant) + "）" : "—") + (applicantSchool ? " · " + applicantSchool : "") + " · 提交：" + ap.createdAt;
    if (ap.reviewedAt) meta += " · 审核：" + ap.reviewedAt + (ap.reviewedBy ? "（" + ((GZ.userById(ap.reviewedBy) || {}).name || "") + "）" : "");
    var info = approvalSummary(ap);
    if (ap.status === "rejected" && ap.reviewNote) info += " · 审批意见：" + ap.reviewNote;
    if (ap.status === "approved" && ap.reviewNote) info += " · 审批意见：" + ap.reviewNote;
    var actions = "";
    if (isCity && pendingActions && ap.status === "pending") {
      actions += `<button class="btn btn-primary btn-sm" type="button" data-action="approveApproval" data-id="${ap.id}">通过</button><button class="btn btn-danger btn-sm" type="button" data-action="openRejectApproval" data-id="${ap.id}">驳回</button>`;
    }
    var canDownload = ap.type === "primary_export" && ap.status === "approved" && (isCity || ap.applicantId === viewer.id);
    if (canDownload) actions += `<button class="btn btn-primary btn-sm" type="button" data-action="downloadApproval" data-id="${ap.id}">下载 CSV</button>`;
    var canViewCross = ap.type === "cross_school" && ap.status === "approved" && (isCity || ap.applicantId === viewer.id);
    if (canViewCross && GZ.studentById(ap.studentId)) actions += `<button class="btn btn-ghost btn-sm" type="button" data-action="viewGrowth" data-id="${ap.studentId}">查看成长记录</button>`;
    return `<div class="gc-req"><div class="gc-req-head"><b>${GZ.esc(ap.title)}</b>${approvalBadge(ap)}${ap.type === "primary_export" ? GZ.badge("批量导出", "accent") : GZ.badge("跨校查询", "primary")}</div><div class="gc-req-meta">${GZ.esc(meta)}<br>${GZ.esc(info)}<br>用途 / 理由：${GZ.esc(ap.reason || "—")}</div>${actions ? `<div class="gc-req-actions">${actions}</div>` : ""}</div>`;
  }
  GZ.views.approvals = function (user, state) {
    if (!GZ.isStaff(user)) return `<div class="gc-panel">${GZ.emptyHTML("当前身份无法访问审批中心。", "lock")}</div>`;
    var isCity = user.role === "researcher" && user.level === "city";
    var isDistrict = user.role === "researcher" && user.level === "district";
    var canApplyExport = user.role === "teacher" || user.role === "admin";
    var canApplyCross = user.role === "teacher" || user.role === "admin" || isDistrict;
    var primaryCount = GZ.scopeStudents(user).filter(function (s) { return s.stage === "小学"; }).length;
    var parts = [];
    if (canApplyExport || canApplyCross) {
      var applyBody = `<div class="gc-muted">小学段批量导出与跨校查询须经市级教研员审批；申请、审批、下载 / 查看都会写入审计留痕。</div><div class="gc-row" style="margin-top:10px">` +
        (canApplyExport && primaryCount > 0 ? `<button class="btn btn-primary btn-sm" type="button" data-action="openExportRequest">申请小学筛查批量导出</button>` : "") +
        (canApplyCross ? `<button class="btn btn-ghost btn-sm" type="button" data-action="openCrossRequest">申请跨校查询</button>` : "") +
        `</div>` +
        (canApplyExport && primaryCount === 0 ? `<p class="gc-modal-note">当前范围内没有小学学生，无法发起小学筛查批量导出。</p>` : "") +
        (isDistrict ? `<p class="gc-modal-note">区教研员跨校查询仅适用于本区以外的学校；本区学生可直接查看。</p>` : "");
      parts.push(GZ.panelHTML("发起申请", applyBody));
    }
    if (isCity) {
      var pend = GZ.data.approvals.filter(function (a) { return a.status === "pending"; }).slice().sort(function (a, b) { return a.createdAt < b.createdAt ? -1 : 1; });
      parts.push(GZ.panelHTML("待我审批", pend.length ? pend.map(function (ap) { return approvalCardHTML(ap, user, true, true); }).join("") : GZ.emptyHTML("目前没有待审批的申请。", "check"), `<span class="gc-small">共 ${pend.length} 项</span>`));
      var all = GZ.data.approvals.slice().sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; });
      parts.push(GZ.panelHTML("申请记录", all.length ? all.map(function (ap) { return approvalCardHTML(ap, user, true, false); }).join("") : GZ.emptyHTML("暂无申请记录。", "lock")));
    } else {
      var mine = GZ.data.approvals.filter(function (a) { return a.applicantId === user.id; }).slice().sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; });
      parts.push(GZ.panelHTML("我的申请", mine.length ? mine.map(function (ap) { return approvalCardHTML(ap, user, false, false); }).join("") : GZ.emptyHTML("还没有提交过申请。", "lock")));
    }
    var traceActions = { "申请导出": true, "申请跨校查询": true, "审批通过": true, "审批驳回": true, "导出下载": true, "市级查询": true, "跨校查询": true };
    var logs = GZ.logsFor(user).filter(function (l) { return traceActions[l.action]; }).slice(0, 30);
    var logsHtml = logs.length ? logs.map(function (l) {
      return `<div class="gc-log"><time>${GZ.esc(l.time)}</time><div><b>${GZ.esc(l.action)}</b> · ${GZ.esc(l.actorName)}<p>${GZ.esc(l.detail)}</p></div></div>`;
    }).join("") : GZ.emptyHTML("暂无审批与查询留痕。", "lock");
    parts.push(GZ.panelHTML("审批与查询留痕", logsHtml));
    return GZ.pageHead("审批中心", "小学段批量导出与跨校查询须经市级教研员审批并留痕；审批通过后按权限下载 / 查看。", isCity ? `<span class="badge badge-primary">市级教研员 · 审批人</span>` : "") + `<div class="gc-stack">${parts.join("")}</div>` +
      `<p class="gc-modal-note">导出文件仅包含学生姓名、学校、年级、筛查轮次、参与状态与观察记录，不含分数、排名或结论标签；家长端不提供导出。</p>`;
  };
  GZ.actions.openExportRequest = function () {
    var user = GZ.user;
    if (!(user.role === "teacher" || user.role === "admin")) { GZ.toast("只有教师或学校管理员可以申请小学筛查批量导出"); return; }
    var primary = GZ.scopeStudents(user).filter(function (s) { return s.stage === "小学"; });
    if (!primary.length) { GZ.toast("当前范围内没有小学学段学生，无法申请导出"); return; }
    var opts = GZ.data.screenings.map(function (r) {
      return `<option value="${r.id}">${GZ.esc(r.title)}（${GZ.esc(r.status)}）</option>`;
    }).join("");
    var body = `<form id="export-form" data-action="submitExportRequest" class="gc-stack">` +
      `<div class="gc-note-box">导出范围：当前身份范围内的小学学生（共 ${primary.length} 名：${GZ.esc(primary.map(function (s) { return s.name; }).join("、"))}）。</div>` +
      `<div class="field"><span>筛查轮次</span><select name="screeningId" required>${opts}</select></div>` +
      `<div class="field"><span>导出用途（必填）</span><textarea name="reason" required placeholder="如：期末教学观察汇总、学校教学工作检查"></textarea></div>` +
      `<p class="gc-modal-note">提交后等待市级教研员审批；审批通过前不提供下载。每次下载都会写入审计留痕。</p></form>`;
    GZ.openModal(GZ.modal("申请小学筛查批量导出", body, `<button class="btn btn-ghost" type="button" data-modal-close>取消</button><button class="btn btn-primary" type="submit" form="export-form">提交申请</button>`));
  };
  GZ.actions.submitExportRequest = function (el) {
    var fd = new FormData(el);
    var res = GZ.createExportRequest(GZ.user, String(fd.get("screeningId") || ""), String(fd.get("reason") || ""));
    if (!res.ok) { GZ.toast(res.msg); return; }
    GZ.closeModal(); GZ.toast("导出申请已提交，等待市级教研员审批"); GZ.render();
  };
  GZ.actions.openCrossRequest = function () {
    var user = GZ.user;
    var allowed = user.role === "teacher" || user.role === "admin" || (user.role === "researcher" && user.level === "district");
    if (!allowed) { GZ.toast("当前身份不能发起跨校查询申请"); return; }
    var baseIds = {};
    GZ.scopeStudents(user).forEach(function (s) { baseIds[s.id] = true; });
    var existing = {};
    GZ.data.approvals.forEach(function (a) { if (a.type === "cross_school" && a.applicantId === user.id && (a.status === "pending" || a.status === "approved")) existing[a.studentId] = true; });
    var cands = GZ.data.students.filter(function (s) { return !baseIds[s.id] && !existing[s.id]; });
    if (!cands.length) { GZ.toast("暂无可申请跨校查询的学生（本校本区学生可直接查看，已有待审批或已通过申请的除外）"); return; }
    var opts = cands.map(function (s) {
      return `<option value="${s.id}">${GZ.esc(s.name)} · ${GZ.esc(GZ.schoolName(s.schoolId))} · ${GZ.esc(s.stage)} · ${GZ.esc(s.grade)}</option>`;
    }).join("");
    var body = `<form id="cross-form" data-action="submitCrossRequest" class="gc-stack">` +
      `<div class="gc-note-box">跨校查询仅用于确有需要的教育管理场景；提交后由市级教研员审批，通过后你可以在成长记录本中查看该学生记录，每次查看都会留痕。</div>` +
      `<div class="field"><span>目标学生（本校 / 本区以外）</span><select name="studentId" required>${opts}</select></div>` +
      `<div class="field"><span>查询理由（必填）</span><textarea name="reason" required placeholder="如：了解学生初中阶段训练基础（拟接收转入）"></textarea></div></form>`;
    GZ.openModal(GZ.modal("申请跨校查询", body, `<button class="btn btn-ghost" type="button" data-modal-close>取消</button><button class="btn btn-primary" type="submit" form="cross-form">提交申请</button>`));
  };
  GZ.actions.submitCrossRequest = function (el) {
    var fd = new FormData(el);
    var res = GZ.createCrossRequest(GZ.user, String(fd.get("studentId") || ""), String(fd.get("reason") || ""));
    if (!res.ok) { GZ.toast(res.msg); return; }
    GZ.closeModal(); GZ.toast("跨校查询申请已提交，等待市级教研员审批"); GZ.render();
  };
  GZ.actions.approveApproval = function (el) {
    var res = GZ.reviewApproval(GZ.user, el.getAttribute("data-id"), "approved", "");
    if (!res.ok) { GZ.toast(res.msg); return; }
    GZ.toast("已通过审批"); GZ.render();
  };
  GZ.actions.openRejectApproval = function (el) {
    var user = GZ.user;
    if (!(user.role === "researcher" && user.level === "city")) { GZ.toast("只有市级教研员可以审批"); return; }
    var id = el.getAttribute("data-id");
    var ap = null;
    GZ.data.approvals.forEach(function (a) { if (a.id === id) ap = a; });
    if (!ap) return;
    var body = `<form id="approval-reject-form" data-action="rejectApproval" data-id="${id}" class="gc-stack">` +
      `<p class="gc-muted" style="margin:0">申请：${GZ.esc(ap.title)} · ${GZ.esc(approvalSummary(ap))}</p>` +
      `<div class="field"><span>审批意见（驳回必填）</span><textarea name="note" required placeholder="说明驳回原因与补充要求"></textarea></div></form>`;
    GZ.openModal(GZ.modal("驳回申请", body, `<button class="btn btn-ghost" type="button" data-modal-close>取消</button><button class="btn btn-danger" type="submit" form="approval-reject-form">确认驳回</button>`));
  };
  GZ.actions.rejectApproval = function (el) {
    var fd = new FormData(el);
    var res = GZ.reviewApproval(GZ.user, el.getAttribute("data-id"), "rejected", String(fd.get("note") || ""));
    if (!res.ok) { GZ.toast(res.msg); return; }
    GZ.closeModal(); GZ.toast("申请已驳回"); GZ.render();
  };
  GZ.actions.downloadApproval = function (el) {
    var res = GZ.approvalCSV(GZ.user, el.getAttribute("data-id"));
    if (!res.ok) { GZ.toast(res.msg); return; }
    GZ.downloadFile(res.filename, res.csv, "text/csv;charset=utf-8");
    GZ.toast("已开始下载 CSV（含观察记录，不含分数与排名）");
    GZ.render();
  };

  /* ---------- 区域 / 学校报表 ---------- */
  GZ.buildReport = function (user, stageFilter) {
    var stage = stageFilter || "全部";
    if (["全部", "小学", "初中", "高中"].indexOf(stage) < 0) stage = "全部";
    var allScope = GZ.scopeStudents(user);
    var students = stage === "全部" ? allScope.slice() : allScope.filter(function (s) { return s.stage === stage; });
    var ids = {};
    students.forEach(function (s) { ids[s.id] = true; });
    var regs = GZ.data.registrations.filter(function (r) { return ids[r.studentId]; });
    var validRegs = regs.filter(function (r) { return r.status !== "rejected"; });
    var certs = regs.filter(function (r) { return r.certNo; });
    var byStage = { "小学": 0, "初中": 0, "高中": 0 };
    students.forEach(function (s) { if (byStage[s.stage] !== undefined) byStage[s.stage] += 1; });
    var bySubject = { "数学": 0, "物理": 0, "化学": 0, "生物": 0, "信息学": 0 };
    validRegs.forEach(function (r) {
      var ev = GZ.eventById(r.eventId);
      if (ev && bySubject[ev.subject] !== undefined) bySubject[ev.subject] += 1;
    });
    var primary = students.filter(function (s) { return s.stage === "小学"; });
    var primaryIds = {};
    primary.forEach(function (s) { primaryIds[s.id] = true; });
    var participatedMap = {};
    GZ.data.screeningParticipants.forEach(function (p) { if (primaryIds[p.studentId]) participatedMap[p.studentId] = true; });
    var participated = Object.keys(participatedMap).length;
    var coverage = primary.length ? GZ.percent(participated, primary.length) : null;
    var scopeSchools;
    if (user.role === "admin") scopeSchools = GZ.data.schools.filter(function (sc) { return sc.id === user.schoolId; });
    else if (user.role === "researcher") scopeSchools = GZ.data.schools.filter(function (sc) { return user.level === "city" || sc.district === user.district; });
    else scopeSchools = GZ.data.schools.slice();
    var schoolRows = scopeSchools.map(function (sc) {
      var list = students.filter(function (s) { return s.schoolId === sc.id; });
      var sIds = {};
      list.forEach(function (s) { sIds[s.id] = true; });
      var sPrimary = list.filter(function (s) { return s.stage === "小学"; });
      var sPrimaryIds = {};
      sPrimary.forEach(function (s) { sPrimaryIds[s.id] = true; });
      var sPartMap = {};
      GZ.data.screeningParticipants.forEach(function (p) { if (sPrimaryIds[p.studentId]) sPartMap[p.studentId] = true; });
      var sValid = validRegs.filter(function (r) { return sIds[r.studentId]; });
      var sCerts = sValid.filter(function (r) { return r.certNo; });
      return { id: sc.id, name: sc.name, students: list.length, primary: sPrimary.length, participants: Object.keys(sPartMap).length, participation: sPrimary.length ? GZ.percent(Object.keys(sPartMap).length, sPrimary.length) : null, validRegs: sValid.length, certs: sCerts.length };
    });
    var scopeLabel;
    if (user.role === "admin") scopeLabel = GZ.schoolName(user.schoolId);
    else if (user.role === "researcher") scopeLabel = user.level === "city" ? "广州市（全市）" : (user.district || "") + "（本区）";
    else scopeLabel = "当前范围";
    return { stage: stage, scopeLabel: scopeLabel, allCount: allScope.length, students: students, byStage: byStage, bySubject: bySubject, validRegsCount: validRegs.length, certsCount: certs.length, primaryTotal: primary.length, participated: participated, screeningCoverage: coverage, schoolRows: schoolRows };
  };
  GZ.views.report = function (user, state) {
    if (!(user.role === "admin" || user.role === "researcher")) return `<div class="gc-panel">${GZ.emptyHTML("当前身份无法访问区域报表。", "chart")}</div>`;
    var stage = state.reportStage || "全部";
    var rep = GZ.buildReport(user, stage);
    if (["全部", "小学", "初中", "高中"].indexOf(stage) < 0) stage = "全部";
    var isResearcher = user.role === "researcher";
    var actions = isResearcher ? `<button class="btn btn-primary btn-sm" type="button" data-action="downloadReport">导出汇总 CSV</button>` : `<button class="btn btn-ghost btn-sm" type="button" data-action="goto" data-route="approvals">前往审批中心</button>`;
    var stats = `<div class="gc-stats">` + GZ.statHTML("users", "", "学生数", rep.students.length, "当前范围 · 学段：" + rep.stage) + GZ.statHTML("leaf", "i2", "筛查参与率", rep.screeningCoverage == null ? "—" : rep.screeningCoverage + "%", rep.primaryTotal ? "覆盖 " + rep.participated + " / " + rep.primaryTotal + " 名小学学生" : "当前范围无小学学生") + GZ.statHTML("file", "i3", "有效报名", rep.validRegsCount, "待审核 + 已通过，不含已驳回") + GZ.statHTML("award", "i4", "证书", rep.certsCount, "已生成证书") + `</div>`;
    var stageLabels = ["小学", "初中", "高中"];
    var maxStage = 1;
    stageLabels.forEach(function (k) { if (rep.byStage[k] > maxStage) maxStage = rep.byStage[k]; });
    var stageBars = stageLabels.map(function (k, i) {
      return `<div class="gc-bar-row"><span class="gc-bar-label">${k}</span><span class="gc-bar-track"><span class="gc-bar-fill c${i + 1}" style="width:${Math.round(rep.byStage[k] / maxStage * 100)}%"></span></span><span class="gc-bar-val">${rep.byStage[k]}</span></div>`;
    }).join("");
    var subjectOrder = [["信息学", "c1"], ["数学", "c2"], ["物理", "c3"], ["化学", "c4"], ["生物", "c5"]];
    var maxSub = 1;
    subjectOrder.forEach(function (pair) { if (rep.bySubject[pair[0]] > maxSub) maxSub = rep.bySubject[pair[0]]; });
    var subBars = subjectOrder.map(function (pair) {
      var n = rep.bySubject[pair[0]];
      return `<div class="gc-bar-row"><span class="gc-bar-label">${pair[0]}</span><span class="gc-bar-track"><span class="gc-bar-fill ${pair[1]}" style="width:${Math.round(n / maxSub * 100)}%"></span></span><span class="gc-bar-val">${n}</span></div>`;
    }).join("");
    var tabs = ["全部", "小学", "初中", "高中"].map(function (t) { return `<button class="tab${t === rep.stage ? " active" : ""}" type="button" data-action="reportStage" data-stage="${t}">${t}</button>`; }).join("");
    var schoolRows = rep.schoolRows.map(function (r) {
      return `<tr><td><b>${GZ.esc(r.name)}</b></td><td class="num">${r.students}</td><td>${r.primary ? r.participants + " / " + r.primary : "—"}</td><td>${r.participation == null ? "—" : r.participation + "%"}</td><td>${r.validRegs}</td><td>${r.certs}</td></tr>`;
    }).join("");
    var note = user.role === "admin" ? `<div class="gc-note-box warn">管理员账号不直接导出区域汇总；如需小学筛查批量导出，请到审批中心提交申请，经市级教研员审批后下载（导出文件不含分数与排名）。</div>` : "";
    return GZ.pageHead("区域报表", "按当前身份范围（学校 / 区 / 市）汇总，不排名、不展示学生个人成绩。", actions) +
      `<div class="gc-toolbar"><div class="tabs">${tabs}</div><span class="gc-small">统计范围：${GZ.esc(rep.scopeLabel)} · 学段筛选：${GZ.esc(rep.stage)}</span></div>` + note + stats +
      `<div class="gc-two">` +
      GZ.panelHTML("学段分布（当前筛选）", stageBars, `<span class="gc-small">${GZ.esc(rep.scopeLabel)}</span>`) +
      GZ.panelHTML("五科有效报名分布", subBars, `<span class="gc-small">只汇总，不排名</span>`) +
      `</div>` +
      GZ.panelHTML("各校汇总（当前筛选）", rep.schoolRows.length ? `<div class="gc-table-wrap" style="box-shadow:none"><div class="gc-table-scroll"><table class="gc-table"><thead><tr><th>学校</th><th>学生数</th><th>小学筛查参与</th><th>筛查参与率</th><th>有效报名</th><th>证书</th></tr></thead><tbody>${schoolRows}</tbody></table></div></div>` : GZ.emptyHTML("当前范围暂无学校数据。", "school")) +
      `<p class="gc-modal-note">统计口径：有效报名 = 待审核 + 已通过（不含已驳回）；筛查参与率 = 至少参与过一轮筛查的小学学生数 / 范围内小学学生数；证书按已生成证书的报名统计。本页只做汇总，不展示个人分数、奖项与排名。</p>`;
  };
  GZ.actions.reportStage = function (el) {
    GZ.state.reportStage = el.getAttribute("data-stage") || "全部";
    GZ.render();
  };
  GZ.actions.downloadReport = function () {
    var user = GZ.user;
    if (user.role !== "researcher") { GZ.toast("仅市 / 区教研员可直接导出区域汇总；管理员请到审批中心提交申请"); return; }
    var rep = GZ.buildReport(user, GZ.state.reportStage || "全部");
    var rows = [];
    rows.push(["统计范围", rep.scopeLabel, "学段筛选", rep.stage]);
    rows.push([]);
    rows.push(["学校", "学生数", "小学筛查参与人数", "小学筛查参与率", "有效报名数", "证书数"]);
    rep.schoolRows.forEach(function (r) { rows.push([r.name, r.students, r.primary ? r.participants : "", r.participation == null ? "" : r.participation + "%", r.validRegs, r.certs]); });
    rows.push([]);
    rows.push(["学段", "学生数"]);
    ["小学", "初中", "高中"].forEach(function (k) { rows.push([k, rep.byStage[k]]); });
    rows.push([]);
    rows.push(["学科", "有效报名数"]);
    ["信息学", "数学", "物理", "化学", "生物"].forEach(function (k) { rows.push([k, rep.bySubject[k]]); });
    var csv = GZ.toCSV(rows);
    GZ.addLog("报表导出", "导出 " + rep.scopeLabel + " 区域 / 学校汇总报表（学段筛选：" + rep.stage + "；仅汇总，不含个人成绩）", { schoolId: user.schoolId || null });
    GZ.save();
    GZ.downloadFile("区域汇总_" + rep.scopeLabel + "_" + rep.stage + ".csv", csv, "text/csv;charset=utf-8");
    GZ.toast("已开始下载区域汇总 CSV");
  };

  /* ---------- 旧竞赛数据导入（仅市级教研员） ---------- */
  GZ.views.import = function (user, state) {
    if (!(user.role === "researcher" && user.level === "city")) return `<div class="gc-panel">${GZ.emptyHTML("只有市级教研员可以导入旧竞赛数据。", "upload")}</div>`;
    var res = state.importResult;
    var resultHtml = "";
    if (res) {
      if (res.fatal) {
        resultHtml = `<div class="gc-note-box danger">${GZ.esc(res.fatal)}</div>`;
      } else {
        var rowHtml = (res.rows || []).map(function (r) {
          var tone = r.status === "ok" ? "success" : r.status === "skip" ? "warning" : "danger";
          var label = r.status === "ok" ? "成功" : r.status === "skip" ? "跳过" : "错误";
          return `<tr><td>${r.line}</td><td>${GZ.esc(r.name || "—")}</td><td>${GZ.esc(r.school || "—")}</td><td>${GZ.badge(label, tone)}</td><td>${GZ.esc(r.message || "")}</td></tr>`;
        }).join("");
        resultHtml = `<div class="gc-row" style="margin-bottom:10px">${GZ.badge("成功 " + res.okCount, "success")}${GZ.badge("跳过重复 " + res.skipCount, "warning")}${GZ.badge("错误 " + res.errCount, "danger")}${res.batchId ? `<span class="gc-small">批次：${GZ.esc(res.batchId)}</span>` : ""}</div>` +
          ((res.rows || []).length ? `<div class="gc-table-wrap"><div class="gc-table-scroll"><table class="gc-table"><thead><tr><th>行号</th><th>姓名</th><th>学校</th><th>结果</th><th>说明</th></tr></thead><tbody>${rowHtml}</tbody></table></div></div>` : GZ.emptyHTML("没有可处理的数据行。", "upload"));
      }
    }
    var batches = GZ.data.importBatches.slice().sort(function (a, b) { return a.time < b.time ? 1 : -1; });
    var batchRows = batches.map(function (b) {
      var by = GZ.userById(b.by);
      return `<tr><td>${GZ.esc(b.time)}</td><td>${GZ.esc(by ? by.name : "—")}</td><td>${GZ.badge("成功 " + b.okCount, "success")} ${GZ.badge("跳过 " + b.skipCount, "warning")} ${GZ.badge("错误 " + b.errCount, "danger")}</td></tr>`;
    }).join("");
    var batchesHtml = batches.length ? `<div class="gc-table-wrap"><div class="gc-table-scroll"><table class="gc-table"><thead><tr><th>导入时间</th><th>操作人</th><th>结果</th></tr></thead><tbody>${batchRows}</tbody></table></div></div>` : GZ.emptyHTML("暂无导入批次。", "upload");
    return GZ.pageHead("旧竞赛数据导入", "仅市级教研员可导入；不自动创建学生账号，重复记录自动跳过。") +
      `<div class="gc-note-box">模板列顺序：<b>学段,学校,姓名,学科,赛事名称,年份,奖项</b>。学段须为 小学 / 初中 / 高中；学校与学生须已存在；学科须为数学 / 物理 / 化学 / 生物 / 信息学；年份为 4 位数字；奖项必填。重复判定：同一学生 + 赛事名称 + 年份 + 奖项（历史导入与本批内均去重）。导入成功的记录进入学生成长记录本（来源标注「旧数据导入」）。</div>` +
      `<div class="gc-panel"><div class="gc-ph"><h3>粘贴 CSV 数据</h3><span class="gc-small">第一行须为表头</span></div>` +
      `<textarea class="gc-code" data-import-text spellcheck="false" placeholder="学段,学校,姓名,学科,赛事名称,年份,奖项">${GZ.esc(state.importText || "")}</textarea>` +
      `<div class="gc-row" style="margin-top:10px"><button class="btn btn-ghost btn-sm" type="button" data-action="loadImportSample">载入示例</button><button class="btn btn-ghost btn-sm" type="button" data-action="downloadImportTemplate">下载模板</button><button class="btn btn-primary btn-sm" type="button" data-action="runImport">开始导入</button><span class="gc-small">示例包含正常行、重复行与两类错误行，便于查看校验效果。</span></div></div>` +
      (resultHtml ? GZ.panelHTML("本次导入结果", resultHtml) : "") +
      GZ.panelHTML("最近导入批次", batchesHtml) +
      `<p class="gc-modal-note">演示环境导入的批次记录保存在本机 localStorage；正式版应在服务端记录导入批次、操作人与逐行校验结果。</p>`;
  };
  GZ.actions.loadImportSample = function () {
    if (!(GZ.user.role === "researcher" && GZ.user.level === "city")) { GZ.toast("只有市级教研员可以使用示例数据"); return; }
    GZ.state.importText = GZ.IMPORT_SAMPLE;
    GZ.state.importResult = null;
    GZ.render();
  };
  GZ.actions.downloadImportTemplate = function () {
    if (!(GZ.user.role === "researcher" && GZ.user.level === "city")) { GZ.toast("只有市级教研员可以下载导入模板"); return; }
    GZ.downloadFile("旧竞赛数据导入模板.csv", GZ.toCSV([["学段", "学校", "姓名", "学科", "赛事名称", "年份", "奖项"]]), "text/csv;charset=utf-8");
    GZ.toast("导入模板已开始下载");
  };
  GZ.actions.runImport = function () {
    if (!(GZ.user.role === "researcher" && GZ.user.level === "city")) { GZ.toast("只有市级教研员可以导入旧竞赛数据"); return; }
    var ta = document.querySelector("textarea[data-import-text]");
    var text = ta ? ta.value : (GZ.state.importText || "");
    GZ.state.importText = text;
    var res = GZ.importCSV(GZ.user, text);
    GZ.state.importResult = res;
    if (!res.fatal) GZ.toast("导入完成：成功 " + res.okCount + " 条，跳过 " + res.skipCount + " 条，错误 " + res.errCount + " 条");
    GZ.render();
  };
})();
