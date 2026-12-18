(function () {
  "use strict";
  var GZ = window.GZ = window.GZ || {};
  GZ.views = GZ.views || {};
  GZ.actions = GZ.actions || {};
  function addDays(dateStr, days) {
    var d = new Date(dateStr + "T00:00:00");
    d.setDate(d.getDate() + days);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function targetLabel(key) {
    var label = key;
    GZ.RULE_TARGETS.forEach(function (t) { if (t.key === key) label = t.label; });
    return label;
  }

  /* ---------- 高中五科竞赛管理（教师 / 管理员 / 教研员） ---------- */
  GZ.views.events = function (user, state) {
    if (!GZ.isStaff(user)) return `<div class="gc-panel">${GZ.emptyHTML("该页面仅对教师、管理员与教研员开放。", "trophy")}</div>`;
    var canManage = user.role === "teacher" || user.role === "admin";
    var order = { "报名中": 0, "进行中": 1, "已结束": 2 };
    var events = GZ.data.events.filter(function (e) { return e.stage === "高中"; }).slice().sort(function (a, b) {
      var d = (order[a.status] || 0) - (order[b.status] || 0);
      if (d !== 0) return d;
      return a.deadline < b.deadline ? -1 : a.deadline > b.deadline ? 1 : 0;
    });
    var selected = null;
    events.forEach(function (e) { if (e.id === state.eventsSelected) selected = e; });
    var cards = events.map(function (ev) {
      var regs = GZ.staffRegistrations(user, ev.id);
      var pend = regs.filter(function (r) { return r.status === "pending"; }).length;
      var tone = ev.status === "报名中" ? "primary" : ev.status === "进行中" ? "warning" : "muted";
      return `<div class="gc-card ${GZ.subjectClass[ev.subject] || ""}${selected && selected.id === ev.id ? " selected" : ""}"><div class="gc-card-head"><span class="gc-subj">${GZ.esc(ev.subject)}</span>${GZ.badge(ev.status, tone)}</div><h3>${GZ.esc(ev.title)}</h3><p class="gc-desc">${GZ.esc(ev.desc || "")}</p><div class="gc-meta"><span>报名截止 ${GZ.esc(ev.deadline)}</span><span>考试 ${GZ.esc(ev.exam)}</span></div><div class="gc-card-foot"><button class="btn btn-ghost btn-sm" type="button" data-action="selectEvent" data-id="${ev.id}">报名管理${pend ? "（待审核 " + pend + "）" : ""}</button></div></div>`;
    }).join("");
    var panel = "";
    if (!selected) {
      panel = GZ.panelHTML("报名管理", GZ.emptyHTML("点击上方赛事的「报名管理」，查看资格快照、审核报名、录入成绩与证书。", "trophy"));
    } else {
      var regs = GZ.staffRegistrations(user, selected.id).slice().sort(function (a, b) {
        var ro = { pending: 0, approved: 1, rejected: 2 };
        var d = (ro[a.status] || 0) - (ro[b.status] || 0);
        if (d !== 0) return d;
        return a.createdAt < b.createdAt ? 1 : -1;
      });
      var regHtml = regs.length ? regs.map(function (r) {
        var st = GZ.studentById(r.studentId);
        if (!st) return "";
        var can = GZ.canManageStudent(user, st);
        var tone = r.status === "pending" ? "warning" : r.status === "approved" ? "success" : "danger";
        var label = r.status === "pending" ? "待审核" : r.status === "approved" ? "已通过" : "已驳回";
        var meta = "资格快照：" + (r.ruleNote || "—") + " · 提交：" + r.createdAt;
        if (r.reviewedAt) meta += " · 审核：" + r.reviewedAt + (r.reviewedBy ? "（" + (GZ.userById(r.reviewedBy) || {}).name + "）" : "");
        var info = "";
        if (r.status === "approved") {
          if (r.score != null) info = "成绩 " + r.score + " 分" + (r.award ? " · " + r.award : " · 未获奖") + (r.certNo ? " · 证书编号 " + r.certNo : "");
          else info = "已通过报名，成绩尚未录入。";
        } else if (r.status === "rejected") {
          info = "驳回原因：" + (r.rejectNote || "未填写");
        }
        var actions = "";
        if (r.status === "pending" && can) {
          actions += `<button class="btn btn-primary btn-sm" type="button" data-action="reviewReg" data-id="${r.id}" data-decision="approved">通过</button><button class="btn btn-danger btn-sm" type="button" data-action="openRejectReg" data-id="${r.id}">驳回</button>`;
        }
        if (r.status === "approved" && can) {
          var awardOpts = ["", "三等奖", "二等奖", "一等奖"].map(function (a) { return `<option value="${a}"${(r.award || "") === a ? " selected" : ""}>${a || "未获奖"}</option>`; }).join("");
          actions += `<form class="gc-form-inline" data-action="scoreReg" data-id="${r.id}" style="margin-top:6px"><div class="field"><span>成绩（0-100）</span><input name="score" type="number" min="0" max="100" step="0.5" value="${r.score != null ? r.score : ""}" placeholder="0-100" required></div><div class="field"><span>奖项</span><select name="award">${awardOpts}</select></div><button class="btn btn-primary btn-sm" type="submit">保存成绩</button></form>`;
        }
        var certActions = "";
        if (r.certNo && GZ.canViewCert(user, r)) certActions += `<button class="btn btn-ghost btn-sm" type="button" data-action="openCert" data-id="${r.id}">查看证书</button>`;
        if (r.certNo && GZ.canViewCert(user, r)) certActions += `<button class="btn btn-ghost btn-sm" type="button" data-action="downloadCert" data-id="${r.id}">下载证书</button>`;
        return `<div class="gc-req"><div class="gc-req-head"><b>${GZ.esc(st.name)}</b><span class="gc-small">${GZ.esc(GZ.schoolName(st.schoolId))} · ${GZ.esc(st.grade)}</span>${GZ.badge(label, tone)}</div><div class="gc-req-meta">${GZ.esc(meta)}${info ? `<br>${GZ.esc(info)}` : ""}</div>${actions ? `<div class="gc-req-actions">${actions}</div>` : ""}${certActions ? `<div class="gc-req-actions">${certActions}</div>` : ""}</div>`;
      }).join("") : GZ.emptyHTML("当前范围内暂无学生报名该赛事。", "file");
      panel = GZ.panelHTML(selected.title, `<div class="gc-row" style="margin-bottom:10px"><span class="gc-subj">${GZ.esc(selected.subject)}</span>${GZ.badge(selected.status, selected.status === "报名中" ? "primary" : selected.status === "进行中" ? "warning" : "muted")}<span class="gc-small">报名截止 ${GZ.esc(selected.deadline)} · 考试 ${GZ.esc(selected.exam)}</span></div><p class="gc-muted" style="margin-top:0">${GZ.esc(selected.desc || "")}</p>` + (regs.length ? regHtml : regHtml), `<button class="btn btn-ghost btn-sm" type="button" data-action="selectEvent" data-id="">关闭面板</button>`);
    }
    var headActions = canManage ? `<button class="btn btn-primary btn-sm" type="button" data-action="openEventModal">发布赛事</button>` : "";
    return GZ.pageHead("高中五科竞赛管理", "五科赛事统一管理：报名审核、成绩录入与证书生成。", headActions) + `<div class="gc-cards" style="margin-bottom:14px">${cards}</div>` + panel +
      `<p class="gc-modal-note">教师可审核自己名下学生的报名，管理员可审核本校学生报名；市级 / 区级教研员为只读视图（市级可看全市）。</p>`;
  };
  GZ.actions.selectEvent = function (el) {
    GZ.state.eventsSelected = el.getAttribute("data-id") || null;
    GZ.render();
  };
  GZ.actions.reviewReg = function (el) {
    var res = GZ.reviewRegistration(GZ.user, el.getAttribute("data-id"), el.getAttribute("data-decision"), "");
    if (!res.ok) { GZ.toast(res.msg); return; }
    GZ.toast(res.reg && res.reg.status === "approved" ? "报名已通过" : "报名已驳回");
    GZ.render();
  };
  GZ.actions.openRejectReg = function (el) {
    var id = el.getAttribute("data-id");
    var reg = GZ.regById(id);
    var st = reg ? GZ.studentById(reg.studentId) : null;
    var ev = reg ? GZ.eventById(reg.eventId) : null;
    var body = `<form id="reject-form" data-action="rejectReg" data-id="${id}" class="gc-stack">` +
      `<p class="gc-muted" style="margin:0">学生：${GZ.esc(st ? st.name : "")}${ev ? " · 赛事：" + GZ.esc(ev.title) : ""}</p>` +
      `<div class="field"><span>驳回理由（必填）</span><textarea name="note" required placeholder="如：CSP-S 成绩未达门槛，且无 GESP 免考记录"></textarea></div></form>`;
    GZ.openModal(GZ.modal("驳回报名", body, `<button class="btn btn-ghost" type="button" data-modal-close>取消</button><button class="btn btn-danger" type="submit" form="reject-form">确认驳回</button>`));
  };
  GZ.actions.rejectReg = function (el) {
    var fd = new FormData(el);
    var res = GZ.reviewRegistration(GZ.user, el.getAttribute("data-id"), "rejected", String(fd.get("note") || ""));
    if (!res.ok) { GZ.toast(res.msg); return; }
    GZ.closeModal(); GZ.toast("报名已驳回"); GZ.render();
  };
  GZ.actions.scoreReg = function (el) {
    var fd = new FormData(el);
    var res = GZ.recordScore(GZ.user, el.getAttribute("data-id"), fd.get("score"), String(fd.get("award") || ""));
    if (!res.ok) { GZ.toast(res.msg); return; }
    GZ.toast(res.reg && res.reg.certNo ? "成绩已保存并生成证书：" + res.reg.certNo : "成绩已保存");
    GZ.render();
  };
  GZ.actions.openEventModal = function () {
    var user = GZ.user;
    if (!(user.role === "teacher" || user.role === "admin")) { GZ.toast("只有教师或学校管理员可以发布赛事"); return; }
    var subjectOpts = GZ.SUBJECTS.map(function (s) { return `<option value="${s}">${s}</option>`; }).join("");
    var body = `<form id="event-form" data-action="createEvent" class="gc-stack">` +
      `<div class="field"><span>学科</span><select name="subject" required>${subjectOpts}</select></div>` +
      `<div class="field"><span>赛事名称</span><input name="title" type="text" required placeholder="如：2027 年广州市高中数学联赛（预赛）"></div>` +
      `<div class="field-row"><div class="field"><span>报名截止日期</span><input name="deadline" type="date" value="${addDays(GZ.today(), 20)}" required></div><div class="field"><span>考试日期</span><input name="exam" type="date" value="${addDays(GZ.today(), 30)}" required></div></div>` +
      `<div class="field"><span>赛事说明</span><textarea name="desc" required placeholder="面向对象、资格要求、比赛形式等"></textarea></div>` +
      `<p class="gc-modal-note">新赛事默认状态为「报名中」、学段为高中；发布后学生可在高中五科竞赛页报名。</p></form>`;
    GZ.openModal(GZ.modal("发布赛事", body, `<button class="btn btn-ghost" type="button" data-modal-close>取消</button><button class="btn btn-primary" type="submit" form="event-form">发布</button>`));
  };
  GZ.actions.createEvent = function (el) {
    var user = GZ.user;
    if (!(user.role === "teacher" || user.role === "admin")) { GZ.toast("只有教师或学校管理员可以发布赛事"); return; }
    var fd = new FormData(el);
    var subject = String(fd.get("subject") || "");
    var title = String(fd.get("title") || "").trim();
    var deadline = String(fd.get("deadline") || "");
    var exam = String(fd.get("exam") || "");
    var desc = String(fd.get("desc") || "").trim();
    if (GZ.SUBJECTS.indexOf(subject) < 0) { GZ.toast("学科取值不合法"); return; }
    if (!title) { GZ.toast("请填写赛事名称"); return; }
    if (!deadline || !exam) { GZ.toast("请填写报名截止日期与考试日期"); return; }
    if (deadline < GZ.today()) { GZ.toast("报名截止日期不能早于今日（" + GZ.today() + "）"); return; }
    var ev = { id: GZ.uid("ev"), title: title, subject: subject, stage: "高中", status: "报名中", deadline: deadline, exam: exam, desc: desc, createdBy: user.id };
    GZ.data.events.push(ev);
    GZ.addLog("发布赛事", "发布「" + title + "」（" + subject + " · 高中，报名截止 " + deadline + "）", { schoolId: user.schoolId || null });
    GZ.save();
    GZ.state.eventsSelected = ev.id;
    GZ.closeModal(); GZ.toast("赛事已发布"); GZ.render();
  };

  /* ---------- 资格规则校验 ---------- */
  GZ.views.rulecheck = function (user, state) {
    var staff = GZ.isStaff(user);
    var student = null;
    if (staff) {
      var scope = GZ.scopeStudents(user);
      if (!scope.length) return GZ.pageHead("资格规则校验", "逐条展示资格规则引擎的校验结果。") + `<div class="gc-panel">${GZ.emptyHTML("当前范围内暂无学生。", "users")}</div>`;
      student = scope[0];
      scope.forEach(function (s) { if (s.id === state.ruleStudent) student = s; });
    } else if (user.role === "student") {
      student = GZ.studentById(user.studentId);
    }
    if (!student) return GZ.pageHead("资格规则校验", "逐条展示资格规则引擎的校验结果。") + `<div class="gc-panel">${GZ.emptyHTML("未找到可校验的学生。", "rule")}</div>`;
    var defaultTarget = student.stage === "小学" ? "screening" : student.stage === "初中" ? "csp" : "inf";
    var target = state.ruleTarget || defaultTarget;
    var validTarget = false;
    GZ.RULE_TARGETS.forEach(function (t) { if (t.key === target) validTarget = true; });
    if (!validTarget) target = defaultTarget;
    var check = GZ.checkEligibility(student, target);
    var g = GZ.bestGesp(student.id);
    var sc = GZ.schoolById(student.schoolId);
    var teacher = student.teacherId ? GZ.userById(student.teacherId) : null;
    var studentControl = "";
    if (staff) {
      var opts = GZ.scopeStudents(user).map(function (s) {
        return `<option value="${s.id}"${s.id === student.id ? " selected" : ""}>${GZ.esc(s.name)} · ${GZ.esc(GZ.schoolName(s.schoolId))} · ${GZ.esc(s.stage)} · ${GZ.esc(s.grade)}</option>`;
      }).join("");
      studentControl = `<div class="field"><span>选择学生</span><select class="gc-control" data-change="ruleStudent">${opts}</select></div>`;
    }
    var targetOpts = GZ.RULE_TARGETS.map(function (t) { return `<option value="${t.key}"${t.key === target ? " selected" : ""}>${GZ.esc(t.label)}</option>`; }).join("");
    var kv = `<dl class="gc-kv"><dt>姓名</dt><dd>${GZ.esc(student.name)}</dd><dt>学校</dt><dd>${GZ.esc(sc ? sc.name : "—")}</dd><dt>学段 / 年级</dt><dd>${GZ.esc(student.stage)} · ${GZ.esc(student.grade)}</dd><dt>教练</dt><dd>${GZ.esc(teacher ? teacher.name : "未分配 / 跨校")}</dd><dt>GESP 最佳</dt><dd>${g ? "GESP " + g.level + " 级 · " + g.score + " 分" : "暂无 GESP 记录"}</dd><dt>CSP-J / CSP-S</dt><dd>${(student.cspJ == null && student.cspS == null) ? "暂无 CSP 成绩" : "CSP-J " + (student.cspJ == null ? "—" : student.cspJ) + " 分 · CSP-S " + (student.cspS == null ? "—" : student.cspS) + " 分"}</dd></dl>`;
    var res = `<div class="gc-result ${check.ok ? "ok" : "bad"}">${GZ.icon(check.ok ? "check" : "x")}<div><b>${check.ok ? "符合该事项的资格要求" : "暂不符合该事项的资格要求"}</b><span>${GZ.esc(GZ.summaryForCheck(check, target))}</span></div></div>`;
    var items = `<div class="gc-stack" style="gap:8px">${GZ.ruleItems(check.items)}</div><p class="gc-small" style="margin-top:8px">标记为「仅供参考」的项不参与总体结论；例如 GESP 未达免考条件时，只要 CSP-S 达到门槛，信息学竞赛报名仍可通过。</p>`;
    var r = GZ.data.rules;
    var ruleSummary = `<div class="gc-note-box"><b>当前生效规则</b><br>GESP 免考：${r.gespExempt.enabled ? "开启，需 " + r.gespExempt.minLevel + " 级且 " + r.gespExempt.minScore + " 分" : "关闭"}<br>CSP-S 门槛（信息学竞赛）：${r.cspSGate.enabled ? "开启，" + r.cspSGate.minScore + " 分" : "关闭"}<br>学段限制：${r.stageLimit.enabled ? "开启" : "关闭"}<br>NOIP 体验资格校内初筛线：${r.noipMinScore} 分（仅校内体验资格，不代表正式资格）</div>`;
    var actions = `<button class="btn btn-ghost btn-sm" type="button" data-action="goto" data-route="${staff && user.role === "researcher" && user.level === "city" ? "rules" : (GZ.isStaff(user) ? "rules" : "growth")}">${staff ? "查看规则配置" : "成长记录本"}</button>`;
    var head = GZ.pageHead("资格规则校验", "资格规则可配置；规则调整只影响后续校验，已有报名保留提交时的资格快照。", actions);
    return head + `<div class="gc-stack">` +
      GZ.panelHTML("校验对象", (staff ? `<div class="gc-form-inline">${studentControl}<div class="field"><span>校验事项</span><select class="gc-control" data-change="ruleTarget">${targetOpts}</select></div></div>` : `<div class="gc-form-inline"><div class="field"><span>校验事项</span><select class="gc-control" data-change="ruleTarget">${targetOpts}</select></div></div>`) + `<div class="gc-divider"></div>${kv}`) +
      GZ.panelHTML("校验结果", res + `<p class="gc-small" style="margin:0 0 8px">校验事项：${GZ.esc(targetLabel(target))}（${GZ.esc(student.name)}）</p>` + items) +
      GZ.panelHTML("当前规则", ruleSummary) +
      `</div>` +
      `<p class="gc-modal-note">演示说明：以上结果由前端规则引擎按当前配置实时计算；正式版应纳入服务端统一鉴权与审计。</p>`;
  };
  GZ.actions.ruleStudent = function (el) {
    GZ.state.ruleStudent = el.value;
    GZ.render();
  };
  GZ.actions.ruleTarget = function (el) {
    GZ.state.ruleTarget = el.value;
    GZ.render();
  };

  /* ---------- 规则配置 ---------- */
  GZ.views.rules = function (user, state) {
    if (!GZ.isStaff(user)) return `<div class="gc-panel">${GZ.emptyHTML("当前身份无法访问规则配置。", "sliders")}</div>`;
    var canEdit = user.role === "researcher" && user.level === "city";
    var r = GZ.data.rules;
    var dis = canEdit ? "" : " disabled";
    var switchRow = function (name, label, checked) {
      return `<label class="gc-switch"><input type="checkbox" name="${name}"${checked ? " checked" : ""}${dis}>${GZ.esc(label)}</label>`;
    };
    var cards = `<div class="gc-rule-card"><h3>GESP 免考</h3><p>达到指定等级与分数，可免 CSP-J/S 第一轮，用于高中信息学竞赛报名资格。</p>${switchRow("gespEnabled", "启用 GESP 免考", r.gespExempt.enabled)}<div class="field-row"><div class="field"><span>最低等级（1-8）</span><input name="gespLevel" type="number" min="1" max="8" step="1" value="${r.gespExempt.minLevel}"${dis}></div><div class="field"><span>最低分数（0-100）</span><input name="gespScore" type="number" min="0" max="100" step="1" value="${r.gespExempt.minScore}"${dis}></div></div></div>` +
      `<div class="gc-rule-card"><h3>CSP-S 门槛</h3><p>高中信息学竞赛报名需 CSP-S 达到该分数，或符合 GESP 免考条件。关闭后该门槛不参与校验。</p>${switchRow("cspEnabled", "启用 CSP-S 门槛", r.cspSGate.enabled)}<div class="field-row"><div class="field"><span>CSP-S 最低分（0-100）</span><input name="cspScore" type="number" min="0" max="100" step="1" value="${r.cspSGate.minScore}"${dis}></div></div></div>` +
      `<div class="gc-rule-card"><h3>学段限制</h3><p>按事项限定小学 / 初中 / 高中学生范围；关闭后不作为校验条件（演示用）。</p>${switchRow("stageEnabled", "启用学段限制", r.stageLimit.enabled)}<p class="gc-small" style="margin:8px 0 0">正式环境建议保持开启。</p></div>` +
      `<div class="gc-rule-card"><h3>NOIP 体验资格校内初筛线</h3><p>初中学生 CSP-S 达到该分数，可由教练 / 管理员加入校内初筛名单；仅用于体验资格初筛，不代表正式资格。</p><div class="field-row"><div class="field"><span>CSP-S 初筛线（0-100）</span><input name="noipScore" type="number" min="0" max="100" step="1" value="${r.noipMinScore}"${dis}></div></div></div>`;
    var form = `<form data-action="saveRules" class="gc-stack">` +
      `<div class="gc-rules-grid">${cards}</div>` +
      (canEdit ? `<div class="gc-row"><button class="btn btn-primary" type="submit">保存规则</button><button class="btn btn-ghost" type="button" data-action="resetRules">恢复默认</button><span class="gc-small">仅市级教研员可编辑；修改后只影响后续校验。</span></div>` : `<div class="gc-note-box">当前账号只读：只有市级教研员可以修改资格规则。规则调整只影响后续校验，已有报名保留提交时的资格快照。</div>`) +
      `</form>`;
    return GZ.pageHead("规则配置", "资格规则可配置：GESP 免考、CSP-S 门槛、学段限制与校内初筛线。", canEdit ? `<span class="badge badge-primary">市级教研员 · 可编辑</span>` : `<span class="badge badge-muted">只读</span>`) +
      `<div class="gc-note-box">规则修改后，请在「资格规则校验」中验证示例学生；已有报名保留提交时的资格快照，新报名使用最新规则。</div>` + form +
      `<p class="gc-modal-note">演示环境中的规则保存在本机浏览器；正式版由市级管理员在服务端配置并记录审计。</p>`;
  };
  GZ.actions.saveRules = function (el) {
    var user = GZ.user;
    if (!(user.role === "researcher" && user.level === "city")) { GZ.toast("只有市级教研员可以修改规则"); return; }
    var fd = new FormData(el);
    var lv = Number(fd.get("gespLevel"));
    var gs = Number(fd.get("gespScore"));
    var cs = Number(fd.get("cspScore"));
    var ns = Number(fd.get("noipScore"));
    if (!Number.isInteger(lv) || lv < 1 || lv > 8) { GZ.toast("GESP 最低等级需为 1 到 8 的整数"); return; }
    if (!Number.isFinite(gs) || gs < 0 || gs > 100) { GZ.toast("GESP 最低分数需在 0 到 100 之间"); return; }
    if (!Number.isFinite(cs) || cs < 0 || cs > 100) { GZ.toast("CSP-S 门槛需在 0 到 100 之间"); return; }
    if (!Number.isFinite(ns) || ns < 0 || ns > 100) { GZ.toast("NOIP 初筛线需在 0 到 100 之间"); return; }
    GZ.data.rules = {
      gespExempt: { enabled: fd.get("gespEnabled") === "on", minLevel: lv, minScore: gs },
      cspSGate: { enabled: fd.get("cspEnabled") === "on", minScore: cs },
      stageLimit: { enabled: fd.get("stageEnabled") === "on" },
      noipMinScore: ns
    };
    var r = GZ.data.rules;
    GZ.addLog("规则更新", "资格规则更新：GESP 免考" + (r.gespExempt.enabled ? "开启（" + r.gespExempt.minLevel + " 级 / " + r.gespExempt.minScore + " 分）" : "关闭") + "；CSP-S 门槛" + (r.cspSGate.enabled ? "开启（" + r.cspSGate.minScore + " 分）" : "关闭") + "；学段限制" + (r.stageLimit.enabled ? "开启" : "关闭") + "；NOIP 初筛线 " + r.noipMinScore + " 分", { schoolId: null });
    GZ.save();
    GZ.toast("规则已保存，只影响后续校验");
    GZ.render();
  };
  GZ.actions.resetRules = function () {
    var user = GZ.user;
    if (!(user.role === "researcher" && user.level === "city")) { GZ.toast("只有市级教研员可以恢复默认规则"); return; }
    GZ.openModal(GZ.modal("恢复默认规则", `<p class="gc-muted">将恢复为种子数据的默认规则（GESP 7 级且 80 分免考、CSP-S 门槛 60 分、学段限制开启、NOIP 初筛线 55 分）。已有报名不受影响。</p>`, `<button class="btn btn-ghost" type="button" data-modal-close>取消</button><button class="btn btn-primary" type="button" data-action="doResetRules">恢复默认</button>`));
  };
  GZ.actions.doResetRules = function () {
    var user = GZ.user;
    if (!(user.role === "researcher" && user.level === "city")) { GZ.toast("只有市级教研员可以恢复默认规则"); return; }
    GZ.data.rules = GZ.deepClone(window.GZ_SEED.rules);
    GZ.addLog("规则更新", "资格规则恢复为默认值（GESP 7 级 / 80 分；CSP-S 60 分；学段限制开启；NOIP 初筛线 55 分）", { schoolId: null });
    GZ.save();
    GZ.closeModal();
    GZ.toast("已恢复默认规则");
    GZ.render();
  };

  window.GZ = GZ;
})();
