(function () {
  "use strict";
  var GZ = window.GZ = window.GZ || {};
  var KEY = "gzol_demo_v1";
  var SESSION_KEY = "gzol_demo_session";
  var NL = String.fromCharCode(10);
  var DQ = String.fromCharCode(34);
  GZ.KEY = KEY; GZ.SESSION_KEY = SESSION_KEY;
  GZ.SUBJECTS = ["数学", "物理", "化学", "生物", "信息学"];
  GZ.subjectClass = { "信息学": "s1", "数学": "s2", "物理": "s3", "化学": "s4", "生物": "s5" };
  GZ.ROLE_NAMES = { student: "学生", teacher: "教师 / 教练", admin: "学校管理员", researcher: "市 / 区教研员", parent: "家长" };
  GZ.RULE_TARGETS = [
    { key: "screening", label: "小学筛查与计算思维启蒙" },
    { key: "csp", label: "CSP-J/S 训练 / 第一轮" },
    { key: "noip", label: "NOIP 体验资格校内初筛" },
    { key: "inf", label: "高中信息学竞赛报名" },
    { key: "other", label: "高中其他四科竞赛报名" }
  ];
  GZ.CSV_TEMPLATE = "学段,学校,姓名,学科,赛事名称,年份,奖项";
  GZ.IMPORT_SAMPLE = [
    "学段,学校,姓名,学科,赛事名称,年份,奖项",
    "初中,广州市第二中学,刘子涵,信息学,2024 年广州市青少年信息学竞赛,2024,二等奖",
    "初中,广州市第二中学,王浩然,数学,2025 年广州市初中数学联赛,2025,三等奖",
    "初中,广州市第二中学,张思远,信息学,2025 年广州市青少年信息学竞赛,2025,一等奖",
    "高中,广州市执信中学,赵欣然,物理,2025 年广州市中学生物理竞赛,2025,二等奖",
    "初中,广州市第二中学,刘子涵,信息学,2024 年广州市青少年信息学竞赛,2024,二等奖",
    "高中,广州市第二中学,查无此人,数学,2025 年广州市高中数学联赛,2025,一等奖",
    "高中,不存在的学校,刘子涵,数学,2025 年广州市高中数学联赛,2025,一等奖"
  ].join(NL);

  GZ.deepClone = function (o) { return JSON.parse(JSON.stringify(o)); };
  GZ.loadData = function () {
    var seeded = GZ.deepClone(window.GZ_SEED);
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var d = JSON.parse(raw);
        if (d && d.meta && d.students && d.users) {
          var changed = false;
          Object.keys(seeded).forEach(function (k) {
            if (d[k] === undefined || d[k] === null) { d[k] = seeded[k]; changed = true; }
          });
          if (d.rules && seeded.rules) {
            Object.keys(seeded.rules).forEach(function (k) {
              if (d.rules[k] === undefined) { d.rules[k] = seeded.rules[k]; changed = true; }
            });
          }
          if (seeded.meta && d.meta && (!d.meta.version || d.meta.version < seeded.meta.version)) {
            d.meta.version = seeded.meta.version; changed = true;
          }
          if (changed) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e2) { /* 写回失败不阻断 */ } }
          return d;
        }
      }
    } catch (e) { /* 读取失败时回退种子 */ }
    localStorage.setItem(KEY, JSON.stringify(seeded));
    return seeded;
  };
  GZ.save = function () {
    try { localStorage.setItem(KEY, JSON.stringify(GZ.data)); } catch (e) { if (GZ.toast) GZ.toast("本机存储写入失败，请检查浏览器隐私设置"); }
  };
  GZ.resetData = function () {
    GZ.data = GZ.deepClone(window.GZ_SEED);
    localStorage.setItem(KEY, JSON.stringify(GZ.data));
    localStorage.removeItem(SESSION_KEY);
    GZ.user = null;
  };
  GZ.today = function () { return GZ.data.meta.today; };
  GZ.pad2 = function (n) { return n < 10 ? "0" + n : "" + n; };
  GZ.stamp = function () {
    var d = new Date();
    return GZ.data.meta.today + " " + GZ.pad2(d.getHours()) + ":" + GZ.pad2(d.getMinutes());
  };
  GZ.uid = function (prefix) {
    return prefix + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  };
  GZ.esc = function (v) {
    var s = String(v == null ? "" : v);
    var out = "";
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i);
      if (c === "&") out += "&amp;";
      else if (c === "<") out += "&lt;";
      else if (c === ">") out += "&gt;";
      else if (c === DQ) out += "&quot;";
      else if (c === String.fromCharCode(39)) out += "&#39;";
      else out += c;
    }
    return out;
  };
  GZ.icon = function (name) {
    return `<svg class="ic" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
  };
  GZ.badge = function (text, tone) {
    return `<span class="badge badge-${tone || "muted"}">${GZ.esc(text)}</span>`;
  };
  GZ.roleLabel = function (user) {
    if (!user) return "";
    if (user.role === "teacher") return "教师 / 教练";
    if (user.role === "admin") return "学校管理员";
    if (user.role === "researcher") return user.level === "city" ? "市级教研员" : "区级教研员";
    return GZ.ROLE_NAMES[user.role] || "";
  };
  GZ.userById = function (id) {
    var arr = GZ.data.users;
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
    return null;
  };
  GZ.studentById = function (id) {
    var arr = GZ.data.students;
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
    return null;
  };
  GZ.schoolById = function (id) {
    var arr = GZ.data.schools;
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
    return null;
  };
  GZ.eventById = function (id) {
    var arr = GZ.data.events;
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
    return null;
  };
  GZ.screeningById = function (id) {
    var arr = GZ.data.screenings;
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
    return null;
  };
  GZ.problemById = function (id) {
    var arr = GZ.data.problems;
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
    return null;
  };
  GZ.regById = function (id) {
    var arr = GZ.data.registrations;
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
    return null;
  };
  GZ.userContext = function (user) {
    if (!user) return { title: "", sub: "" };
    if (user.role === "student") {
      var st = GZ.studentById(user.studentId);
      if (!st) return { title: user.name, sub: "学生" };
      var sc = GZ.schoolById(st.schoolId);
      return { title: sc ? sc.name : "", sub: st.stage + " · " + st.grade + " · " + user.name };
    }
    if (user.role === "parent") {
      var child = GZ.studentById(user.childId);
      var cs = child ? GZ.schoolById(child.schoolId) : null;
      return { title: "家长端", sub: child ? child.name + " · " + (cs ? cs.name : "") + " " + child.grade : "未绑定学生" };
    }
    if (user.role === "researcher") {
      return { title: user.title || "教研院", sub: user.level === "city" ? "全市范围" : (user.district || "") + "范围" };
    }
    var s = GZ.schoolById(user.schoolId);
    var stg = user.stages && user.stages.length ? " · 所带学段：" + user.stages.join(" / ") : "";
    return { title: s ? s.name : "", sub: (user.title || GZ.roleLabel(user)) + stg };
  };

  /* ---------- 会话 ---------- */
  GZ.login = function (account, password) {
    var u = null;
    GZ.data.users.forEach(function (x) { if (x.account === account) u = x; });
    if (!u) return { ok: false, msg: "未找到该演示账号，请查看登录页的演示账号说明" };
    if (password !== u.password) return { ok: false, msg: "密码不正确（演示账号统一密码为 12345678）" };
    GZ.user = u;
    localStorage.setItem(SESSION_KEY, u.id);
    GZ.addLog("登录", u.name + " 以" + GZ.roleLabel(u) + "身份登录", { schoolId: u.schoolId || null });
    GZ.save();
    return { ok: true, user: u };
  };
  GZ.restoreSession = function () {
    var id = localStorage.getItem(SESSION_KEY);
    GZ.user = id ? GZ.userById(id) : null;
    return GZ.user;
  };
  GZ.logout = function () {
    if (GZ.user) { GZ.addLog("退出", GZ.user.name + " 退出登录", { schoolId: GZ.user.schoolId || null }); GZ.save(); }
    localStorage.removeItem(SESSION_KEY);
    GZ.user = null;
  };
  GZ.init = function () {
    GZ.data = GZ.loadData();
    GZ.finalizeStaleJudging();
    GZ.restoreSession();
    return GZ.data;
  };
  GZ.addLog = function (action, detail, opts) {
    opts = opts || {};
    var actor = GZ.userById(opts.actorId || (GZ.user ? GZ.user.id : "")) || null;
    var entry = {
      id: GZ.uid("log"),
      time: GZ.stamp(),
      actorId: actor ? actor.id : "system",
      actorName: actor ? actor.name : "系统",
      actorRole: actor ? actor.role : "system",
      action: action,
      detail: detail,
      schoolId: opts.schoolId !== undefined ? opts.schoolId : (actor ? (actor.schoolId || null) : null)
    };
    GZ.data.auditLogs.push(entry);
    return entry;
  };
  GZ.logsFor = function (user) {
    var logs = GZ.data.auditLogs.slice().reverse();
    if (!user) return [];
    if (user.role === "researcher" && user.level === "city") return logs;
    if (user.role === "researcher") {
      return logs.filter(function (l) {
        if (l.actorId === user.id) return true;
        var sc = l.schoolId ? GZ.schoolById(l.schoolId) : null;
        return !!(sc && sc.district === user.district);
      });
    }
    if (user.role === "admin") {
      return logs.filter(function (l) { return l.actorId === user.id || l.schoolId === user.schoolId; });
    }
    return logs.filter(function (l) { return l.actorId === user.id; });
  };

  /* ---------- 权限范围 ---------- */
  GZ.scopeStudents = function (user) {
    if (!user) return [];
    if (user.role === "student") { var s = GZ.studentById(user.studentId); return s ? [s] : []; }
    if (user.role === "parent") { var c = GZ.studentById(user.childId); return c ? [c] : []; }
    if (user.role === "teacher") return GZ.data.students.filter(function (s) { return s.teacherId === user.id; });
    if (user.role === "admin") return GZ.data.students.filter(function (s) { return s.schoolId === user.schoolId; });
    if (user.role === "researcher") {
      if (user.level === "city") return GZ.data.students.slice();
      return GZ.data.students.filter(function (s) { var sc = GZ.schoolById(s.schoolId); return sc && sc.district === user.district; });
    }
    return [];
  };
  GZ.crossAccessIds = function (user) {
    if (!user) return [];
    var base = GZ.scopeStudents(user).map(function (s) { return s.id; });
    var ids = [];
    GZ.data.approvals.forEach(function (a) {
      if (a.type === "cross_school" && a.applicantId === user.id && a.status === "approved" && a.studentId && base.indexOf(a.studentId) < 0 && GZ.studentById(a.studentId)) ids.push(a.studentId);
    });
    return ids;
  };
  GZ.growthStudents = function (user) {
    var all = GZ.scopeStudents(user).slice();
    var have = all.map(function (s) { return s.id; });
    GZ.crossAccessIds(user).forEach(function (id) {
      if (have.indexOf(id) < 0) { var st = GZ.studentById(id); if (st) all.push(st); }
    });
    return all;
  };
  GZ.hasCrossAccess = function (user, studentId) { return GZ.crossAccessIds(user).indexOf(studentId) >= 0; };
  GZ.canManageStudent = function (user, student) {
    if (!user || !student) return false;
    if (user.role === "teacher") return student.teacherId === user.id;
    if (user.role === "admin") return student.schoolId === user.schoolId;
    return false;
  };
  GZ.staffRegistrations = function (user, eventId) {
    var ids = GZ.scopeStudents(user).map(function (s) { return s.id; });
    return GZ.data.registrations.filter(function (r) { return r.eventId === eventId && ids.indexOf(r.studentId) >= 0; });
  };
  GZ.isStaff = function (user) { return !!user && (user.role === "teacher" || user.role === "admin" || user.role === "researcher"); };

  /* ---------- 成长记录 ---------- */
  GZ.addRecord = function (studentId, stage, type, title, detail, date, source) {
    GZ.data.growthRecords.push({ id: GZ.uid("gr"), studentId: studentId, stage: stage, type: type, title: title, detail: detail || "", date: date || GZ.today(), source: source || "system" });
  };
  GZ.logGrowthAccess = function (user, student) {
    if (!user || !student) return;
    if (user.role === "student" || user.role === "parent") return;
    var base = GZ.scopeStudents(user).some(function (s) { return s.id === student.id; });
    if (user.role === "researcher" && user.level === "city") {
      GZ.addLog("市级查询", "查看 " + student.name + " 的跨学段成长记录（市级直接查询留痕）", { schoolId: student.schoolId });
      GZ.save();
    } else if (!base) {
      GZ.addLog("跨校查询", "查看 " + student.name + " 的成长记录（已获市级审批）", { schoolId: student.schoolId });
      GZ.save();
    }
  };

  /* ---------- GESP / 资格规则 ---------- */
  GZ.bestGesp = function (studentId) {
    var arr = GZ.data.gesps.filter(function (g) { return g.studentId === studentId; });
    if (!arr.length) return null;
    arr.sort(function (a, b) { return b.level - a.level || b.score - a.score; });
    return arr[0];
  };
  GZ.gespInfo = function (studentId) {
    var rule = GZ.data.rules.gespExempt;
    var g = GZ.bestGesp(studentId);
    if (!rule.enabled) return { pass: false, detail: "GESP 免考规则已关闭", record: g };
    if (!g) return { pass: false, detail: "暂无 GESP 记录", record: null };
    var pass = g.level >= rule.minLevel && g.score >= rule.minScore;
    var detail = "最佳记录：GESP " + g.level + " 级 · " + g.score + " 分；免考要求：" + rule.minLevel + " 级且 " + rule.minScore + " 分，" + (pass ? "符合免考条件" : "未达免考条件");
    return { pass: pass, detail: detail, record: g };
  };
  GZ.targetNeed = function (target) {
    if (target === "screening") return "小学";
    if (target === "csp") return "初中 / 高中";
    if (target === "noip") return "初中";
    return "高中";
  };
  GZ.targetStageOk = function (student, target) {
    var stage = student.stage;
    if (target === "screening") return stage === "小学";
    if (target === "csp") return stage === "初中" || stage === "高中";
    if (target === "noip") return stage === "初中";
    return stage === "高中";
  };
  GZ.checkEligibility = function (student, target) {
    var rules = GZ.data.rules;
    var items = [];
    if (rules.stageLimit.enabled) {
      var stageOk = GZ.targetStageOk(student, target);
      items.push({ key: "stage", label: "学段限制", pass: stageOk, info: false, detail: stageOk ? "学段「" + student.stage + "」符合本项要求" : "学段「" + student.stage + "」不符合本项要求（要求：" + GZ.targetNeed(target) + "）" });
    } else {
      items.push({ key: "stage", label: "学段限制", pass: true, info: true, detail: "学段限制规则已关闭，本次不校验学段" });
    }
    var exempt = false;
    if (target === "csp" || target === "inf") {
      var gi = GZ.gespInfo(student.id);
      exempt = gi.pass;
      items.push({ key: "gesp", label: target === "csp" ? "GESP 免考（CSP-J/S 第一轮）" : "GESP 免考", pass: gi.pass, info: true, detail: gi.detail });
    }
    if (target === "noip") {
      var line = rules.noipMinScore;
      var noipOk = student.cspS != null && student.cspS >= line;
      items.push({ key: "noip", label: "CSP-S 校内初筛线", pass: noipOk, detail: student.cspS == null ? "暂无 CSP-S 成绩，无法进入校内初筛" : "CSP-S 成绩 " + student.cspS + " 分，" + (noipOk ? "达到" : "未达到") + "校内初筛线 " + line + " 分；该名单仅用于校内体验资格初筛" });
    }
    if (target === "inf") {
      if (rules.cspSGate.enabled) {
        var gateOk = exempt || (student.cspS != null && student.cspS >= rules.cspSGate.minScore);
        var detail;
        if (exempt) detail = "已通过 GESP 免考，无需 CSP-S 门槛";
        else if (student.cspS == null) detail = "暂无 CSP-S 成绩，且无 GESP 免考记录；门槛为 " + rules.cspSGate.minScore + " 分";
        else detail = "CSP-S 成绩 " + student.cspS + " 分，" + (student.cspS >= rules.cspSGate.minScore ? "达到" : "未达到") + "门槛 " + rules.cspSGate.minScore + " 分；无 GESP 免考记录";
        items.push({ key: "cspS", label: "CSP-S 门槛", pass: gateOk, detail: detail });
      } else {
        items.push({ key: "cspS", label: "CSP-S 门槛", pass: true, info: true, detail: "CSP-S 门槛规则已关闭" });
      }
    }
    var ok = items.filter(function (i) { return !i.info; }).every(function (i) { return i.pass; });
    return { ok: ok, exempt: exempt, items: items };
  };
  GZ.summaryForCheck = function (check, target) {
    if (!check.ok) {
      var bad = check.items.filter(function (i) { return !i.info && !i.pass; }).map(function (i) { return i.detail; });
      return bad.join("；");
    }
    if (target === "inf") return check.exempt ? "GESP 免考" : "CSP-S 达标";
    if (target === "other") return "高中学段符合要求";
    if (target === "noip") return "达到 CSP-S 校内初筛线";
    if (target === "screening") return "小学学段符合要求";
    return "学段符合要求";
  };
  GZ.registerEvent = function (studentId, eventId) {
    var st = GZ.studentById(studentId);
    var ev = GZ.eventById(eventId);
    if (!st || !ev) return { ok: false, msg: "学生或赛事不存在" };
    if (ev.status !== "报名中") return { ok: false, msg: "当前赛事不在报名阶段（" + ev.status + "）" };
    if (ev.deadline < GZ.today()) return { ok: false, msg: "报名已截止（截止日期 " + ev.deadline + "）" };
    var active = GZ.data.registrations.some(function (r) { return r.eventId === ev.id && r.studentId === st.id && (r.status === "pending" || r.status === "approved"); });
    if (active) return { ok: false, msg: "该赛事已有有效报名，请勿重复提交" };
    var target = ev.subject === "信息学" ? "inf" : "other";
    var check = GZ.checkEligibility(st, target);
    if (!check.ok) return { ok: false, msg: "资格校验未通过", check: check, target: target };
    var note = GZ.summaryForCheck(check, target);
    var reg = { id: GZ.uid("reg"), eventId: ev.id, studentId: st.id, status: "pending", ruleOk: true, ruleNote: note, createdAt: GZ.stamp() };
    GZ.data.registrations.push(reg);
    GZ.addRecord(st.id, "高中", "报名", "报名「" + ev.title + "」", "资格校验通过（" + note + "），等待学校审核", GZ.today(), "system");
    GZ.addLog("报名提交", st.name + " 报名「" + ev.title + "」，资格校验通过（" + note + "）", { schoolId: st.schoolId });
    GZ.save();
    return { ok: true, reg: reg, check: check };
  };
  GZ.reviewRegistration = function (user, regId, decision, note) {
    var reg = GZ.regById(regId);
    if (!reg) return { ok: false, msg: "报名记录不存在" };
    var st = GZ.studentById(reg.studentId);
    var ev = GZ.eventById(reg.eventId);
    if (!st || !ev) return { ok: false, msg: "报名关联数据不存在" };
    if (!GZ.canManageStudent(user, st)) return { ok: false, msg: "只能审核自己名下的学生（教师）或本校学生（管理员）" };
    if (reg.status !== "pending") return { ok: false, msg: "该报名已处理，不能重复审核" };
    if (decision === "rejected") {
      if (!note || !note.trim()) return { ok: false, msg: "驳回时请填写理由" };
      reg.status = "rejected";
      reg.rejectNote = note.trim();
    } else if (decision === "approved") {
      reg.status = "approved";
    } else return { ok: false, msg: "未知的审核动作" };
    reg.reviewedBy = user.id;
    reg.reviewedAt = GZ.stamp();
    GZ.addLog(decision === "approved" ? "报名审核通过" : "报名审核驳回", st.name + "「" + ev.title + "」" + (decision === "approved" ? "审核通过" : "审核驳回：" + note.trim()), { schoolId: st.schoolId });
    GZ.save();
    return { ok: true, reg: reg };
  };
  GZ.makeCertNo = function (ev) {
    var codes = { "数学": "MATH", "物理": "PHY", "化学": "CHEM", "生物": "BIO", "信息学": "INF" };
    var code = codes[ev.subject] || "SUBJ";
    var year = (ev.exam || ev.deadline || GZ.today()).slice(0, 4);
    var n = GZ.data.registrations.filter(function (r) { return r.certNo; }).length + 1;
    var no = "";
    do { no = "GZ-" + code + "-" + year + "-" + String(n).padStart(3, "0"); n += 1; } while (GZ.data.registrations.some(function (r) { return r.certNo === no; }));
    return no;
  };
  GZ.recordScore = function (user, regId, score, award) {
    var reg = GZ.regById(regId);
    if (!reg) return { ok: false, msg: "报名记录不存在" };
    var st = GZ.studentById(reg.studentId);
    var ev = GZ.eventById(reg.eventId);
    if (!st || !ev) return { ok: false, msg: "关联数据不存在" };
    if (!GZ.canManageStudent(user, st)) return { ok: false, msg: "只能录入自己名下学生（教师）或本校学生（管理员）的成绩" };
    if (reg.status !== "approved") return { ok: false, msg: "需先审核通过报名后才能录入成绩" };
    var n = Number(score);
    if (score === "" || isNaN(n) || n < 0 || n > 100) return { ok: false, msg: "成绩需为 0 到 100 之间的数字" };
    var allowed = ["", "三等奖", "二等奖", "一等奖"];
    if (allowed.indexOf(award) < 0) return { ok: false, msg: "奖项取值不合法" };
    reg.score = Math.round(n * 10) / 10;
    reg.award = award || "";
    reg.certNo = award ? (reg.certNo || GZ.makeCertNo(ev)) : null;
    reg.scoredBy = user.id;
    reg.scoredAt = GZ.stamp();
    var detail = "成绩 " + reg.score + " 分" + (reg.award ? " · " + reg.award : "") + (reg.certNo ? " · 证书编号 " + reg.certNo : "");
    GZ.addRecord(st.id, "高中", "成绩", ev.title + " · " + (reg.award || "成绩已录入"), detail, GZ.today(), "system");
    GZ.addLog("成绩录入", "录入 " + st.name + "「" + ev.title + "」成绩：" + detail, { schoolId: st.schoolId });
    GZ.save();
    return { ok: true, reg: reg };
  };

  /* ---------- 小学空间 ---------- */
  GZ.completeScreening = function (studentId, screeningId) {
    var st = GZ.studentById(studentId);
    var round = GZ.screeningById(screeningId);
    if (!st || !round) return { ok: false, msg: "学生或筛查轮次不存在" };
    if (st.stage !== "小学") return { ok: false, msg: "小学筛查仅面向小学学段学生" };
    if (GZ.data.screeningParticipants.some(function (p) { return p.screeningId === screeningId && p.studentId === studentId; })) {
      return { ok: false, msg: "本轮筛查已完成，无需重复提交" };
    }
    GZ.data.screeningParticipants.push({
      id: GZ.uid("sp"), screeningId: screeningId, studentId: studentId, status: "completed", completedAt: GZ.today(),
      observations: ["完成了全部 5 项小任务", "愿意尝试不同的方法", "能按自己的节奏完成作答"]
    });
    GZ.addRecord(st.id, "小学", "筛查", "完成「" + round.title + "」", "已完成全部 5 项小任务；仅作观察记录，不排名、不下结论", GZ.today(), "system");
    GZ.save();
    return { ok: true };
  };
  GZ.completeActivity = function (studentId, activityId) {
    var st = GZ.studentById(studentId);
    var act = null;
    GZ.data.activities.forEach(function (a) { if (a.id === activityId) act = a; });
    if (!st || !act) return { ok: false, msg: "学生或活动不存在" };
    if (st.stage !== "小学") return { ok: false, msg: "计算思维启蒙活动面向小学学段学生" };
    if (GZ.data.activityCompletions.some(function (c) { return c.studentId === studentId && c.activityId === activityId; })) return { ok: false, msg: "该活动已标记完成" };
    GZ.data.activityCompletions.push({ studentId: studentId, activityId: activityId });
    GZ.addRecord(st.id, "小学", "启蒙", "完成「" + act.title + "」启蒙活动", act.desc, GZ.today(), "system");
    GZ.save();
    return { ok: true };
  };
  GZ.createScreening = function (user, title, grades) {
    if (!GZ.isStaff(user)) return { ok: false, msg: "无权发布筛查轮次" };
    if (!title || !title.trim()) return { ok: false, msg: "请填写筛查轮次名称" };
    if (!grades || !grades.length) return { ok: false, msg: "请选择参与年级" };
    var round = { id: GZ.uid("scr"), title: title.trim(), grades: grades, status: "进行中", start: GZ.today(), end: "", createdBy: user.id };
    GZ.data.screenings.push(round);
    GZ.addLog("发布筛查", "发布小学筛查轮次「" + round.title + "」（" + grades.join(" / ") + "）", { schoolId: user.schoolId || null });
    GZ.save();
    return { ok: true, round: round };
  };
  GZ.addGesp = function (user, studentId, level, score, date) {
    var st = GZ.studentById(studentId);
    if (!st) return { ok: false, msg: "学生不存在" };
    if (!GZ.canManageStudent(user, st)) return { ok: false, msg: "只能记录自己名下学生（教师）或本校学生（管理员）的 GESP 成绩" };
    var lv = Number(level), sc = Number(score);
    if (!(lv >= 1 && lv <= 8) || Math.floor(lv) !== lv) return { ok: false, msg: "GESP 等级需为 1 到 8 的整数" };
    if (isNaN(sc) || sc < 0 || sc > 100) return { ok: false, msg: "GESP 分数需为 0 到 100 之间的数字" };
    if (!date) return { ok: false, msg: "请填写认证日期" };
    GZ.data.gesps.push({ id: GZ.uid("g"), studentId: studentId, level: lv, score: sc, date: date });
    GZ.addRecord(st.id, st.stage, "GESP", "参加 GESP " + lv + " 级认证", "成绩：" + sc + " 分（教练端记录）", date, "system");
    GZ.addLog("GESP 记录", "为 " + st.name + " 录入 GESP " + lv + " 级 " + sc + " 分", { schoolId: st.schoolId });
    GZ.save();
    return { ok: true };
  };

  /* ---------- 初中空间 ---------- */
  GZ.interestOf = function (studentId) {
    var hit = null;
    GZ.data.interests.forEach(function (i) { if (i.studentId === studentId) hit = i; });
    return hit ? hit.directions.slice() : [];
  };
  GZ.saveInterest = function (studentId, dirs) {
    var st = GZ.studentById(studentId);
    if (!st) return { ok: false, msg: "学生不存在" };
    var clean = GZ.SUBJECTS.filter(function (s) { return dirs.indexOf(s) >= 0; });
    var found = false;
    GZ.data.interests.forEach(function (i) { if (i.studentId === studentId) { i.directions = clean; i.updatedAt = GZ.today(); found = true; } });
    if (!found) GZ.data.interests.push({ studentId: studentId, directions: clean, updatedAt: GZ.today() });
    GZ.save();
    return { ok: true };
  };
  GZ.shortlistFor = function (studentId) {
    var hit = null;
    GZ.data.shortlists.forEach(function (s) { if (s.studentId === studentId) hit = s; });
    return hit;
  };
  GZ.toggleShortlist = function (user, studentId) {
    var st = GZ.studentById(studentId);
    if (!st) return { ok: false, msg: "学生不存在" };
    if (!GZ.canManageStudent(user, st)) return { ok: false, msg: "只能管理自己名下学生（教师）或本校学生（管理员）的初筛名单" };
    if (st.stage !== "初中") return { ok: false, msg: "NOIP 体验资格校内初筛面向初中学段学生" };
    var has = !!GZ.shortlistFor(studentId);
    if (has) {
      GZ.data.shortlists = GZ.data.shortlists.filter(function (s) { return s.studentId !== studentId; });
      GZ.addLog("校内初筛", "将 " + st.name + " 移出 NOIP 体验资格校内初筛名单（原初筛仅为校内体验资格）", { schoolId: st.schoolId });
      GZ.save();
      return { ok: true, on: false, msg: "已移出校内初筛名单" };
    }
    var check = GZ.checkEligibility(st, "noip");
    if (!check.ok) {
      var bad = check.items.filter(function (i) { return !i.pass && !i.info; }).map(function (i) { return i.detail; });
      return { ok: false, msg: "未达校内初筛条件：" + bad.join("；") };
    }
    GZ.data.shortlists.push({ studentId: studentId, confirmedBy: user.id, date: GZ.today() });
    GZ.addRecord(st.id, "初中", "初筛", "进入 NOIP 体验资格校内初筛名单", "CSP-S " + st.cspS + " 分，达到校内初筛线 " + GZ.data.rules.noipMinScore + " 分；仅校内体验资格初筛，不代表正式资格", GZ.today(), "system");
    GZ.addLog("校内初筛", "确认 " + st.name + " 进入 NOIP 体验资格校内初筛名单", { schoolId: st.schoolId });
    GZ.save();
    return { ok: true, on: true, msg: "已加入校内初筛名单" };
  };
  GZ.judge = function (code, language, problem) {
    var text = String(code || "");
    if (!text.trim()) return { verdict: "failed", detail: "代码为空，未提交成功（模拟判题）", tests: "0/3" };
    var kw = language === "C++ 17" ? ["cout", "printf"] : language === "Java 17" ? ["System.out"] : ["print"];
    var hasOut = kw.some(function (k) { return text.indexOf(k) >= 0; });
    if (!hasOut) return { verdict: "failed", detail: "未检测到输出语句（模拟判题，正式版由 OJ 实际执行）", tests: "0/3" };
    var accept = problem.accept || [problem.sampleOut];
    var matched = accept.some(function (t) { return t && text.indexOf(t) >= 0; });
    if (matched) return { verdict: "passed", detail: "模拟判题通过：命中期望输出", tests: "3/3" };
    return { verdict: "failed", detail: "输出与题目期望不符（模拟判题）", tests: "0/3" };
  };
  GZ.submitCode = function (studentId, problemId, language, code) {
    var st = GZ.studentById(studentId);
    var p = GZ.problemById(problemId);
    if (!st || !p) return { ok: false, msg: "学生或题目不存在" };
    if (p.schoolId !== st.schoolId || p.stage !== st.stage) return { ok: false, msg: "该题目不在你的学校 / 学段题库范围内" };
    if (GZ.data.submissions.some(function (s) { return s.problemId === problemId && s.studentId === studentId && s.status === "judging"; })) return { ok: false, msg: "上一份代码正在评测中，请稍候" };
    var res = GZ.judge(code, language, p);
    var sub = { id: GZ.uid("sub"), problemId: problemId, studentId: studentId, language: language, code: String(code || ""), status: "judging", verdict: res.verdict, detail: res.detail, tests: res.tests, timeMs: 700 + Math.floor(Math.random() * 600), date: GZ.stamp(), createdAtMs: Date.now() };
    GZ.data.submissions.push(sub);
    if (res.verdict === "passed") {
      var title = "完成训练题「" + p.title + "」";
      var exists = GZ.data.growthRecords.some(function (r) { return r.studentId === studentId && r.source === "oj" && r.title === title; });
      if (!exists) GZ.addRecord(studentId, st.stage, "训练", title, "通过模拟判题（正式版对接 OJ 执行真实代码）", GZ.today(), "oj");
    }
    GZ.save();
    return { ok: true, submission: sub };
  };
  GZ.finalizeSubmission = function (id) {
    var sub = null;
    GZ.data.submissions.forEach(function (s) { if (s.id === id) sub = s; });
    if (!sub || sub.status !== "judging") return sub;
    sub.status = sub.verdict;
    GZ.save();
    return sub;
  };
  GZ.finalizeStaleJudging = function () {
    var changed = false;
    GZ.data.submissions.forEach(function (s) {
      if (s.status === "judging" && Date.now() - (s.createdAtMs || 0) > 1500) { s.status = s.verdict; changed = true; }
    });
    if (changed) GZ.save();
  };
  GZ.publishProblem = function (user, title, difficulty, desc, sampleOut) {
    if (user.role !== "teacher" && user.role !== "admin") return { ok: false, msg: "只有教师或学校管理员可以发布训练题" };
    if (!title || !title.trim()) return { ok: false, msg: "请填写题目标题" };
    if (!desc || !desc.trim()) return { ok: false, msg: "请填写题目描述" };
    if (!sampleOut || !sampleOut.trim()) return { ok: false, msg: "请填写期望输出（模拟判题关键词）" };
    var p = { id: GZ.uid("p"), schoolId: user.schoolId, stage: "初中", title: title.trim(), difficulty: difficulty || "入门", desc: desc.trim(), sampleOut: sampleOut.trim(), accept: [sampleOut.trim()], sample: `print("${(sampleOut || "").trim()}")` };
    GZ.data.problems.push(p);
    GZ.addLog("发布训练题", "发布初中训练题「" + p.title + "」（" + (GZ.schoolById(user.schoolId) || {}).name + " · 初中）", { schoolId: user.schoolId });
    GZ.save();
    return { ok: true, problem: p };
  };

  /* ---------- 审批与导出 ---------- */
  GZ.createExportRequest = function (user, screeningId, reason) {
    if (user.role !== "teacher" && user.role !== "admin") return { ok: false, msg: "只有教师或学校管理员可以发起小学筛查批量导出申请" };
    var round = GZ.screeningById(screeningId);
    if (!round) return { ok: false, msg: "请选择筛查轮次" };
    if (!reason || !reason.trim()) return { ok: false, msg: "请填写导出用途" };
    var ids = GZ.scopeStudents(user).filter(function (s) { return s.stage === "小学"; }).map(function (s) { return s.id; });
    if (!ids.length) return { ok: false, msg: "当前范围内没有小学学段学生，无法申请导出" };
    var ap = { id: GZ.uid("ap"), type: "primary_export", title: "小学筛查批量导出", applicantId: user.id, schoolId: user.schoolId, screeningId: screeningId, studentIds: ids, reason: reason.trim(), status: "pending", createdAt: GZ.stamp() };
    GZ.data.approvals.push(ap);
    GZ.addLog("申请导出", "申请小学筛查批量导出（" + round.title + "），用途：" + ap.reason, { schoolId: user.schoolId });
    GZ.save();
    return { ok: true, approval: ap };
  };
  GZ.createCrossRequest = function (user, studentId, reason) {
    if (!(user.role === "teacher" || user.role === "admin" || (user.role === "researcher" && user.level === "district"))) return { ok: false, msg: "当前身份无需或不能发起跨校查询申请" };
    var st = GZ.studentById(studentId);
    if (!st) return { ok: false, msg: "请选择目标学生" };
    var sc = GZ.schoolById(st.schoolId);
    var sameSchool = user.schoolId && st.schoolId === user.schoolId;
    var sameDistrict = user.role === "researcher" && sc && sc.district === user.district;
    if (sameSchool || sameDistrict) return { ok: false, msg: "该学生在本校本区范围内，可直接通过身份范围查看，无需跨校申请" };
    if (!reason || !reason.trim()) return { ok: false, msg: "请填写跨校查询理由" };
    var dup = GZ.data.approvals.some(function (a) { return a.type === "cross_school" && a.applicantId === user.id && a.studentId === studentId && (a.status === "pending" || a.status === "approved"); });
    if (dup) return { ok: false, msg: "该学生已有待审批或已通过的跨校查询申请" };
    var ap = { id: GZ.uid("ap"), type: "cross_school", title: "跨校查询成长记录", applicantId: user.id, schoolId: user.schoolId || null, studentId: studentId, targetSchoolId: st.schoolId, reason: reason.trim(), status: "pending", createdAt: GZ.stamp() };
    GZ.data.approvals.push(ap);
    GZ.addLog("申请跨校查询", "申请查询 " + st.name + "（" + (sc ? sc.name : "") + "）的成长记录，理由：" + ap.reason, { schoolId: user.schoolId || st.schoolId });
    GZ.save();
    return { ok: true, approval: ap };
  };
  GZ.reviewApproval = function (user, id, decision, note) {
    if (!(user.role === "researcher" && user.level === "city")) return { ok: false, msg: "只有市级教研员可以审批" };
    var ap = null;
    GZ.data.approvals.forEach(function (a) { if (a.id === id) ap = a; });
    if (!ap) return { ok: false, msg: "申请不存在" };
    if (ap.status !== "pending") return { ok: false, msg: "该申请已处理，不能重复审批" };
    if (decision === "rejected" && (!note || !note.trim())) return { ok: false, msg: "驳回时请填写审批意见" };
    ap.status = decision === "approved" ? "approved" : "rejected";
    ap.reviewerId = user.id;
    ap.reviewedAt = GZ.stamp();
    ap.reviewNote = note ? note.trim() : "";
    var applicant = GZ.userById(ap.applicantId);
    GZ.addLog(decision === "approved" ? "审批通过" : "审批驳回", (decision === "approved" ? "通过 " : "驳回 ") + (applicant ? applicant.name : "") + " 的「" + ap.title + "」申请" + (ap.reviewNote ? "；意见：" + ap.reviewNote : ""), { schoolId: ap.schoolId || null });
    GZ.save();
    return { ok: true, approval: ap };
  };
  GZ.approvalRows = function (ap) {
    var round = ap.screeningId ? GZ.screeningById(ap.screeningId) : null;
    var rows = [["姓名", "学校", "年级", "筛查轮次", "参与状态", "观察记录"]];
    (ap.studentIds || []).forEach(function (id) {
      var st = GZ.studentById(id);
      if (!st) return;
      var sc = GZ.schoolById(st.schoolId);
      var pt = null;
      GZ.data.screeningParticipants.forEach(function (p) { if (p.screeningId === ap.screeningId && p.studentId === id) pt = p; });
      rows.push([st.name, sc ? sc.name : "", st.grade, round ? round.title : "", pt ? "已完成" : "未参与", pt ? pt.observations.join("；") : ""]);
    });
    return rows;
  };
  GZ.csvCell = function (v) {
    var s = String(v == null ? "" : v);
    if (s.indexOf(",") >= 0 || s.indexOf(NL) >= 0 || s.indexOf(DQ) >= 0) return DQ + s.split(DQ).join(DQ + DQ) + DQ;
    return s;
  };
  GZ.toCSV = function (rows) {
    return String.fromCharCode(0xFEFF) + rows.map(function (r) { return r.map(GZ.csvCell).join(","); }).join(NL);
  };
  GZ.approvalCSV = function (user, id) {
    var ap = null;
    GZ.data.approvals.forEach(function (a) { if (a.id === id) ap = a; });
    if (!ap) return { ok: false, msg: "申请不存在" };
    if (ap.type !== "primary_export") return { ok: false, msg: "该申请不是导出申请" };
    if (ap.status !== "approved") return { ok: false, msg: "申请尚未通过审批，不能导出" };
    var can = ap.applicantId === user.id || (user.role === "researcher" && user.level === "city");
    if (!can) return { ok: false, msg: "只有申请人和市级教研员可以下载已通过的导出文件" };
    var round = GZ.screeningById(ap.screeningId);
    var csv = GZ.toCSV(GZ.approvalRows(ap));
    var name = "小学筛查批量导出_" + (round ? round.id : ap.screeningId) + "_" + ap.id + ".csv";
    GZ.addLog("导出下载", "下载已审批的小学筛查批量导出文件（" + (round ? round.title : "") + "）", { schoolId: ap.schoolId || null });
    GZ.save();
    return { ok: true, filename: name, csv: csv };
  };

  /* ---------- 学段升学迁移 ---------- */
  GZ.promotable = function (student) {
    if (student.stage === "小学" && student.grade === "六年级") return { stage: "初中", grade: "初一" };
    if (student.stage === "初中" && student.grade === "初三") return { stage: "高中", grade: "高一" };
    return null;
  };
  GZ.promoteStudent = function (user, studentId, targetSchoolId) {
    var st = GZ.studentById(studentId);
    if (!st) return { ok: false, msg: "学生不存在" };
    if (!(user.role === "admin" || (user.role === "researcher" && user.level === "city"))) return { ok: false, msg: "只有学校管理员或市级教研员可以办理学段升学迁移" };
    if (user.role === "admin" && st.schoolId !== user.schoolId) return { ok: false, msg: "只能办理本校学生的学段升学迁移" };
    var target = GZ.promotable(st);
    if (!target) return { ok: false, msg: "该学生当前年级不在升学窗口（仅六年级、初三可迁移）" };
    var targetSchool = GZ.schoolById(targetSchoolId || st.schoolId);
    if (!targetSchool) return { ok: false, msg: "请选择目标学校" };
    if (targetSchool.stages.indexOf(target.stage) < 0) return { ok: false, msg: "目标学校没有「" + target.stage + "」学段，请重新选择" };
    var oldSchool = GZ.schoolById(st.schoolId);
    var oldStage = st.stage, oldGrade = st.grade;
    if (targetSchool.id !== st.schoolId) st.teacherId = null;
    st.schoolId = targetSchool.id;
    st.stage = target.stage;
    st.grade = target.grade;
    GZ.addRecord(st.id, target.stage, "迁移", "完成" + oldStage + "→" + target.stage + "学段升学迁移", "学籍由 " + (oldSchool ? oldSchool.name : "") + " 转入 " + targetSchool.name + "；学生账号与历史记录完整保留", GZ.today(), "system");
    GZ.addLog("学段迁移", st.name + "：" + (oldSchool ? oldSchool.name : "") + "（" + oldGrade + "）→ " + targetSchool.name + "（" + target.grade + "）；账号与记录随学生迁移", { schoolId: targetSchool.id });
    GZ.save();
    return { ok: true, student: st, target: target, targetSchool: targetSchool };
  };

  /* ---------- 旧竞赛数据导入 ---------- */
  GZ.importCSV = function (user, text) {
    if (!(user.role === "researcher" && user.level === "city")) return { fatal: "只有市级教研员可以导入旧竞赛数据" };
    var raw = String(text || "").split(NL).map(function (line) { return line.split(String.fromCharCode(13)).join("").trim(); }).filter(function (l) { return l.length > 0; });
    if (!raw.length) return { fatal: "请先粘贴或载入示例数据" };
    var header = raw[0].split(",").map(function (c) { return c.trim(); });
    var required = ["学段", "学校", "姓名", "学科", "赛事名称", "年份", "奖项"];
    var idx = {};
    required.forEach(function (k) { idx[k] = header.indexOf(k); });
    var missing = required.filter(function (k) { return idx[k] < 0; });
    if (missing.length) return { fatal: "表头不符合模板，缺少列：" + missing.join("、") + "。请按模板表头粘贴。" };
    var rows = [], pending = [], seen = {}, okCount = 0, skipCount = 0, errCount = 0;
    for (var i = 1; i < raw.length; i++) {
      var cells = raw[i].split(",").map(function (c) { return c.trim(); });
      var lineNo = i + 1;
      if (cells.length < header.length) { rows.push({ line: lineNo, name: "—", school: "—", status: "error", message: "列数不足，应为 " + header.length + " 列" }); errCount += 1; continue; }
      var row = {};
      required.forEach(function (k) { row[k] = cells[idx[k]]; });
      if (["小学", "初中", "高中"].indexOf(row["学段"]) < 0) { rows.push({ line: lineNo, name: row["姓名"], school: row["学校"], status: "error", message: "学段只能为 小学 / 初中 / 高中" }); errCount += 1; continue; }
      var sc = null;
      GZ.data.schools.forEach(function (s) { if (s.name === row["学校"]) sc = s; });
      if (!sc) { rows.push({ line: lineNo, name: row["姓名"], school: row["学校"], status: "error", message: "未找到学校「" + row["学校"] + "」" }); errCount += 1; continue; }
      var st = null;
      GZ.data.students.forEach(function (s) { if (s.name === row["姓名"] && s.schoolId === sc.id) st = s; });
      if (!st) { rows.push({ line: lineNo, name: row["姓名"], school: row["学校"], status: "error", message: "未找到该校学生「" + row["姓名"] + "」，不自动创建账号" }); errCount += 1; continue; }
      if (GZ.SUBJECTS.indexOf(row["学科"]) < 0) { rows.push({ line: lineNo, name: row["姓名"], school: row["学校"], status: "error", message: "学科需为数学 / 物理 / 化学 / 生物 / 信息学" }); errCount += 1; continue; }
      var yr = row["年份"];
      if (!(String(yr).length === 4 && !isNaN(Number(yr)))) { rows.push({ line: lineNo, name: row["姓名"], school: row["学校"], status: "error", message: "年份需为 4 位数字" }); errCount += 1; continue; }
      if (!row["赛事名称"] || !row["奖项"]) { rows.push({ line: lineNo, name: row["姓名"], school: row["学校"], status: "error", message: "赛事名称和奖项不能为空" }); errCount += 1; continue; }
      var key = st.id + "|" + row["赛事名称"] + "|" + yr + "|" + row["奖项"];
      var existed = GZ.data.growthRecords.some(function (r) { return r.importKey === key; }) || !!seen[key];
      if (existed) { rows.push({ line: lineNo, name: row["姓名"], school: row["学校"], status: "skip", message: "重复记录（同一学生、赛事、年份、奖项），已跳过" }); skipCount += 1; continue; }
      seen[key] = true;
      pending.push({ student: st, stage: row["学段"], subject: row["学科"], eventName: row["赛事名称"], year: yr, award: row["奖项"], key: key });
      rows.push({ line: lineNo, name: row["姓名"], school: row["学校"], status: "ok", message: row["学段"] + " · " + row["学科"] + " · " + row["赛事名称"] + " · " + row["奖项"] });
      okCount += 1;
    }
    var batchId = null;
    if (pending.length) {
      pending.forEach(function (p) {
        GZ.data.growthRecords.push({ id: GZ.uid("gr"), studentId: p.student.id, stage: p.stage, type: "历史导入", title: p.eventName + " · " + p.award, detail: "学科：" + p.subject + " · 学段：" + p.stage + " · 年份：" + p.year + " · 来源：旧竞赛数据模板导入", date: p.year + "-06-15", source: "import", importKey: p.key });
      });
      batchId = GZ.uid("imp");
      GZ.data.importBatches.push({ id: batchId, time: GZ.stamp(), by: user.id, okCount: okCount, skipCount: skipCount, errCount: errCount });
      GZ.addLog("旧数据导入", "导入旧竞赛数据：成功 " + okCount + " 条，跳过重复 " + skipCount + " 条，错误 " + errCount + " 条", { schoolId: null });
      GZ.save();
    }
    return { fatal: "", rows: rows, okCount: okCount, skipCount: skipCount, errCount: errCount, batchId: batchId };
  };

  window.GZ = GZ;
})();
