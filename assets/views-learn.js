(function () {
  "use strict";
  var GZ = window.GZ = window.GZ || {};
  GZ.views = GZ.views || {};
  GZ.actions = GZ.actions || {};
  function roundBadge(status) {
    return GZ.badge(status, status === "进行中" ? "warning" : "muted");
  }
  function gespTone(n) { return n ? "success" : "muted"; }

  /* ---------- 小学成长空间 ---------- */
  GZ.views.primary = function (user, state) {
    if (GZ.isStaff(user)) return primaryStaff(user, state);
    var st = user.role === "student" ? GZ.studentById(user.studentId) : GZ.studentById(user.childId);
    if (!st || st.stage !== "小学") return `<div class="gc-panel">${GZ.emptyHTML("当前学段不在小学成长空间。", "leaf")}</div>`;
    return primaryLearner(user, state, st);
  };
  function primaryStaff(user, state) {
    var primary = GZ.scopeStudents(user).filter(function (s) { return s.stage === "小学"; });
    var canGesp = user.role === "teacher" || user.role === "admin";
    var rounds = GZ.data.screenings.slice().sort(function (a, b) {
      var order = { "进行中": 0, "已结束": 1 };
      return (order[a.status] - order[b.status]) || (a.start < b.start ? 1 : -1);
    });
    var activeCount = rounds.filter(function (r) { return r.status === "进行中"; }).length;
    var participationCount = primary.filter(function (s) { return GZ.data.screeningParticipants.some(function (p) { return p.studentId === s.id; }); }).length;
    var gespCount = 0;
    primary.forEach(function (s) { gespCount += GZ.data.gesps.filter(function (g) { return g.studentId === s.id; }).length; });
    var roundHtml = rounds.map(function (round) {
      var eligible = primary.filter(function (s) { return round.grades.indexOf(s.grade) >= 0; });
      var eligibleIds = eligible.map(function (s) { return s.id; });
      var done = GZ.data.screeningParticipants.filter(function (p) { return p.screeningId === round.id && eligibleIds.indexOf(p.studentId) >= 0; });
      var doneIds = done.map(function (p) { return p.studentId; });
      var pills = eligible.length ? eligible.map(function (s) {
        return `<span class="badge ${doneIds.indexOf(s.id) >= 0 ? "badge-success" : "badge-muted"}">${GZ.esc(s.name)} · ${doneIds.indexOf(s.id) >= 0 ? "已完成" : "未参与"}</span>`;
      }).join("") : `<span class="badge badge-muted">当前范围内暂无符合年级的学生</span>`;
      return `<div class="gc-req"><div class="gc-req-head"><b>${GZ.esc(round.title)}</b>${roundBadge(round.status)}</div><div class="gc-req-meta">参与年级：${GZ.esc(round.grades.join(" / "))} · 时间：${GZ.esc(round.start)} 至 ${GZ.esc(round.end || "待定")} · 已参与 ${done.length} / ${eligible.length} 名（仅记录完成情况，不评分、不排名、不下结论）</div><div class="gc-pill-row">${pills}</div></div>`;
    }).join("");
    var actHtml = GZ.data.activities.map(function (a) {
      var done = primary.filter(function (s) { return GZ.data.activityCompletions.some(function (c) { return c.studentId === s.id && c.activityId === a.id; }); });
      return `<div class="gc-task"><div class="gc-check">${GZ.icon("check")}</div><div class="gc-task-main"><b>${GZ.esc(a.title)}</b><span>${GZ.esc(a.desc)} · 已完成 ${done.length} / ${primary.length} 名</span></div></div>`;
    }).join("");
    var rows = primary.map(function (s) {
      var g = GZ.bestGesp(s.id);
      var scrCount = GZ.data.screeningParticipants.filter(function (p) { return p.studentId === s.id; }).length;
      var acts = GZ.data.activityCompletions.filter(function (c) { return c.studentId === s.id; }).length;
      return `<tr><td><b>${GZ.esc(s.name)}</b></td><td>${GZ.esc(s.grade)}</td><td>${scrCount} 次</td><td>${acts} 项</td><td>${g ? "GESP " + g.level + " 级" : "—"}</td><td><div class="gc-table-actions"><button class="btn btn-ghost btn-sm" type="button" data-action="viewGrowth" data-id="${s.id}">成长记录</button><button class="btn btn-ghost btn-sm" type="button" data-action="gotoRulecheck" data-id="${s.id}">规则校验</button></div></td></tr>`;
    }).join("");
    var stats = `<div class="gc-stats">` + GZ.statHTML("users", "", "小学学生", primary.length, "名") + GZ.statHTML("leaf", "i2", "进行中筛查", activeCount, "轮") + GZ.statHTML("check", "i3", "已有参与记录", participationCount, "名（不排名）") + GZ.statHTML("award", "i4", "GESP 记录", gespCount, "条（仅记录，不下结论）") + `</div>`;
    var actions = `<button class="btn btn-primary btn-sm" type="button" data-action="openScreeningModal">发布筛查轮次</button>` + (canGesp ? `<button class="btn btn-ghost btn-sm" type="button" data-action="openGespModal">录入 GESP</button>` : "");
    return GZ.pageHead("小学成长空间", "只看苗、不排名、不下结论：记录参与与观察，不做结果性评价。", actions) + stats +
      GZ.panelHTML("筛查轮次与参与情况", roundHtml || GZ.emptyHTML("暂无筛查轮次。", "leaf")) +
      `<div class="gc-stack" style="margin-top:14px">` +
      GZ.panelHTML("启蒙活动", actHtml || GZ.emptyHTML("暂无启蒙活动。", "leaf")) +
      GZ.panelHTML("学生与记录", primary.length ? `<div class="gc-table-wrap"><div class="gc-table-scroll"><table class="gc-table"><thead><tr><th>姓名</th><th>年级</th><th>筛查参与</th><th>启蒙活动</th><th>GESP 最高等级</th><th>操作</th></tr></thead><tbody>${rows}</tbody></table></div></div>` : GZ.emptyHTML("当前范围内暂无小学学段学生。", "users")) +
      `</div>`;
  }
  function primaryLearner(user, state, st) {
    var isParent = user.role === "parent";
    var recs = GZ.data.growthRecords.filter(function (r) { return r.studentId === st.id; });
    var allRounds = GZ.data.screenings.filter(function (r) { return r.grades.indexOf(st.grade) >= 0; }).sort(function (a, b) {
      var order = { "进行中": 0, "已结束": 1 };
      return (order[a.status] - order[b.status]) || (a.start < b.start ? 1 : -1);
    });
    var myParts = GZ.data.screeningParticipants.filter(function (p) { return p.studentId === st.id; });
    var doneRoundIds = myParts.map(function (p) { return p.screeningId; });
    var activeRounds = allRounds.filter(function (r) { return r.status === "进行中"; });
    var actDone = GZ.data.activityCompletions.filter(function (c) { return c.studentId === st.id; }).length;
    var gesps = GZ.data.gesps.filter(function (g) { return g.studentId === st.id; }).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var stats = `<div class="gc-stats">` + GZ.statHTML("leaf", "", "进行中筛查", activeRounds.length, "轮") + GZ.statHTML("check", "i2", "已完成筛查", myParts.length, "次") + GZ.statHTML("record", "i3", "启蒙活动", actDone, "项") + GZ.statHTML("dash", "i4", "成长记录", recs.length, "条") + `</div>`;
    var roundsHtml = allRounds.map(function (round) {
      var done = doneRoundIds.indexOf(round.id) >= 0;
      if (done) {
        return `<div class="gc-req"><div class="gc-req-head"><b>${GZ.esc(round.title)}</b>${GZ.badge("已完成", "success")}</div><div class="gc-req-meta">已完成全部 5 项小任务；仅记录完成情况，不排名、不下结论。</div></div>`;
      }
      if (round.status !== "进行中") {
        return `<div class="gc-req"><div class="gc-req-head"><b>${GZ.esc(round.title)}</b>${roundBadge(round.status)}</div><div class="gc-req-meta">本轮已结束，未参与。等待下一轮开放。</div></div>`;
      }
      if (isParent) {
        return `<div class="gc-req"><div class="gc-req-head"><b>${GZ.esc(round.title)}</b>${roundBadge(round.status)}</div><div class="gc-req-meta">尚未完成。请提醒孩子在学生账号中完成这 5 项小任务，家长端不代填、不评分。</div></div>`;
      }
      var taskHtml = GZ.data.screeningTasks.map(function (task, idx) {
        var opts = task.options.map(function (opt, oi) {
          return `<label class="gc-check-row"><input type="radio" name="task_${task.id}" value="${oi}" required><span>${GZ.esc(opt)}</span></label>`;
        }).join("");
        return `<div class="gc-req"><div class="gc-req-head"><b>${idx + 1}. ${GZ.esc(task.text)}</b><span class="badge badge-muted">${GZ.esc(task.dimension)}</span></div><div class="gc-opt-grid">${opts}</div></div>`;
      }).join("");
      return `<div class="gc-req"><div class="gc-req-head"><b>${GZ.esc(round.title)}</b>${roundBadge(round.status)}</div><div class="gc-req-meta">参与年级：${GZ.esc(round.grades.join(" / "))} · 时间：${GZ.esc(round.start)} 至 ${GZ.esc(round.end || "待定")} · 共 5 项小任务，仅记录完成情况，不计算分数、不排名、不下结论。</div>` +
        `<form data-action="submitScreening" data-screening="${round.id}" class="gc-stack" style="margin-top:10px">${taskHtml}<div class="gc-row"><button class="btn btn-primary" type="submit">提交本轮筛查</button><span class="gc-small">请完成全部 5 项小任务后再提交；提交后不显示分数，也不排名。</span></div></form></div>`;
    }).join("");
    var actHtml = GZ.data.activities.map(function (a) {
      var done = GZ.data.activityCompletions.some(function (c) { return c.studentId === st.id && c.activityId === a.id; });
      var action = (!done && !isParent) ? `<div class="gc-req-actions"><button class="btn btn-ghost btn-sm" type="button" data-action="completeActivity" data-id="${a.id}">标记完成</button></div>` : "";
      return `<div class="gc-req"><div class="gc-req-head"><b>${GZ.esc(a.title)}</b>${GZ.badge(done ? "已完成" : "未完成", done ? "success" : "muted")}</div><div class="gc-req-meta">${GZ.esc(a.desc)}</div>${action}</div>`;
    }).join("");
    var gespHtml = "";
    if (!isParent) {
      gespHtml = gesps.length ? gesps.map(function (g) {
        return `<div class="gc-req"><div class="gc-req-head"><b>GESP ${g.level} 级认证</b><span class="badge badge-muted">${GZ.esc(g.date)}</span></div><div class="gc-req-meta">认证结果已记录；小学段页面不展示分数。</div></div>`;
      }).join("") : GZ.emptyHTML("暂无 GESP 认证记录。", "award");
    } else {
      gespHtml = `<p class="gc-small">已记录 GESP 认证 ${gesps.length} 次；家长端不显示等级与分数，详情请联系教练。</p>`;
    }
    var head = GZ.pageHead("小学成长空间", "只看苗、不排名、不下结论。", `<button class="btn btn-ghost btn-sm" type="button" data-action="goto" data-route="growth">成长记录本</button>`);
    var parentNote = isParent ? `<div class="gc-note-box">家长端为脱敏视图：不显示分数、排名与结论标签；孩子的筛查与活动参与情况可在这里查看，不提供证书详情。</div>` : "";
    return head + parentNote + stats +
      `<div class="gc-stack">` +
      GZ.panelHTML("筛查与观察", `<div class="gc-note-box">小学筛查只记录完成情况与教师观察，不计分、不排名、不下结论。${isParent ? "家长端仅可查看完成情况。" : "请在下面完成进行中的小任务。"}</div>` + (roundsHtml || GZ.emptyHTML("当前年级暂无筛查轮次。", "leaf"))) +
      GZ.panelHTML("计算思维启蒙活动", actHtml || GZ.emptyHTML("暂无启蒙活动。", "leaf")) +
      GZ.panelHTML("GESP 等级认证", gespHtml) +
      `</div>`;
  }
  GZ.actions.openScreeningModal = function () {
    var user = GZ.user;
    if (!GZ.isStaff(user)) { GZ.toast("只有教师、管理员或教研员可以发布筛查轮次"); return; }
    var grades = ["一年级", "二年级", "三年级", "四年级", "五年级", "六年级"];
    var checks = grades.map(function (g) {
      return `<label class="gc-check-row"><input type="checkbox" name="grades" value="${g}"${g === "五年级" || g === "六年级" ? " checked" : ""}><span>${g}</span></label>`;
    }).join("");
    var body = `<form id="screening-form" data-action="createScreening" class="gc-stack">` +
      `<div class="field"><span>筛查轮次名称</span><input name="title" type="text" required placeholder="如：2027 年春季小学五年级计算思维素养观察"></div>` +
      `<div class="field"><span>参与年级</span><div class="gc-opt-grid">${checks}</div></div>` +
      `<p class="gc-modal-note">发布后仅记录参与与观察，不计算分数、不排名、不下结论。</p></form>`;
    GZ.openModal(GZ.modal("发布筛查轮次", body, `<button class="btn btn-ghost" type="button" data-modal-close>取消</button><button class="btn btn-primary" type="submit" form="screening-form">发布</button>`));
  };
  GZ.actions.createScreening = function (el) {
    var fd = new FormData(el);
    var title = String(fd.get("title") || "");
    var grades = fd.getAll("grades").map(String);
    var res = GZ.createScreening(GZ.user, title, grades);
    if (!res.ok) { GZ.toast(res.msg); return; }
    GZ.closeModal(); GZ.toast("筛查轮次已发布"); GZ.render();
  };
  GZ.actions.openGespModal = function () {
    var user = GZ.user;
    if (!(user.role === "teacher" || user.role === "admin")) { GZ.toast("只有教师或学校管理员可以录入 GESP 成绩"); return; }
    var primary = GZ.scopeStudents(user).filter(function (s) { return s.stage === "小学"; });
    if (!primary.length) { GZ.toast("当前范围内暂无可录入的小学学生"); return; }
    var opts = primary.map(function (s) { return `<option value="${s.id}">${GZ.esc(s.name)} · ${GZ.esc(s.grade)}</option>`; }).join("");
    var levels = "";
    for (var i = 1; i <= 8; i++) levels += `<option value="${i}">${i} 级</option>`;
    var body = `<form id="gesp-form" data-action="addGesp" class="gc-stack">` +
      `<div class="field"><span>学生</span><select name="studentId" required>${opts}</select></div>` +
      `<div class="field-row"><div class="field"><span>GESP 等级</span><select name="level" required>${levels}</select></div><div class="field"><span>成绩（0-100）</span><input name="score" type="number" min="0" max="100" step="1" required placeholder="0-100"></div></div>` +
      `<div class="field"><span>认证日期</span><input name="date" type="date" value="${GZ.today()}" required></div>` +
      `<p class="gc-modal-note">GESP 记录会进入成长记录本，并作为高中信息学资格免考依据；小学段页面与家长端不展示具体分数。</p></form>`;
    GZ.openModal(GZ.modal("录入 GESP 成绩", body, `<button class="btn btn-ghost" type="button" data-modal-close>取消</button><button class="btn btn-primary" type="submit" form="gesp-form">保存</button>`));
  };
  GZ.actions.addGesp = function (el) {
    var fd = new FormData(el);
    var res = GZ.addGesp(GZ.user, String(fd.get("studentId") || ""), fd.get("level"), fd.get("score"), String(fd.get("date") || ""));
    if (!res.ok) { GZ.toast(res.msg); return; }
    GZ.closeModal(); GZ.toast("GESP 记录已保存"); GZ.render();
  };
  GZ.actions.submitScreening = function (el) {
    var user = GZ.user;
    if (!user || user.role !== "student") { GZ.toast("筛查需由学生本人在学生账号中完成"); return; }
    var st = GZ.studentById(user.studentId);
    var round = GZ.screeningById(el.getAttribute("data-screening"));
    if (!st || !round) { GZ.toast("筛查轮次不存在"); return; }
    if (st.stage !== "小学" || round.grades.indexOf(st.grade) < 0) { GZ.toast("该筛查轮次不在你的参与年级范围内"); return; }
    if (round.status !== "进行中") { GZ.toast("该筛查轮次已结束，不能提交"); return; }
    var fd = new FormData(el);
    var missing = GZ.data.screeningTasks.some(function (t) { return fd.get("task_" + t.id) == null; });
    if (missing) { GZ.toast("请完成全部 5 项小任务后再提交"); return; }
    var res = GZ.completeScreening(st.id, round.id);
    if (!res.ok) { GZ.toast(res.msg); return; }
    GZ.toast("已完成本轮筛查，感谢参与");
    GZ.render();
  };
  GZ.actions.completeActivity = function (el) {
    var user = GZ.user;
    if (!user || user.role !== "student") { GZ.toast("启蒙活动需由学生本人完成"); return; }
    var res = GZ.completeActivity(user.studentId, el.getAttribute("data-id"));
    if (!res.ok) { GZ.toast(res.msg); return; }
    GZ.toast("已记录活动完成");
    GZ.render();
  };
  /* ---------- 初中训练空间 ---------- */
  GZ.views.middle = function (user, state) {
    if (GZ.isStaff(user)) return middleStaff(user, state);
    var st = GZ.studentById(user.studentId);
    if (!st || st.stage !== "初中") return `<div class="gc-panel">${GZ.emptyHTML("当前学段不在初中训练空间。", "code")}</div>`;
    return middleLearner(user, state, st);
  };
  function middleStaff(user) {
    var scope = GZ.scopeStudents(user).filter(function (s) { return s.stage === "初中"; });
    var ids = scope.map(function (s) { return s.id; });
    var schoolIds = {};
    scope.forEach(function (s) { schoolIds[s.schoolId] = true; });
    var problems = GZ.data.problems.filter(function (p) { return p.stage === "初中" && schoolIds[p.schoolId]; });
    var subs = GZ.data.submissions.filter(function (s) { return ids.indexOf(s.studentId) >= 0; }).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var passed = subs.filter(function (s) { return s.verdict === "passed"; }).length;
    var shortCount = scope.filter(function (s) { return !!GZ.shortlistFor(s.id); }).length;
    var canManage = user.role === "teacher" || user.role === "admin";
    var stats = `<div class="gc-stats">` + GZ.statHTML("users", "", "初中学生", scope.length, "名") + GZ.statHTML("code", "i2", "训练题", problems.length, "道（按学校隔离）") + GZ.statHTML("check", "i3", "已通过提交", passed, "份（模拟判题）") + GZ.statHTML("award", "i4", "初筛名单", shortCount, "人（仅体验资格）") + `</div>`;
    var rows = scope.map(function (s) {
      var sl = GZ.shortlistFor(s.id);
      var g = GZ.bestGesp(s.id);
      var gespText = g ? "GESP " + g.level + " 级 · " + g.score + " 分" : "—";
      var cspText = (s.cspJ == null && s.cspS == null) ? "—" : "J " + (s.cspJ == null ? "—" : s.cspJ) + " · S " + (s.cspS == null ? "—" : s.cspS);
      var action = `<button class="btn btn-ghost btn-sm" type="button" data-action="viewGrowth" data-id="${s.id}">成长记录</button>`;
      if (canManage) action += `<button class="btn btn-ghost btn-sm" type="button" data-action="toggleShortlist" data-id="${s.id}">${sl ? "移出名单" : "加入名单"}</button>`;
      return `<tr><td><b>${GZ.esc(s.name)}</b></td><td>${GZ.esc(GZ.schoolName(s.schoolId))}</td><td>${GZ.esc(s.grade)}</td><td>${GZ.esc(gespText)}</td><td>${GZ.esc(cspText)}</td><td>${GZ.badge(sl ? "已进入" : "未进入", sl ? "success" : "muted")}</td><td><div class="gc-table-actions">${action}</div></td></tr>`;
    }).join("");
    var interestMap = { "数学": 0, "物理": 0, "化学": 0, "生物": 0, "信息学": 0 };
    scope.forEach(function (s) { GZ.interestOf(s.id).forEach(function (d) { if (interestMap[d] !== undefined) interestMap[d] += 1; }); });
    var maxInterest = 1;
    Object.keys(interestMap).forEach(function (k) { if (interestMap[k] > maxInterest) maxInterest = interestMap[k]; });
    var interestTotal = Object.keys(interestMap).reduce(function (acc, k) { return acc + interestMap[k]; }, 0);
    var interestBars = [["信息学", "c1"], ["数学", "c2"], ["物理", "c3"], ["化学", "c4"], ["生物", "c5"]].map(function (pair) {
      var n = interestMap[pair[0]];
      return `<div class="gc-bar-row"><span class="gc-bar-label">${pair[0]}</span><span class="gc-bar-track"><span class="gc-bar-fill ${pair[1]}" style="width:${Math.round(n / maxInterest * 100)}%"></span></span><span class="gc-bar-val">${n}</span></div>`;
    }).join("");
    var interestHtml = interestTotal ? interestBars : GZ.emptyHTML("学生尚未选择兴趣方向。", "leaf");
    var probRows = problems.length ? problems.map(function (p) {
      return `<tr><td>${GZ.esc(GZ.schoolName(p.schoolId))}</td><td><b>${GZ.esc(p.title)}</b></td><td>${GZ.badge(p.difficulty, "muted")}</td><td class="gc-mono">${GZ.esc(p.sampleOut)}</td></tr>`;
    }).join("") : "";
    var probHtml = problems.length ? `<div class="gc-table-wrap"><div class="gc-table-scroll"><table class="gc-table"><thead><tr><th>学校</th><th>题目</th><th>难度</th><th>期望输出</th></tr></thead><tbody>${probRows}</tbody></table></div></div><p class="gc-small" style="margin-top:8px">学校 × 学段隔离：学生只能看到本校本学段题库；模拟判题不执行真实代码。</p>` : GZ.emptyHTML("当前范围内暂无初中训练题。", "code");
    var subRows = subs.slice(0, 12).map(function (s) {
      var st = GZ.studentById(s.studentId);
      var p = GZ.problemById(s.problemId);
      var tone = s.status === "judging" ? "warning" : s.verdict === "passed" ? "success" : "danger";
      var label = s.status === "judging" ? "评测中" : s.verdict === "passed" ? "通过" : "未通过";
      return `<tr><td>${GZ.esc(s.date)}</td><td>${GZ.esc(st ? st.name : "—")}</td><td>${GZ.esc(p ? p.title : "—")}</td><td>${GZ.esc(s.language)}</td><td>${GZ.badge(label, tone)}</td><td>${GZ.esc(s.detail)}</td></tr>`;
    }).join("");
    var subHtml = subs.length ? `<div class="gc-table-wrap"><div class="gc-table-scroll"><table class="gc-table"><thead><tr><th>时间</th><th>学生</th><th>题目</th><th>语言</th><th>结果</th><th>说明</th></tr></thead><tbody>${subRows}</tbody></table></div></div>` : GZ.emptyHTML("暂无提交记录。", "file");
    var actions = canManage ? `<button class="btn btn-primary btn-sm" type="button" data-action="openProblemModal">发布训练题</button>` : "";
    return GZ.pageHead("初中训练空间", "CSP-J/S 训练（模拟判题）· NOIP 体验资格校内初筛 · 兴趣发现。", actions) + stats +
      `<div class="gc-stack">` +
      GZ.panelHTML("学生与初筛名单", scope.length ? `<div class="gc-table-wrap"><div class="gc-table-scroll"><table class="gc-table"><thead><tr><th>姓名</th><th>学校</th><th>年级</th><th>GESP 最佳</th><th>CSP-J / CSP-S</th><th>校内初筛</th><th>操作</th></tr></thead><tbody>${rows}</tbody></table></div></div>` : GZ.emptyHTML("当前范围内暂无初中学生。", "users"), `<span class="gc-small">${canManage ? "加入 / 移出校内初筛名单" : "只读视图"}</span>`) +
      GZ.panelHTML("训练题库", probHtml) +
      `<div class="gc-two">${GZ.panelHTML("兴趣方向分布（学生自选）", interestHtml, `<span class="gc-small">只汇总，不排名</span>`)}${GZ.panelHTML("最近提交", subHtml)}</div>` +
      `</div>`;
  }
  function middleLearner(user, state, st) {
    var problems = GZ.data.problems.filter(function (p) { return p.schoolId === st.schoolId && p.stage === "初中"; });
    var subs = GZ.data.submissions.filter(function (s) { return s.studentId === st.id; });
    var passedMap = {};
    subs.forEach(function (s) { if (s.verdict === "passed") passedMap[s.problemId] = true; });
    var passedCount = Object.keys(passedMap).length;
    var sl = GZ.shortlistFor(st.id);
    var check = GZ.checkEligibility(st, "noip");
    var dirs = GZ.interestOf(st.id);
    var selected = null;
    problems.forEach(function (p) { if (p.id === state.ojProblem) selected = p; });
    if (!selected) selected = problems[0] || null;
    var stats = `<div class="gc-stats">` + GZ.statHTML("code", "", "训练题", problems.length, "道（本校 · 初中）") + GZ.statHTML("check", "i2", "已通过", passedCount, "道（模拟判题）") + GZ.statHTML("file", "i3", "CSP-J 成绩", st.cspJ == null ? "—" : st.cspJ, "教练端记录") + GZ.statHTML("award", "i4", "CSP-S 成绩", st.cspS == null ? "—" : st.cspS, "教练端记录") + `</div>`;
    var slHtml;
    if (sl) {
      slHtml = `<div class="gc-result ok">${GZ.icon("check")}<div><b>已进入 NOIP 体验资格校内初筛名单</b><span>确认时间：${GZ.esc(sl.date)}。该名单仅用于校内体验资格初筛，不等同于正式参赛资格。</span></div></div>`;
    } else {
      slHtml = `<div class="gc-note-box warn">尚未进入 NOIP 体验资格校内初筛名单。校内初筛线当前为 CSP-S ${GZ.esc(String(GZ.data.rules.noipMinScore))} 分，仅用于校内体验资格初筛。</div>` + GZ.ruleItems(check.items);
    }
    var interest = dirs.map(function (d) { return `<label class="gc-check-row"><input type="checkbox" name="directions" value="${d}" checked><span>${d}</span></label>`; }).join("");
    var interestHtml = `<form data-action="saveInterest" class="gc-stack"><p class="gc-small" style="margin:0">可多选，可随时调整；仅用于学校兴趣统计与后续活动推荐，不作为评价依据。</p><div class="gc-opt-grid">${GZ.SUBJECTS.map(function (d) { var checked = dirs.indexOf(d) >= 0 ? " checked" : ""; return `<label class="gc-check-row"><input type="checkbox" name="directions" value="${d}"${checked}><span>${d}</span></label>`; }).join("")}</div><div class="gc-row"><button class="btn btn-primary btn-sm" type="submit">保存兴趣方向</button><span class="gc-small">当前已选：${dirs.length ? GZ.esc(dirs.join("、")) : "尚未选择"}</span></div></form>`;
    var ojHtml;
    if (!problems.length) {
      ojHtml = GZ.panelHTML("代码训练", GZ.emptyHTML("本校初中题库暂未发布题目。", "code"));
    } else {
      var side = problems.map(function (p) {
        return `<button class="gc-prob-item${p.id === selected.id ? " active" : ""}" type="button" data-action="selectProblem" data-id="${p.id}"><b>${GZ.esc(p.title)}</b><small>${GZ.esc(p.difficulty)}</small></button>`;
      }).join("");
      var pid = selected.id;
      var draft = state.drafts[pid] != null ? state.drafts[pid] : "";
      var probSubs = subs.filter(function (s) { return s.problemId === pid; }).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
      var latest = probSubs[probSubs.length - 1] || null;
      var judging = latest && latest.status === "judging";
      var verdictHtml = "";
      if (latest) {
        var vcls = latest.status === "judging" ? "wait" : latest.verdict === "passed" ? "ok" : "bad";
        var vicon = latest.status === "judging" ? `<span class="gc-spin"></span>` : GZ.icon(latest.verdict === "passed" ? "check" : "x");
        var vtitle = latest.status === "judging" ? "评测中…" : latest.verdict === "passed" ? "通过（模拟判题）" : "未通过（模拟判题）";
        verdictHtml = `<div class="gc-verdict ${vcls}">${vicon}<b>${vtitle}</b><span>${GZ.esc(latest.status === "judging" ? "模拟判题进行中，请稍候。" : latest.detail)}</span>${latest.status === "judging" ? "" : `<span class="gc-small">测试点 ${GZ.esc(latest.tests || "—")} · ${GZ.esc(String(latest.timeMs || 0))}ms</span>`}</div>`;
      } else {
        verdictHtml = `<div class="gc-verdict wait">${GZ.icon("info")}<span>这道题还没有提交记录。先写一段代码试试（模拟判题，不执行真实代码）。</span></div>`;
      }
      var subHist = probSubs.slice(-5).reverse().map(function (s) {
        var tone = s.status === "judging" ? "warning" : s.verdict === "passed" ? "success" : "danger";
        var label = s.status === "judging" ? "评测中" : s.verdict === "passed" ? "通过" : "未通过";
        return `<div class="gc-subhist-row"><time>${GZ.esc(s.date)}</time>${GZ.badge(label, tone)}<span>${GZ.esc(s.language)}</span><span>${GZ.esc(s.detail)}</span></div>`;
      }).join("");
      var langOptions = ["Python 3", "C++ 17", "Java 17"].map(function (l) { return `<option value="${l}"${l === (state.ojLanguage || "Python 3") ? " selected" : ""}>${l}</option>`; }).join("");
      ojHtml = `<div class="gc-oj">` +
        `<div class="gc-oj-side"><div class="gc-oj-side-title">训练题库（本校 · 初中）</div>${side}</div>` +
        `<div class="gc-oj-main"><div class="gc-oj-title"><h3>${GZ.esc(selected.title)}</h3>${GZ.badge(selected.difficulty, "muted")}</div>` +
        `<p class="gc-muted">${GZ.esc(selected.desc)}</p>` +
        `<div class="gc-sample"><div class="gc-sample-box"><b>期望输出</b><code>${GZ.esc(selected.sampleOut)}</code></div><div class="gc-sample-box"><b>参考代码（Python）</b><code>${GZ.esc(selected.sample)}</code></div></div>` +
        `<form data-action="submitCode" data-problem="${pid}"><div class="gc-editor-bar"><div class="gc-row"><span class="gc-small">语言</span><select class="gc-control gc-control-sm" name="language" data-change="ojLanguage">${langOptions}</select></div><div class="gc-row"><button class="btn btn-ghost btn-sm" type="button" data-action="fillSample" data-id="${pid}">填入参考代码</button><button class="btn btn-primary btn-sm" type="submit"${judging ? " disabled" : ""}>${judging ? "评测中…" : "提交评测"}</button></div></div>` +
        `<textarea class="gc-code" name="code" data-draft="${pid}" placeholder="在这里写代码；演示环境不执行真实代码。">${GZ.esc(draft)}</textarea>` +
        `<p class="gc-judge-note">模拟判题：只检查是否包含输出语句、是否命中期望输出关键词，不执行真实代码。正式版对接 HydroOJ 执行真实评测（目标时限 30s / 60s）。</p></form>` +
        `${verdictHtml}<div class="gc-subhist">${subHist || `<span class="gc-small">暂无提交历史。</span>`}</div>` +
        `</div></div>`;
    }
    return GZ.pageHead("初中训练空间", "CSP-J/S 训练（模拟判题）、NOIP 体验资格校内初筛与兴趣发现。", `<button class="btn btn-ghost btn-sm" type="button" data-action="goto" data-route="growth">成长记录本</button>`) + stats +
      `<div class="gc-stack">` +
      GZ.panelHTML("NOIP 体验资格校内初筛", slHtml) +
      GZ.panelHTML("兴趣方向", interestHtml) +
      ojHtml +
      `</div>`;
  }
  GZ.actions.selectProblem = function (el) {
    GZ.state.ojProblem = el.getAttribute("data-id");
    GZ.render();
  };
  GZ.actions.ojLanguage = function (el) {
    GZ.state.ojLanguage = el.value;
  };
  GZ.actions.fillSample = function (el) {
    if (!GZ.user || GZ.user.role !== "student") { GZ.toast("仅学生可填入参考代码"); return; }
    var p = GZ.problemById(el.getAttribute("data-id"));
    if (!p) return;
    GZ.state.drafts[p.id] = p.sample;
    GZ.state.ojLanguage = "Python 3";
    GZ.state.ojProblem = p.id;
    GZ.render();
  };
  GZ.actions.saveInterest = function (el) {
    var user = GZ.user;
    if (!user || user.role !== "student") { GZ.toast("仅学生可保存兴趣方向"); return; }
    var fd = new FormData(el);
    var dirs = fd.getAll("directions").map(String);
    var res = GZ.saveInterest(user.studentId, dirs);
    if (!res.ok) { GZ.toast(res.msg); return; }
    GZ.toast("兴趣方向已保存（仅用于兴趣统计，不作为评价）");
    GZ.render();
  };
  GZ.actions.toggleShortlist = function (el) {
    var st = GZ.studentById(el.getAttribute("data-id"));
    if (!st) return;
    var has = !!GZ.shortlistFor(st.id);
    if (!has) {
      var chk = GZ.checkEligibility(st, "noip");
      if (!chk.ok) {
        GZ.openModal(GZ.modal("未达校内初筛条件", `<p class="gc-small">以下为 CSP-S 校内初筛的逐条校验结果；该名单仅用于校内体验资格初筛。</p>${GZ.ruleItems(chk.items)}`, `<button class="btn btn-primary" type="button" data-modal-close>知道了</button>`));
        return;
      }
    }
    var res = GZ.toggleShortlist(GZ.user, st.id);
    if (!res.ok) { GZ.toast(res.msg); return; }
    GZ.toast(res.msg);
    GZ.render();
  };
  GZ.actions.openProblemModal = function () {
    var user = GZ.user;
    if (!(user.role === "teacher" || user.role === "admin")) { GZ.toast("只有教师或学校管理员可以发布训练题"); return; }
    var body = `<form id="problem-form" data-action="publishProblem" class="gc-stack">` +
      `<div class="field"><span>题目标题</span><input name="title" type="text" required placeholder="如：输出 Hello, Guangzhou"></div>` +
      `<div class="field"><span>难度</span><select name="difficulty"><option value="入门">入门</option><option value="基础">基础</option><option value="提高">提高</option></select></div>` +
      `<div class="field"><span>题目描述</span><textarea name="desc" required placeholder="描述题目要求与输入输出"></textarea></div>` +
      `<div class="field"><span>期望输出（模拟判题关键词）</span><input name="sampleOut" type="text" required placeholder="如：Hello, Guangzhou"></div>` +
      `<p class="gc-modal-note">题目将发布到本校初中题库，其他学校 / 学段不可见；模拟判题只检查输出语句与关键词匹配，不执行真实代码。</p></form>`;
    GZ.openModal(GZ.modal("发布初中训练题", body, `<button class="btn btn-ghost" type="button" data-modal-close>取消</button><button class="btn btn-primary" type="submit" form="problem-form">发布</button>`));
  };
  GZ.actions.publishProblem = function (el) {
    var fd = new FormData(el);
    var res = GZ.publishProblem(GZ.user, String(fd.get("title") || ""), String(fd.get("difficulty") || "入门"), String(fd.get("desc") || ""), String(fd.get("sampleOut") || ""));
    if (!res.ok) { GZ.toast(res.msg); return; }
    GZ.closeModal(); GZ.toast("训练题已发布到本校初中题库"); GZ.render();
  };
  GZ.actions.submitCode = function (el) {
    var user = GZ.user;
    if (!user || user.role !== "student") { GZ.toast("只有学生可以提交代码"); return; }
    var pid = el.getAttribute("data-problem");
    var fd = new FormData(el);
    var code = String(fd.get("code") || "");
    var language = String(fd.get("language") || "Python 3");
    GZ.state.ojProblem = pid;
    GZ.state.ojLanguage = language;
    GZ.state.drafts[pid] = code;
    var res = GZ.submitCode(user.studentId, pid, language, code);
    if (!res.ok) { GZ.toast(res.msg); return; }
    var subId = res.submission.id;
    GZ.toast("已提交，正在模拟判题…");
    GZ.render();
    setTimeout(function () {
      GZ.finalizeSubmission(subId);
      if (GZ.state.route === "middle") GZ.render();
    }, 1400);
  };

  /* ---------- 高中五科竞赛（学生端） ---------- */
  function highLatestReg(regs) {
    var arr = regs.slice().sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0; });
    return arr[0] || null;
  }
  function highEligibilityText(ev) {
    var r = GZ.data.rules;
    var stage = r.stageLimit.enabled ? "限高中学段" : "学段限制已关闭";
    if (ev.subject !== "信息学") return stage;
    var gate;
    if (!r.cspSGate.enabled) gate = "CSP-S 门槛已关闭";
    else gate = "CSP-S ≥ " + r.cspSGate.minScore + " 分，或 GESP 免考（" + (r.gespExempt.enabled ? r.gespExempt.minLevel + " 级且 " + r.gespExempt.minScore + " 分" : "免考规则已关闭") + "）";
    return stage + "；" + gate;
  }
  GZ.views.high = function (user, state) {
    if (user.role !== "student") return `<div class="gc-panel">${GZ.emptyHTML("高中五科竞赛报名面向学生账号。", "award")}</div>`;
    var st = GZ.studentById(user.studentId);
    if (!st || st.stage !== "高中") return `<div class="gc-panel">${GZ.emptyHTML("当前学段不在高中五科竞赛空间。", "award")}</div>`;
    var regs = GZ.data.registrations.filter(function (r) { return r.studentId === st.id; });
    var pending = regs.filter(function (r) { return r.status === "pending"; }).length;
    var approved = regs.filter(function (r) { return r.status === "approved"; }).length;
    var certCount = regs.filter(function (r) { return r.certNo; }).length;
    var activeEvents = GZ.data.events.filter(function (e) { return e.stage === "高中" && e.status === "报名中" && e.deadline >= GZ.today(); }).length;
    var stats = `<div class="gc-stats">` + GZ.statHTML("trophy", "", "可报名赛事", activeEvents, "场（报名中）") + GZ.statHTML("file", "i2", "待审核报名", pending, "条") + GZ.statHTML("check", "i3", "已通过报名", approved, "条") + GZ.statHTML("award", "i4", "已取得证书", certCount, "份") + `</div>`;
    var filters = ["全部"].concat(GZ.SUBJECTS);
    var filter = state.highFilter || "全部";
    if (filters.indexOf(filter) < 0) filter = "全部";
    var tabs = filters.map(function (f) {
      return `<button class="tab${f === filter ? " active" : ""}" type="button" data-action="highFilter" data-subject="${f}">${f}</button>`;
    }).join("");
    var order = { "报名中": 0, "进行中": 1, "已结束": 2 };
    var events = GZ.data.events.filter(function (e) { return e.stage === "高中" && (filter === "全部" || e.subject === filter); }).slice().sort(function (a, b) {
      var d = (order[a.status] || 0) - (order[b.status] || 0);
      if (d !== 0) return d;
      return a.deadline < b.deadline ? -1 : a.deadline > b.deadline ? 1 : 0;
    });
    var cards = events.map(function (ev) {
      var evRegs = regs.filter(function (r) { return r.eventId === ev.id; });
      var latest = highLatestReg(evRegs);
      var open = ev.status === "报名中" && ev.deadline >= GZ.today();
      var badgeTone = ev.status === "报名中" ? "primary" : ev.status === "进行中" ? "warning" : "muted";
      var foot = "";
      if (latest && (latest.status === "pending" || latest.status === "approved")) {
        foot += GZ.badge(latest.status === "pending" ? "已报名 · 待审核" : "已报名 · 已通过", latest.status === "pending" ? "warning" : "success");
      } else if (open) {
        if (latest && latest.status === "rejected") foot += GZ.badge("上次被驳回", "danger");
        foot += `<button class="btn btn-primary btn-sm" type="button" data-action="registerEvent" data-event="${ev.id}">${latest ? "重新报名" : "报名"}</button>`;
      } else {
        var label = ev.status === "已结束" ? "已结束" : ev.status === "进行中" ? "进行中" : "报名已截止";
        foot += GZ.badge(latest ? (latest.status === "rejected" ? "已驳回" : latest.status === "pending" ? "待审核" : "已通过") : label, latest ? (latest.status === "rejected" ? "danger" : latest.status === "pending" ? "warning" : "success") : (ev.status === "进行中" ? "warning" : "muted"));
      }
      return `<div class="gc-card ${GZ.subjectClass[ev.subject] || ""}"><div class="gc-card-head"><span class="gc-subj">${GZ.esc(ev.subject)}</span>${GZ.badge(ev.status, badgeTone)}</div>` +
        `<h3>${GZ.esc(ev.title)}</h3><p class="gc-desc">${GZ.esc(ev.desc || "")}</p>` +
        `<div class="gc-small">资格：${GZ.esc(highEligibilityText(ev))}</div>` +
        `<div class="gc-meta"><span>报名截止 ${GZ.esc(ev.deadline)}</span><span>考试 ${GZ.esc(ev.exam)}</span></div>` +
        `<div class="gc-card-foot">${foot}</div></div>`;
    }).join("");
    var cardArea = cards || `<div class="gc-panel">${GZ.emptyHTML("该学科暂无高中赛事。", "trophy")}</div>`;
    var myRegs = regs.slice().sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; });
    var regHtml = myRegs.length ? myRegs.map(function (r) {
      var ev = GZ.eventById(r.eventId);
      if (!ev) return "";
      var tone = r.status === "pending" ? "warning" : r.status === "approved" ? "success" : "danger";
      var label = r.status === "pending" ? "待审核" : r.status === "approved" ? "已通过" : "已驳回";
      var info = "";
      if (r.status === "approved") {
        if (r.score != null) info = "成绩 " + r.score + " 分" + (r.award ? " · " + r.award : " · 未获奖") + (r.certNo ? " · 证书编号 " + r.certNo : "");
        else info = "报名已通过，成绩尚未录入。";
      } else if (r.status === "pending") info = "等待学校审核。";
      else info = "驳回原因：" + (r.rejectNote || r.ruleNote || "未填写");
      var actions = "";
      if (r.certNo) actions += `<button class="btn btn-ghost btn-sm" type="button" data-action="openCert" data-id="${r.id}">查看证书</button><button class="btn btn-primary btn-sm" type="button" data-action="downloadCert" data-id="${r.id}">下载证书</button>`;
      if (r.status === "rejected" && ev.status === "报名中" && ev.deadline >= GZ.today()) actions += `<button class="btn btn-ghost btn-sm" type="button" data-action="registerEvent" data-event="${ev.id}">重新报名</button>`;
      return `<div class="gc-req"><div class="gc-req-head"><b>${GZ.esc(ev.title)}</b><span class="gc-subj">${GZ.esc(ev.subject)}</span>${GZ.badge(label, tone)}</div><div class="gc-req-meta">报名时间：${GZ.esc(r.createdAt)} · 资格快照：${GZ.esc(r.ruleNote || "—")}<br>${GZ.esc(info)}</div>${actions ? `<div class="gc-req-actions">${actions}</div>` : ""}</div>`;
    }).join("") : GZ.emptyHTML("还没有报名记录，选择上方赛事开始报名。", "trophy");
    return GZ.pageHead("高中五科竞赛", "一个入口：五科赛事统一报名，资格规则自动校验。", `<button class="btn btn-ghost btn-sm" type="button" data-action="goto" data-route="growth">成长记录本</button>`) + stats +
      `<div class="gc-toolbar"><div class="tabs">${tabs}</div><span class="gc-small">当前规则：GESP 免考 ${GZ.data.rules.gespExempt.enabled ? GZ.data.rules.gespExempt.minLevel + " 级 / " + GZ.data.rules.gespExempt.minScore + " 分" : "关闭"} · CSP-S 门槛 ${GZ.data.rules.cspSGate.enabled ? GZ.data.rules.cspSGate.minScore + " 分" : "关闭"} · 学段限制 ${GZ.data.rules.stageLimit.enabled ? "开启" : "关闭"}</span></div>` +
      `<div class="gc-cards" style="margin-bottom:14px">${cards ? cards : ""}</div>` + (cards ? "" : cardArea) +
      GZ.panelHTML("我的报名与证书", regHtml) +
      `<p class="gc-modal-note">报名资格以提交时的规则快照为准；规则调整只影响后续新报名。赛事审核、成绩与证书由学校教练 / 管理员处理。</p>`;
  };
  GZ.actions.highFilter = function (el) {
    GZ.state.highFilter = el.getAttribute("data-subject") || "全部";
    GZ.render();
  };
  GZ.actions.registerEvent = function (el) {
    var user = GZ.user;
    if (!user || user.role !== "student") { GZ.toast("请使用学生账号报名"); return; }
    var st = GZ.studentById(user.studentId);
    var ev = GZ.eventById(el.getAttribute("data-event"));
    if (!st || !ev) { GZ.toast("赛事不存在"); return; }
    var res = GZ.registerEvent(st.id, ev.id);
    if (res.ok) { GZ.render(); GZ.toast("报名已提交，等待学校审核"); return; }
    if (res.check) {
      var body = `<div class="gc-result bad">${GZ.icon("x")}<div><b>资格校验未通过</b><span>以下为本次报名的逐条校验结果，报名请求尚未提交。</span></div></div>` + GZ.ruleItems(res.check.items) + `<p class="gc-modal-note">可先完成 CSP-J/S 训练或 GESP 认证后再报名；规则由市级教研员统一配置。</p>`;
      GZ.openModal(GZ.modal("资格校验未通过", body, `<button class="btn btn-primary" type="button" data-modal-close>知道了</button>`));
      return;
    }
    GZ.toast(res.msg);
  };
})();
