(function () {
  "use strict";
  var GZ = window.GZ = window.GZ || {};
  GZ.views = GZ.views || {};
  GZ.actions = GZ.actions || {};
  var QUICK_ACCOUNTS = [
    { account: "teacher_lin", name: "林教练", desc: "教师 / 信息学教练" },
    { account: "teacher_wang", name: "王老师", desc: "教师 / 小学信息科技" },
    { account: "student_li", name: "李小明", desc: "学生 / 小学五年级" },
    { account: "student_wang", name: "王浩然", desc: "学生 / 初三" },
    { account: "student_liu", name: "刘子涵", desc: "学生 / 高二" },
    { account: "admin_chen", name: "陈校管", desc: "学校管理员" },
    { account: "researcher_zhou", name: "周教研员", desc: "市级教研员" },
    { account: "parent_li", name: "李女士", desc: "家长" }
  ];
  GZ.TITLES = {
    work: "工作台", primary: "小学成长空间", middle: "初中训练空间", high: "高中五科竞赛",
    events: "高中五科竞赛管理", rulecheck: "资格规则校验", rules: "规则配置", growth: "成长记录本",
    students: "学生名单", teachers: "教师名单", migration: "学段升学迁移", approvals: "审批中心",
    report: "区域报表", import: "旧数据导入", analysis: "命题分析平台", about: "演示说明", login: "登录"
  };
  GZ.resetState = function () {
    GZ.state = {
      route: "work", eventsSelected: null, highFilter: "全部", growthStudent: null, growthLoggedFor: null,
      reportStage: "全部", ruleTarget: null, ruleStudent: null, ojProblem: null, ojLanguage: "Python 3",
      drafts: {}, importText: "", importResult: null, loginError: "", loginAccount: "", studentStage: "全部", _lastRoute: "",
      analysisTab: "design", analysisPaperId: null, analysisAttemptId: null, analysisCount: 4, analysisError: "", analysisAnswers: {}
    };
  };
  GZ.resetState();
  GZ.firstPaintMs = null;
  GZ.percent = function (a, b) {
    if (!b) return 0;
    return Math.max(0, Math.min(100, Math.round(a / b * 100)));
  };
  GZ.schoolName = function (id) { var s = GZ.schoolById(id); return s ? s.name : ""; };
  GZ.studentName = function (id) { var s = GZ.studentById(id); return s ? s.name : ""; };
  GZ.parentText = function (type) {
    var map = {
      "筛查": "已完成小学计算思维素养筛查", "启蒙": "参与计算思维启蒙活动", "GESP": "参加 GESP 等级认证",
      "训练": "参与 CSP-J/S 训练", "初筛": "参与校内体验资格初筛", "迁移": "完成学段升学迁移",
      "报名": "报名参加高中五科竞赛", "成绩": "参与竞赛并记录成绩", "证书": "参与竞赛并记录证书",
      "历史导入": "导入历史竞赛记录"
    };
    return map[type] || "记录已更新";
  };
  GZ.pageHead = function (title, desc, extra) {
    return `<div class="gc-pagehead"><div><h2>${GZ.esc(title)}</h2>${desc ? `<p>${GZ.esc(desc)}</p>` : ""}</div>${extra ? `<div class="gc-row">${extra}</div>` : ""}</div>`;
  };
  GZ.panelHTML = function (title, body, extra) {
    return `<div class="gc-panel"><div class="gc-ph"><h3>${GZ.esc(title)}</h3>${extra || ""}</div>${body}</div>`;
  };
  GZ.emptyHTML = function (text, iconName) {
    return `<div class="gc-empty">${iconName ? GZ.icon(iconName) : ""}<div>${GZ.esc(text)}</div></div>`;
  };
  GZ.statHTML = function (iconName, tone, label, num, hint) {
    var t = tone ? " " + tone : "";
    return `<div class="gc-stat"><div class="gc-stat-ic${t}">${GZ.icon(iconName)}</div><div><b>${GZ.esc(label)}</b><div class="num">${GZ.esc(String(num))}</div><small>${GZ.esc(hint || "")}</small></div></div>`;
  };
  GZ.taskHTML = function (title, sub, actionHtml) {
    return `<div class="gc-task"><div class="gc-check">${GZ.icon("check")}</div><div class="gc-task-main"><b>${GZ.esc(title)}</b><span>${GZ.esc(sub || "")}</span></div>${actionHtml || ""}</div>`;
  };
  GZ.legendRow = function (label, value, color) {
    return `<div class="gc-legend-row"><i style="background:${color}"></i>${GZ.esc(label)}<b>${GZ.esc(String(value))}</b></div>`;
  };
  GZ.ringHTML = function (pct, label, legendHtml) {
    var p = Math.max(0, Math.min(100, Number(pct) || 0));
    return `<div class="gc-ring-wrap"><div class="gc-ring" style="background:conic-gradient(var(--primary) 0 ${p}%, var(--surface-2) ${p}% 100%)"><div class="gc-ring-in"><b>${p}%</b><small>${GZ.esc(label)}</small></div></div><div class="gc-ring-legend">${legendHtml}</div></div>`;
  };
  GZ.announcementsHTML = function () {
    return GZ.data.announcements.map(function (n) {
      return `<div class="gc-news"><span class="gc-news-date">${GZ.esc(n.date)}</span><span class="badge badge-muted">${GZ.esc(n.tag)}</span><span class="gc-news-text">${GZ.esc(n.text)}</span></div>`;
    }).join("");
  };
  GZ.ruleItems = function (items) {
    return (items || []).map(function (i) {
      var cls = i.info ? "info" : i.pass ? "ok" : "bad";
      var ic = i.info ? "info" : i.pass ? "check" : "x";
      return `<div class="gc-rule-item ${cls}">${GZ.icon(ic)}<div><div class="gc-rule-label">${GZ.esc(i.label)}${i.info ? ` <span class="badge badge-muted">仅供参考</span>` : ""}</div><p>${GZ.esc(i.detail)}</p></div></div>`;
    }).join("");
  };
  GZ.modal = function (title, body, foot, wide) {
    return `<div class="modal-head"><h3>${GZ.esc(title)}</h3><button class="x-btn" type="button" data-modal-close aria-label="关闭">×</button></div>${body}<div class="modal-actions">${foot || ""}</div>`;
  };
  GZ.openModal = function (inner, wide) {
    var root = document.getElementById("modal-root");
    if (!root) return;
    root.innerHTML = `<div class="modal"><div class="modal-box${wide ? " wide" : ""}">${inner}</div></div>`;
  };
  GZ.closeModal = function () {
    var root = document.getElementById("modal-root");
    if (root) root.innerHTML = "";
  };
  GZ.toast = function (msg) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    if (GZ._toastTimer) clearTimeout(GZ._toastTimer);
    GZ._toastTimer = setTimeout(function () { el.classList.remove("show"); }, 2800);
  };
  GZ.downloadFile = function (filename, content, mime) {
    try {
      var blob = new Blob([content], { type: mime || "text/plain;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 800);
    } catch (e) { GZ.toast("下载失败，请检查浏览器设置"); }
  };

  /* ---------- 登录 ---------- */
  function loginHTML() {
    var err = GZ.state.loginError ? `<div class="gc-note-box danger">${GZ.esc(GZ.state.loginError)}</div>` : "";
    var accounts = QUICK_ACCOUNTS.map(function (a) {
      return `<button class="gc-account" type="button" data-action="quickLogin" data-account="${a.account}"><span class="avatar">${GZ.esc(a.name.charAt(0))}</span><div><b>${GZ.esc(a.name)}</b><small>${GZ.esc(a.desc)}</small></div></button>`;
    }).join("");
    return `<div class="gc-login">
      <div class="gc-blob b1"></div><div class="gc-blob b2"></div><div class="gc-blob b3"></div>
      <div class="gc-login-wrap">
        <div class="gc-login-card">
          <div class="gc-login-brand"><div class="gc-logo"><svg class="logo-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="#i-leaf"></use></svg></div><div><b>广州市青少年科技教育网</b><small>五大学科奥赛管理平台 · 演示</small></div></div>
          <h1>青禾晨露 · 成长卡片</h1>
          <p class="gc-sub">一个入口、三层空间、一个记录本。小学只看苗，不排名、不下结论。</p>
          <form class="gc-stack" data-action="login" novalidate>
            <div class="field"><span>演示账号</span><input id="login-account" name="account" type="text" value="${GZ.esc(GZ.state.loginAccount || "")}" placeholder="如 teacher_lin" autocomplete="username" spellcheck="false"></div>
            <div class="field"><span>密码</span><input name="password" type="password" placeholder="演示账号统一密码 12345678" autocomplete="current-password"></div>
            ${err}
            <button class="btn btn-primary btn-block" type="submit">登录</button>
          </form>
          <div class="gc-accounts">
            <div class="gc-accounts-head"><span>演示账号一键进入</span><small>统一密码 12345678</small></div>
            <div class="gc-account-grid">${accounts}</div>
            <p class="gc-account-hint">其他账号：teacher_chen、admin_li、researcher_wu、student_chen、student_zhang、student_ma、student_zhao、student_zhou、student_sun，密码均为 12345678。</p>
          </div>
          <p class="gc-note">本演示沿用科技教育网统一身份的设计思路，不新增账号、不提供注册；当前为静态演示，不接入真实统一身份认证。</p>
        </div>
        <div class="gc-phases"><span class="gc-phase"><span class="dot"></span>小学 · 只看苗</span><span class="gc-phase"><span class="dot p2"></span>初中 · 训练与发现</span><span class="gc-phase"><span class="dot p3"></span>高中 · 五科竞赛</span></div>
      </div>
    </div>`;
  }

  /* ---------- 应用外壳 ---------- */
  GZ.menu = function (user) {
    var groups = [];
    function add(group, route, label, icon) {
      var g = null;
      groups.forEach(function (x) { if (x.title === group) g = x; });
      if (!g) { g = { title: group, items: [] }; groups.push(g); }
      g.items.push({ route: route, label: label, icon: icon });
    }
    if (!user) return groups;
    if (user.role === "student") {
      add("总览", "work", "工作台", "dash");
      var st = GZ.studentById(user.studentId);
      if (st) {
        if (st.stage === "小学") add("学段空间", "primary", "小学成长空间", "leaf");
        else if (st.stage === "初中") add("学段空间", "middle", "初中训练空间", "code");
        else add("学段空间", "high", "高中五科竞赛", "award");
      }
      add("赛事与规则", "rulecheck", "资格规则校验", "rule");
      add("记录与治理", "growth", "我的成长记录", "record");
      add("系统", "about", "演示说明", "info");
      return groups;
    }
    if (user.role === "parent") {
      add("总览", "work", "工作台", "dash");
      add("记录与治理", "growth", "孩子的成长记录", "record");
      add("系统", "about", "演示说明", "info");
      return groups;
    }
    var scope = GZ.scopeStudents(user);
    var stages = {};
    scope.forEach(function (s) { stages[s.stage] = true; });
    add("总览", "work", "工作台", "dash");
    if (stages["小学"]) add("学段空间", "primary", "小学成长空间", "leaf");
    if (stages["初中"]) add("学段空间", "middle", "初中训练空间", "code");
    if (stages["高中"]) add("学段空间", "events", "高中五科竞赛管理", "trophy");
    add("赛事与规则", "rulecheck", "资格规则校验", "rule");
    add("赛事与规则", "rules", "规则配置", "sliders");
    add("命题与教研", "analysis", "命题分析平台", "pen");
    add("记录与治理", "growth", "成长记录本", "record");
    add("记录与治理", "students", "学生名单", "users");
    if (user.role === "admin") add("记录与治理", "teachers", "教师名单", "user");
    if (user.role === "admin" || (user.role === "researcher" && user.level === "city")) add("记录与治理", "migration", "学段升学迁移", "migrate");
    add("记录与治理", "approvals", "审批中心", "lock");
    if (user.role === "admin" || user.role === "researcher") add("记录与治理", "report", "区域报表", "chart");
    if (user.role === "researcher" && user.level === "city") add("记录与治理", "import", "旧数据导入", "upload");
    add("系统", "about", "演示说明", "info");
    return groups;
  };
  function currentRoute() {
    var h = location.hash || "";
    if (h.indexOf("#/") === 0) return h.slice(2);
    return "";
  }
  function forbiddenHTML() {
    return `<div class="gc-panel">${GZ.emptyHTML("当前身份没有访问该页面的权限。", "lock")}<div style="text-align:center"><button class="btn btn-primary" type="button" data-action="goto" data-route="work">返回工作台</button></div></div>`;
  }
  function shellHTML(menu, route, content, ctx) {
    var items = GZ.notifications(GZ.user);
    var groups = menu.map(function (g) {
      var btns = g.items.map(function (it) {
        return `<button class="gc-nav-item${it.route === route ? " active" : ""}" type="button" data-action="goto" data-route="${it.route}">${GZ.icon(it.icon)}<span>${GZ.esc(it.label)}</span></button>`;
      }).join("");
      return `<div class="gc-group">${GZ.esc(g.title)}</div>${btns}`;
    }).join("");
    var count = items.length;
    var badge = count ? `<span class="gc-bell-count">${count > 9 ? "9+" : count}</span>` : "";
    return `<div class="gc-app">
      <aside class="gc-side" id="gc-side">
        <div class="gc-brand"><div class="gc-logo"><svg class="logo-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="#i-leaf"></use></svg></div><div><b>五大学科奥赛</b><small>管理平台 · 演示</small></div></div>
        ${groups}
        <div class="gc-side-foot">演示环境 · 数据仅保存在<br>本机浏览器（localStorage）</div>
      </aside>
      <div class="gc-side-scrim" data-action="closeMenu"></div>
      <div class="gc-main">
        <header class="gc-top">
          <button class="gc-menu-btn" type="button" data-action="toggleMenu" aria-label="打开菜单">${GZ.icon("menu")}</button>
          <div class="gc-context"><b>${GZ.esc(ctx.title)}</b><small>${GZ.esc(ctx.sub)}</small></div>
          <div class="gc-top-actions">
            <button class="gc-bell" type="button" data-action="notifications" title="通知" aria-label="通知">${GZ.icon("bell")}${badge}</button>
            <div class="gc-user"><span class="avatar">${GZ.esc(GZ.user.name.charAt(0))}</span><div><b>${GZ.esc(GZ.user.name)}</b><small>${GZ.esc(GZ.roleLabel(GZ.user))}</small></div></div>
            <button class="gc-bell" type="button" data-action="logout" title="退出登录" aria-label="退出登录">${GZ.icon("logout")}</button>
          </div>
        </header>
        <main class="gc-content">${content}</main>
      </div>
    </div>`;
  }
  GZ.render = function () {
    var app = document.getElementById("app");
    if (!app) return;
    if (!GZ.user) {
      app.innerHTML = loginHTML();
      document.title = "登录 · 广州市五大学科奥赛管理平台（演示）";
      return;
    }
    var route = currentRoute();
    if (route === "" || route === "login") {
      GZ.state.route = "work";
      if (location.hash !== "#/work") { location.hash = "#/work"; return; }
      route = "work";
    }
    if (GZ.state._lastRoute !== route) {
      if (route === "growth") GZ.state.growthLoggedFor = null;
      GZ.state._lastRoute = route;
    }
    GZ.state.route = route;
    var menu = GZ.menu(GZ.user);
    var allowed = false;
    menu.forEach(function (g) { g.items.forEach(function (it) { if (it.route === route) allowed = true; }); });
    var content;
    if (!allowed) content = forbiddenHTML();
    else if (!GZ.views[route]) content = `<div class="gc-panel">${GZ.emptyHTML("该页面正在建设中。", "info")}</div>`;
    else content = GZ.views[route](GZ.user, GZ.state);
    app.innerHTML = shellHTML(menu, route, content, GZ.userContext(GZ.user));
    document.title = (GZ.TITLES[route] || "演示") + " · 五大学科奥赛管理平台";
  };
  GZ.enter = function (route) {
    GZ.closeModal();
    GZ.state.route = route;
    if (route === "growth") GZ.state.growthLoggedFor = null;
    var h = "#/" + route;
    if (location.hash !== h) location.hash = h;
    else GZ.render();
    if (window.scrollTo) window.scrollTo(0, 0);
  };

  /* ---------- 通知（由角色数据派生） ---------- */
  GZ.notifications = function (user) {
    var items = [];
    if (!user) return items;
    if (user.role === "teacher" || user.role === "admin") {
      GZ.data.registrations.forEach(function (r) {
        if (r.status !== "pending") return;
        var st = GZ.studentById(r.studentId);
        var ev = GZ.eventById(r.eventId);
        if (!st || !ev || !GZ.canManageStudent(user, st)) return;
        items.push({ icon: "file", title: "待审核报名：" + st.name + " · " + ev.title, sub: r.createdAt + " · " + (r.ruleNote || ""), route: "events", eventId: ev.id });
      });
    }
    if (user.role === "researcher" && user.level === "city") {
      GZ.data.approvals.forEach(function (a) {
        if (a.status !== "pending") return;
        var ap = GZ.userById(a.applicantId);
        items.push({ icon: "lock", title: "待审批：" + (ap ? ap.name : "") + " · " + a.title, sub: a.createdAt + " · " + (a.reason || ""), route: "approvals" });
      });
    } else if (user.role === "teacher" || user.role === "admin" || (user.role === "researcher" && user.level === "district")) {
      GZ.data.approvals.forEach(function (a) {
        if (a.applicantId === user.id && a.status === "pending") items.push({ icon: "lock", title: "审批中：" + a.title, sub: a.createdAt + " · " + (a.reason || ""), route: "approvals" });
      });
    }
    if (user.role === "student") {
      var st = GZ.studentById(user.studentId);
      if (st) {
        if (st.stage === "高中") {
          GZ.data.registrations.forEach(function (r) {
            if (r.studentId !== st.id) return;
            var ev = GZ.eventById(r.eventId);
            if (!ev) return;
            if (r.status === "pending") items.push({ icon: "file", title: "报名待审核：" + ev.title, sub: r.createdAt, route: "high" });
            else if (r.status === "approved" && r.score == null) items.push({ icon: "award", title: "报名已通过，等待成绩：" + ev.title, sub: r.reviewedAt || "", route: "high" });
          });
        } else if (st.stage === "小学") {
          GZ.data.screenings.forEach(function (round) {
            if (round.status !== "进行中" || round.grades.indexOf(st.grade) < 0) return;
            if (GZ.data.screeningParticipants.some(function (p) { return p.screeningId === round.id && p.studentId === st.id; })) return;
            items.push({ icon: "leaf", title: "筛查进行中：" + round.title, sub: "共 5 项小任务，仅记录完成情况", route: "primary" });
          });
        }
      }
    }
    if (user.role === "parent") {
      var child = GZ.studentById(user.childId);
      if (child && GZ.data.growthRecords.some(function (r) { return r.studentId === child.id; })) {
        items.push({ icon: "record", title: "孩子的成长记录已更新", sub: "仅展示参与情况，不显示分数与排名", route: "growth" });
      }
    }
    return items;
  };

  /* ---------- 工作台 ---------- */
  GZ.views.work = function (user, state) {
    var meta = GZ.data.meta;
    var hour = new Date().getHours();
    var greet = hour < 12 ? "上午好" : hour < 18 ? "下午好" : "晚上好";
    var sub = "";
    if (user.role === "teacher") {
      var sc = GZ.schoolById(user.schoolId);
      sub = (sc ? sc.name : "") + " · " + (user.title || "教师") + " · 所带学段：" + (user.stages || []).join(" / ");
    } else if (user.role === "admin") {
      sub = GZ.schoolName(user.schoolId) + " · 教务管理";
    } else if (user.role === "researcher") {
      sub = (user.title || "教研院") + " · " + (user.level === "city" ? "全市范围" : (user.district || "") + "范围");
    } else if (user.role === "student") {
      var sst = GZ.studentById(user.studentId);
      sub = sst ? GZ.schoolName(sst.schoolId) + " · " + sst.stage + " · " + sst.grade : "学生";
    } else if (user.role === "parent") {
      var child = GZ.studentById(user.childId);
      sub = child ? "家长端 · " + child.name + " · " + GZ.schoolName(child.schoolId) + " " + child.grade : "家长端";
    }
    var html = `<div class="gc-greet"><div><h2>${greet}，${GZ.esc(user.name)}</h2><p>${GZ.esc(sub)}</p></div><div class="gc-date-pill">${GZ.esc(meta.today)} · ${GZ.esc(meta.semester)}</div></div>`;
    if (user.role === "student") html += studentWorkHTML(user);
    else if (user.role === "parent") html += parentWorkHTML(user);
    else html += staffWorkHTML(user);
    return html;
  };
  function staffWorkHTML(user) {
    var scope = GZ.scopeStudents(user);
    var ids = scope.map(function (s) { return s.id; });
    var regs = GZ.data.registrations.filter(function (r) { return ids.indexOf(r.studentId) >= 0; });
    var pendingRegs = regs.filter(function (r) { return r.status === "pending"; }).sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; });
    var certs = regs.filter(function (r) { return r.certNo; });
    var activeEvents = GZ.data.events.filter(function (e) { return e.status === "报名中"; }).length;
    var isCity = user.role === "researcher" && user.level === "city";
    var cityPending = isCity ? GZ.data.approvals.filter(function (a) { return a.status === "pending"; }) : [];
    var ownPending = (!isCity && user.role !== "student" && user.role !== "parent") ? GZ.data.approvals.filter(function (a) { return a.applicantId === user.id && a.status === "pending"; }) : [];
    var stats = "";
    if (user.role === "researcher") {
      var schoolMap = {};
      scope.forEach(function (s) { schoolMap[s.schoolId] = true; });
      stats += GZ.statHTML("users", "", "范围内学生", scope.length, "按当前身份范围统计");
      stats += GZ.statHTML("school", "i2", "涉及学校", Object.keys(schoolMap).length, user.level === "city" ? "全市范围" : (user.district || "") + "范围");
      stats += isCity ? GZ.statHTML("lock", "i3", "待审批申请", cityPending.length, "需市级教研员处理") : GZ.statHTML("lock", "i3", "我的申请待审批", ownPending.length, "等待市级教研员处理");
      stats += GZ.statHTML("award", "i4", "已发证书", certs.length, "范围内学生证书");
    } else {
      stats += GZ.statHTML("users", "", user.role === "admin" ? "本校学生" : "名下学生", scope.length, "个");
      stats += GZ.statHTML("file", "i2", "待审核报名", pendingRegs.length, "条高中赛事报名");
      stats += GZ.statHTML("trophy", "i3", "报名中赛事", activeEvents, "场高中五科竞赛");
      stats += GZ.statHTML("award", "i4", "已发证书", certs.length, "份");
    }
    var tasks = [];
    if (user.role === "researcher") {
      var list = isCity ? cityPending : ownPending;
      list.slice(0, 6).forEach(function (a) {
        var ap = GZ.userById(a.applicantId);
        tasks.push(GZ.taskHTML((isCity ? "待审批：" : "审批中：") + (ap ? ap.name : "") + " · " + a.title, a.createdAt + " · " + (a.reason || ""), `<button class="btn btn-ghost btn-sm" type="button" data-action="goto" data-route="approvals">去处理</button>`));
      });
    } else {
      pendingRegs.slice(0, 6).forEach(function (r) {
        var st = GZ.studentById(r.studentId);
        var ev = GZ.eventById(r.eventId);
        if (!st || !ev) return;
        tasks.push(GZ.taskHTML("待审核报名：" + st.name + " · " + ev.title, r.createdAt + " · " + (r.ruleNote || ""), `<button class="btn btn-ghost btn-sm" type="button" data-action="gotoEvent" data-id="${ev.id}">去审核</button>`));
      });
      if (user.role === "admin") {
        var cands = scope.filter(function (s) { return !!GZ.promotable(s); });
        if (cands.length) tasks.push(GZ.taskHTML("学段升学迁移待办理", "本校有 " + cands.length + " 名学生处于升学窗口（六年级 / 初三）", `<button class="btn btn-ghost btn-sm" type="button" data-action="goto" data-route="migration">去办理</button>`));
      }
      GZ.data.screenings.filter(function (r) { return r.status === "进行中"; }).forEach(function (round) {
        var ps = scope.filter(function (s) { return s.stage === "小学" && round.grades.indexOf(s.grade) >= 0; });
        var undone = ps.filter(function (s) { return !GZ.data.screeningParticipants.some(function (p) { return p.screeningId === round.id && p.studentId === s.id; }); });
        if (undone.length) tasks.push(GZ.taskHTML("小学筛查进行中：" + round.title, undone.length + " 名学生尚未完成（仅做观察记录，不排名）", `<button class="btn btn-ghost btn-sm" type="button" data-action="goto" data-route="primary">去查看</button>`));
      });
      ownPending.slice(0, 3).forEach(function (a) {
        tasks.push(GZ.taskHTML("申请待审批：" + a.title, a.createdAt + " · " + (a.reason || ""), `<button class="btn btn-ghost btn-sm" type="button" data-action="goto" data-route="approvals">查看</button>`));
      });
    }
    tasks = tasks.slice(0, 7);
    var tasksHtml = tasks.length ? tasks.join("") : GZ.emptyHTML("当前没有需要处理的事项，可以到记录与治理中查看学生成长。", "leaf");
    var hasHigh = scope.some(function (s) { return s.stage === "高中"; });
    var ringHtml;
    if (hasHigh) {
      var total = regs.length;
      var pend = pendingRegs.length;
      var appr = regs.filter(function (r) { return r.status === "approved"; }).length;
      var rej = regs.filter(function (r) { return r.status === "rejected"; }).length;
      ringHtml = GZ.ringHTML(GZ.percent(appr + rej, total), "报名审核完成", GZ.legendRow("待审核", pend, "#C9922A") + GZ.legendRow("已通过", appr, "#2F9E6B") + GZ.legendRow("已驳回", rej, "#E06A5A"));
      if (!total) ringHtml += `<p class="gc-small" style="margin-top:10px">当前范围内暂无高中赛事报名。</p>`;
    } else {
      var primary = scope.filter(function (s) { return s.stage === "小学"; });
      var participated = primary.filter(function (s) { return GZ.data.screeningParticipants.some(function (p) { return p.studentId === s.id; }); }).length;
      ringHtml = GZ.ringHTML(GZ.percent(participated, primary.length), "筛查参与", GZ.legendRow("已完成", participated, "#2F9E6B") + GZ.legendRow("未完成", Math.max(0, primary.length - participated), "#D6EBDC"));
    }
    var subjCount = { "信息学": 0, "数学": 0, "物理": 0, "化学": 0, "生物": 0 };
    regs.forEach(function (r) {
      if (r.status === "rejected") return;
      var ev = GZ.eventById(r.eventId);
      if (ev && subjCount[ev.subject] !== undefined) subjCount[ev.subject] += 1;
    });
    var maxCount = 1;
    Object.keys(subjCount).forEach(function (k) { if (subjCount[k] > maxCount) maxCount = subjCount[k]; });
    var bars = [["信息学", "c1"], ["数学", "c2"], ["物理", "c3"], ["化学", "c4"], ["生物", "c5"]].map(function (pair) {
      var n = subjCount[pair[0]];
      return `<div class="gc-bar-row"><span class="gc-bar-label">${pair[0]}</span><span class="gc-bar-track"><span class="gc-bar-fill ${pair[1]}" style="width:${Math.round(n / maxCount * 100)}%"></span></span><span class="gc-bar-val">${n}</span></div>`;
    }).join("");
    var totalValid = regs.filter(function (r) { return r.status !== "rejected"; }).length;
    var barsHtml = totalValid ? bars : GZ.emptyHTML("当前范围内暂无五科赛事报名数据。", "trophy");
    return `<div class="gc-stats">${stats}</div>` +
      `<div class="gc-two">${GZ.panelHTML("待办事项", tasksHtml)}${GZ.panelHTML("审核进度", ringHtml)}</div>` +
      `<div class="gc-two">${GZ.panelHTML("五科赛事报名分布", barsHtml, `<span class="gc-small">只汇总，不排名</span>`)}${GZ.panelHTML("通知与公告", GZ.announcementsHTML(), `<button class="gc-link" type="button" data-action="notifications">查看通知</button>`)}</div>`;
  }
  function studentWorkHTML(user) {
    var st = GZ.studentById(user.studentId);
    if (!st) return `<div class="gc-panel">${GZ.emptyHTML("未找到学生信息，请联系学校。", "user")}</div>`;
    var recs = GZ.data.growthRecords.filter(function (r) { return r.studentId === st.id; }).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var regs = GZ.data.registrations.filter(function (r) { return r.studentId === st.id; });
    var stats = "";
    var tasks = [];
    var ringHtml = "";
    if (st.stage === "小学") {
      var rounds = GZ.data.screenings.filter(function (r) { return r.grades.indexOf(st.grade) >= 0; });
      var activeRounds = rounds.filter(function (r) { return r.status === "进行中"; });
      var doneRounds = rounds.filter(function (r) { return GZ.data.screeningParticipants.some(function (p) { return p.screeningId === r.id && p.studentId === st.id; }); });
      var actsDone = GZ.data.activityCompletions.filter(function (c) { return c.studentId === st.id; }).length;
      stats += GZ.statHTML("leaf", "", "进行中筛查", activeRounds.length, "只看苗，不排名");
      stats += GZ.statHTML("check", "i2", "已完成筛查", doneRounds.length, "仅记录完成情况");
      stats += GZ.statHTML("record", "i3", "启蒙活动", actsDone, "已完成项");
      stats += GZ.statHTML("dash", "i4", "成长记录", recs.length, "条");
      activeRounds.forEach(function (r) {
        if (doneRounds.some(function (d) { return d.id === r.id; })) return;
        tasks.push(GZ.taskHTML("完成筛查：" + r.title, "共 5 项小任务；不排名、不下结论", `<button class="btn btn-ghost btn-sm" type="button" data-action="goto" data-route="primary">去完成</button>`));
      });
      GZ.data.activities.forEach(function (a) {
        if (GZ.data.activityCompletions.some(function (c) { return c.studentId === st.id && c.activityId === a.id; })) return;
        tasks.push(GZ.taskHTML("启蒙活动：" + a.title, a.desc, `<button class="btn btn-ghost btn-sm" type="button" data-action="goto" data-route="primary">去看看</button>`));
      });
      ringHtml = GZ.ringHTML(GZ.percent(doneRounds.length, rounds.length), "筛查参与", GZ.legendRow("已完成", doneRounds.length, "#2F9E6B") + GZ.legendRow("未完成", Math.max(0, rounds.length - doneRounds.length), "#D6EBDC"));
    } else if (st.stage === "初中") {
      var problems = GZ.data.problems.filter(function (p) { return p.schoolId === st.schoolId && p.stage === "初中"; });
      var subs = GZ.data.submissions.filter(function (s) { return s.studentId === st.id; });
      var passedMap = {};
      subs.forEach(function (s) { if (s.verdict === "passed") passedMap[s.problemId] = true; });
      var passedCount = Object.keys(passedMap).length;
      var shortlist = GZ.shortlistFor(st.id);
      stats += GZ.statHTML("code", "", "训练题", problems.length, "本校初中题库");
      stats += GZ.statHTML("check", "i2", "已通过", passedCount, "道（模拟判题）");
      stats += GZ.statHTML("award", "i3", "校内初筛", shortlist ? "已进入" : "未进入", "仅校内体验资格");
      stats += GZ.statHTML("dash", "i4", "成长记录", recs.length, "条");
      if (!shortlist) tasks.push(GZ.taskHTML("CSP-S 校内初筛", st.cspS == null ? "暂无 CSP-S 成绩，可继续参加训练" : "当前 CSP-S " + st.cspS + " 分，校内初筛线 " + GZ.data.rules.noipMinScore + " 分", `<button class="btn btn-ghost btn-sm" type="button" data-action="goto" data-route="middle">去训练</button>`));
      if (!GZ.interestOf(st.id).length) tasks.push(GZ.taskHTML("选择兴趣方向", "从数学、物理、化学、生物、信息学中选择感兴趣的方向", `<button class="btn btn-ghost btn-sm" type="button" data-action="goto" data-route="middle">去选择</button>`));
      if (!subs.length) tasks.push(GZ.taskHTML("开始第一道训练题", "到初中训练空间提交第一份代码（模拟判题）", `<button class="btn btn-ghost btn-sm" type="button" data-action="goto" data-route="middle">去训练</button>`));
      ringHtml = GZ.ringHTML(GZ.percent(passedCount, problems.length), "训练通过", GZ.legendRow("已通过", passedCount, "#2F9E6B") + GZ.legendRow("待完成", Math.max(0, problems.length - passedCount), "#D6EBDC"));
    } else {
      var pending = regs.filter(function (r) { return r.status === "pending"; });
      var approved = regs.filter(function (r) { return r.status === "approved"; });
      var rejected = regs.filter(function (r) { return r.status === "rejected"; });
      stats += GZ.statHTML("file", "", "报名待审核", pending.length, "条");
      stats += GZ.statHTML("check", "i2", "已通过报名", approved.length, "条");
      stats += GZ.statHTML("award", "i3", "已取得证书", regs.filter(function (r) { return r.certNo; }).length, "份");
      stats += GZ.statHTML("dash", "i4", "成长记录", recs.length, "条");
      pending.forEach(function (r) {
        var ev = GZ.eventById(r.eventId);
        if (ev) tasks.push(GZ.taskHTML("报名待审核：" + ev.title, r.createdAt + " · 等待学校审核", `<button class="btn btn-ghost btn-sm" type="button" data-action="goto" data-route="high">查看</button>`));
      });
      approved.forEach(function (r) {
        var ev = GZ.eventById(r.eventId);
        if (ev && r.score == null) tasks.push(GZ.taskHTML("等待成绩：" + ev.title, "报名已通过，成绩尚未录入", `<button class="btn btn-ghost btn-sm" type="button" data-action="goto" data-route="high">查看</button>`));
      });
      rejected.slice(0, 2).forEach(function (r) {
        var ev = GZ.eventById(r.eventId);
        if (ev) tasks.push(GZ.taskHTML("报名被驳回：" + ev.title, r.rejectNote || r.ruleNote || "", `<button class="btn btn-ghost btn-sm" type="button" data-action="goto" data-route="high">查看</button>`));
      });
      ringHtml = GZ.ringHTML(GZ.percent(approved.length + rejected.length, regs.length), "报名进度", GZ.legendRow("待审核", pending.length, "#C9922A") + GZ.legendRow("已通过", approved.length, "#2F9E6B") + GZ.legendRow("已驳回", rejected.length, "#E06A5A"));
    }
    var tasksHtml = tasks.length ? tasks.join("") : GZ.emptyHTML("目前没有待办事项，可以到学段空间和成长记录本看看。", "check");
    var recent = recs.slice(0, 5);
    var recHtml = recent.length ? recent.map(function (r) {
      return `<div class="gc-news"><span class="gc-news-date">${GZ.esc(r.date)}</span><span class="badge badge-muted">${GZ.esc(r.type)}</span><span class="gc-news-text">${GZ.esc(r.title)}</span></div>`;
    }).join("") : GZ.emptyHTML("还没有成长记录，从一次参与开始吧。", "leaf");
    return `<div class="gc-stats">${stats}</div>` +
      `<div class="gc-two">${GZ.panelHTML("我的待办", tasksHtml)}${GZ.panelHTML("我的进度", ringHtml)}</div>` +
      `<div class="gc-two">${GZ.panelHTML("最近成长记录", recHtml, `<button class="gc-link" type="button" data-action="goto" data-route="growth">查看全部</button>`)}${GZ.panelHTML("通知与公告", GZ.announcementsHTML(), `<button class="gc-link" type="button" data-action="notifications">查看通知</button>`)}</div>`;
  }
  function parentWorkHTML(user) {
    var child = GZ.studentById(user.childId);
    if (!child) return `<div class="gc-panel">${GZ.emptyHTML("尚未绑定学生信息，请联系学校。", "user")}</div>`;
    var recs = GZ.data.growthRecords.filter(function (r) { return r.studentId === child.id; }).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var scrCount = GZ.data.screeningParticipants.filter(function (p) { return p.studentId === child.id; }).length;
    var actCount = GZ.data.activityCompletions.filter(function (c) { return c.studentId === child.id; }).length;
    var gespCount = GZ.data.gesps.filter(function (g) { return g.studentId === child.id; }).length;
    var stageMap = {};
    recs.forEach(function (r) { stageMap[r.stage] = true; });
    var stats = "";
    stats += GZ.statHTML("record", "", "成长记录", recs.length, "条");
    stats += GZ.statHTML("leaf", "i2", "参与筛查", scrCount, "次");
    stats += GZ.statHTML("check", "i3", "启蒙活动", actCount, "项");
    stats += GZ.statHTML("award", "i4", "覆盖学段", Object.keys(stageMap).length, "个");
    var participation = `<div class="gc-note-box">家长端仅展示参与情况，不显示排名、绝对分数、奖项等级与结论标签；证书详情请联系教练。</div>` +
      GZ.taskHTML("已完成小学筛查 " + scrCount + " 次", "仅记录参与与完成情况，不排名、不下结论") +
      GZ.taskHTML("参与计算思维启蒙活动 " + actCount + " 项", "在观察、比较和表达中积累经验") +
      GZ.taskHTML("参与 GESP 等级认证 " + gespCount + " 次", "不显示等级与分数") +
      GZ.taskHTML("成长记录已持续更新", "最近更新：" + (recs.length ? recs[0].date : "暂无"));
    var recHtml = recs.slice(0, 5).length ? recs.slice(0, 5).map(function (r) {
      return `<div class="gc-news"><span class="gc-news-date">${GZ.esc(r.date)}</span><span class="badge badge-muted">${GZ.esc(r.stage)}</span><span class="gc-news-text">${GZ.esc(GZ.parentText(r.type))}</span></div>`;
    }).join("") : GZ.emptyHTML("孩子的成长记录会在这里出现。", "leaf");
    return `<div class="gc-note-box">家长端为脱敏视图：不显示排名、绝对分数、结论标签，也不提供证书查看与下载。${GZ.esc(child.name)} 的成长记录以参与情况为主。</div>` +
      `<div class="gc-stats">${stats}</div>` +
      `<div class="gc-two">${GZ.panelHTML("孩子的参与情况", participation)}${GZ.panelHTML("最近成长", recHtml, `<button class="gc-link" type="button" data-action="goto" data-route="growth">查看全部</button>`)}</div>` +
      `<div class="gc-two">${GZ.panelHTML("通知与公告", GZ.announcementsHTML())}<div></div></div>`;
  }
  /* ---------- 证书 ---------- */
  GZ.canViewCert = function (user, reg) {
    if (!user || !reg) return false;
    var st = GZ.studentById(reg.studentId);
    if (!st) return false;
    if (user.role === "parent") return false;
    if (user.role === "student") return user.studentId === st.id;
    return GZ.growthStudents(user).some(function (s) { return s.id === st.id; });
  };
  GZ.certPreviewHTML = function (reg) {
    var st = GZ.studentById(reg.studentId) || { name: "学生", schoolId: null };
    var ev = GZ.eventById(reg.eventId) || { title: "竞赛" };
    var school = GZ.schoolById(st.schoolId);
    var date = ev.exam || GZ.today();
    return `<div class="gc-cert"><div class="gc-cert-inner">
      <div class="gc-cert-kicker">广州市青少年科技教育网 · 五大学科奥赛</div>
      <h2>获奖证书</h2>
      <p>兹证明</p>
      <div class="gc-cert-name">${GZ.esc(st.name)}</div>
      <p>${GZ.esc(school ? school.name : "")} 同学在</p>
      <p>「${GZ.esc(ev.title)}」中荣获</p>
      <div class="gc-cert-award">${GZ.esc(reg.award || "")}</div>
      <div class="gc-cert-no">证书编号：${GZ.esc(reg.certNo || "")} · 成绩：${GZ.esc(reg.score == null ? "—" : reg.score + " 分")}</div>
      <div class="gc-cert-sign"><span>广州市青少年科技教育网<br>${GZ.esc(date)}</span><span>演示证书 · 非正式</span></div>
    </div></div>`;
  };
  GZ.certFileHTML = function (reg) {
    var st = GZ.studentById(reg.studentId) || { name: "学生" };
    var ev = GZ.eventById(reg.eventId) || { title: "竞赛" };
    return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${GZ.esc(ev.title)} · ${GZ.esc(st.name)} · 演示证书</title>
<style>
*{box-sizing:border-box}
body{margin:0;padding:34px;background:#F4FAF2;font-family:"Microsoft YaHei","PingFang SC",sans-serif;color:#1E3A2F}
.gc-cert{max-width:760px;margin:0 auto;position:relative;padding:18px;border:2px solid #2F9E6B;border-radius:12px;background:linear-gradient(160deg,#FFFFFF,#F4FAF2);text-align:center}
.gc-cert-inner{border:1px solid #BFE6D2;border-radius:8px;padding:28px 24px}
.gc-cert-kicker{font-size:11px;letter-spacing:.22em;color:#7A9486}
.gc-cert h2{font-family:"Yuanti SC","YouYuan","Microsoft YaHei",sans-serif;font-size:26px;margin:10px 0 16px;letter-spacing:4px;color:#1E3A2F}
.gc-cert-name{font-family:"Yuanti SC","YouYuan","Microsoft YaHei",sans-serif;font-size:23px;margin:8px 0 2px;border-bottom:1px solid #D6EBDC;display:inline-block;padding:0 22px 5px}
.gc-cert p{font-size:13px;line-height:1.95;color:#4A6A5C;margin:3px 0}
.gc-cert-award{font-size:20px;font-weight:800;color:#2F9E6B;letter-spacing:2px;margin:8px 0}
.gc-cert-no{font-size:11px;color:#7A9486;margin-top:16px;letter-spacing:.05em;word-break:break-all}
.gc-cert-sign{display:flex;justify-content:space-between;gap:10px;margin-top:20px;font-size:12px;color:#4A6A5C;text-align:left}
</style>
</head>
<body>
${GZ.certPreviewHTML(reg)}
</body>
</html>`;
  };

  /* ---------- 通用动作 ---------- */
  GZ.actions.goto = function (el) {
    GZ.enter(el.getAttribute("data-route") || "work");
  };
  GZ.actions.gotoEvent = function (el) {
    GZ.state.eventsSelected = el.getAttribute("data-id");
    GZ.enter("events");
  };
  GZ.actions.viewGrowth = function (el) {
    GZ.state.growthStudent = el.getAttribute("data-id");
    GZ.state.growthLoggedFor = null;
    GZ.enter("growth");
  };
  GZ.actions.gotoRulecheck = function (el) {
    GZ.state.ruleStudent = el.getAttribute("data-id");
    GZ.state.ruleTarget = null;
    GZ.enter("rulecheck");
  };
  GZ.actions.login = function (el) {
    var fd = new FormData(el);
    var account = String(fd.get("account") || "").trim();
    var password = String(fd.get("password") || "");
    GZ.state.loginAccount = account;
    GZ.state.loginError = "";
    if (!account) { GZ.state.loginError = "请输入演示账号"; GZ.render(); return; }
    var r = GZ.login(account, password);
    if (!r.ok) { GZ.state.loginError = r.msg; GZ.render(); return; }
    GZ.resetState();
    GZ.enter("work");
    GZ.toast("已登录演示环境（" + r.user.name + "）");
  };
  GZ.actions.quickLogin = function (el) {
    var account = el.getAttribute("data-account");
    var r = GZ.login(account, "12345678");
    if (!r.ok) { GZ.state.loginError = r.msg; GZ.render(); return; }
    GZ.resetState();
    GZ.enter("work");
    GZ.toast("已进入演示环境（" + r.user.name + "）");
  };
  GZ.actions.logout = function () {
    GZ.openModal(GZ.modal("退出登录", `<p class="gc-muted">退出后，本机浏览器中的演示数据仍会保留；重新登录可继续查看。</p>`, `<button class="btn btn-ghost" type="button" data-modal-close>取消</button><button class="btn btn-primary" type="button" data-action="doLogout">退出登录</button>`));
  };
  GZ.actions.doLogout = function () {
    GZ.closeModal();
    GZ.logout();
    GZ.resetState();
    GZ.enter("login");
  };
  GZ.actions.resetDemo = function () {
    GZ.openModal(GZ.modal("重置演示数据", `<p class="gc-muted">将清除本机浏览器中保存的全部演示数据，并恢复为初始种子数据（包括登录状态）。此操作不可撤销。</p>`, `<button class="btn btn-ghost" type="button" data-modal-close>取消</button><button class="btn btn-danger" type="button" data-action="doReset">确认重置</button>`));
  };
  GZ.actions.doReset = function () {
    GZ.closeModal();
    GZ.resetData();
    GZ.resetState();
    GZ.enter("login");
    GZ.toast("演示数据已重置为初始状态");
  };
  GZ.actions.toggleMenu = function () {
    var side = document.querySelector(".gc-side");
    var scrim = document.querySelector(".gc-side-scrim");
    if (!side) return;
    side.classList.toggle("open");
    if (scrim) scrim.classList.toggle("open");
  };
  GZ.actions.closeMenu = function () {
    var side = document.querySelector(".gc-side");
    var scrim = document.querySelector(".gc-side-scrim");
    if (side) side.classList.remove("open");
    if (scrim) scrim.classList.remove("open");
  };
  GZ.actions.notifications = function () {
    var items = GZ.notifications(GZ.user);
    var body = items.length ? items.map(function (it) {
      return `<button class="gc-req" type="button" data-action="noticeGo" data-route="${it.route}"${it.eventId ? ` data-event="${it.eventId}"` : ""} style="text-align:left;cursor:pointer;width:100%"><div class="gc-req-head"><b>${GZ.esc(it.title)}</b></div><div class="gc-req-meta">${GZ.esc(it.sub || "")}</div></button>`;
    }).join("") : GZ.emptyHTML("目前没有待处理通知。", "bell");
    GZ.openModal(GZ.modal("通知", body, `<button class="btn btn-ghost" type="button" data-modal-close>关闭</button>`), true);
  };
  GZ.actions.noticeGo = function (el) {
    var route = el.getAttribute("data-route") || "work";
    var eventId = el.getAttribute("data-event");
    if (eventId) GZ.state.eventsSelected = eventId;
    GZ.closeModal();
    GZ.enter(route);
  };
  GZ.actions.openCert = function (el) {
    var reg = GZ.regById(el.getAttribute("data-id"));
    if (!reg || !reg.certNo) { GZ.toast("该报名尚未生成证书"); return; }
    if (!GZ.canViewCert(GZ.user, reg)) { GZ.toast("当前身份无法查看该证书"); return; }
    var foot = `<button class="btn btn-ghost" type="button" data-modal-close>关闭</button><button class="btn btn-primary" type="button" data-action="downloadCert" data-id="${reg.id}">下载证书</button>`;
    GZ.openModal(GZ.modal("证书预览", GZ.certPreviewHTML(reg), foot), true);
  };
  GZ.actions.downloadCert = function (el) {
    var reg = GZ.regById(el.getAttribute("data-id"));
    if (!reg || !reg.certNo) { GZ.toast("该报名尚未生成证书"); return; }
    if (!GZ.canViewCert(GZ.user, reg)) { GZ.toast("当前身份无法下载该证书"); return; }
    var st = GZ.studentById(reg.studentId) || { name: "学生" };
    var ev = GZ.eventById(reg.eventId) || { title: "证书" };
    GZ.downloadFile(ev.title + "_" + st.name + "_演示证书.html", GZ.certFileHTML(reg), "text/html;charset=utf-8");
    GZ.toast("证书已开始下载（演示证书，非正式文件）");
  };

  /* ---------- 事件委托 ---------- */
  function bindEvents() {
    document.addEventListener("click", function (e) {
      var close = e.target.closest ? e.target.closest("[data-modal-close]") : null;
      if (close) { GZ.closeModal(); return; }
      var modal = e.target.closest ? e.target.closest(".modal") : null;
      if (modal && e.target === modal) { GZ.closeModal(); return; }
      var el = e.target.closest ? e.target.closest("[data-action]") : null;
      if (!el || el.tagName === "FORM") return;
      var fn = GZ.actions[el.getAttribute("data-action")];
      if (fn) { e.preventDefault(); fn(el, e); }
    });
    document.addEventListener("submit", function (e) {
      var form = e.target.closest ? e.target.closest("form[data-action]") : null;
      if (!form) return;
      e.preventDefault();
      var fn = GZ.actions[form.getAttribute("data-action")];
      if (fn) fn(form, e);
    });
    document.addEventListener("change", function (e) {
      var el = e.target.closest ? e.target.closest("[data-change]") : null;
      if (!el) return;
      var fn = GZ.actions[el.getAttribute("data-change")];
      if (fn) fn(el, e);
    });
    document.addEventListener("input", function (e) {
      var t = e.target;
      if (!t || !t.matches) return;
      if (t.matches("textarea[data-draft]")) {
        var id = t.getAttribute("data-draft");
        GZ.state.drafts[id] = t.value;
      } else if (t.matches("textarea[data-import-text]")) {
        GZ.state.importText = t.value;
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") GZ.closeModal();
    });
    window.addEventListener("hashchange", function () { GZ.render(); });
  }
  function boot() {
    GZ.init();
    GZ.resetState();
    bindEvents();
    GZ.render();
    GZ.firstPaintMs = Math.round(performance.now());
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
