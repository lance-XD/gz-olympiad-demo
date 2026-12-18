(function () {
  "use strict";
  var GZ = window.GZ;
  if (!GZ) return;
  GZ.views = GZ.views || {};
  GZ.actions = GZ.actions || {};
  var A = GZ.analysis = GZ.analysis || {};
  var LETTERS = ["A", "B", "C", "D"];
  var NL = String.fromCharCode(10);
  var SUBJECTS = ["信息学", "数学", "物理", "化学", "生物"];
  var STAGES = ["小学", "初中", "高中"];
  var DIFF_NAMES = { 1: "容易", 2: "较易", 3: "中等", 4: "较难", 5: "难" };

  /* ---------- 基础查询 ---------- */
  A.itemById = function (id) {
    var arr = GZ.data.analysisItems || [];
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
    return null;
  };
  A.paperById = function (id) {
    var arr = GZ.data.analysisPapers || [];
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
    return null;
  };
  A.attemptById = function (id) {
    var arr = GZ.data.analysisAttempts || [];
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
    return null;
  };
  A.paperItems = function (paper) {
    if (!paper) return [];
    return (paper.itemIds || []).map(function (id) { return A.itemById(id); });
  };
  A.isObservation = function (paper) {
    return !!(paper && (paper.observation === true || paper.stage === "小学"));
  };
  A.schoolDistrict = function (schoolId) {
    var sc = schoolId ? GZ.schoolById(schoolId) : null;
    return sc ? sc.district : "";
  };
  A.userDistrict = function (user) {
    if (!user) return "";
    if (user.schoolId) return A.schoolDistrict(user.schoolId);
    return user.role === "researcher" ? (user.district || "") : "";
  };
  A.papersFor = function (user) {
    var all = (GZ.data.analysisPapers || []).slice();
    if (!user || !GZ.isStaff(user)) return [];
    if (user.role === "teacher") return all.filter(function (p) { return p.createdBy === user.id; });
    if (user.role === "admin") return all.filter(function (p) { return p.schoolId === user.schoolId || p.createdBy === user.id; });
    if (user.role === "researcher") {
      if (user.level === "city") return all;
      return all.filter(function (p) { return p.district === user.district; });
    }
    return [];
  };
  A.canEditPaper = function (user, paper) {
    if (!user || !paper) return false;
    if (paper.createdBy === user.id) return true;
    return user.role === "researcher" && user.level === "city";
  };
  A.attemptsFor = function (paperId) {
    return (GZ.data.analysisAttempts || []).filter(function (a) { return a.paperId === paperId; })
      .sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
  };
  A.addRecent = function (prompt) {
    var t = String(prompt || "").replace(/\s+/g, " ").trim().slice(0, 200);
    if (!t) return;
    var arr = (GZ.data.analysisRecent || []).filter(function (x) { return x !== t; });
    arr.unshift(t);
    GZ.data.analysisRecent = arr.slice(0, 6);
  };
  A.safeName = function (s) {
    return String(s || "题组").replace(/[\\/:*?"<>|]/g, "_").replace(/\s+/g, "_").slice(0, 48) || "题组";
  };
  A.csvCell = function (v) {
    var s = String(v == null ? "" : v);
    if (/[",\n\r]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  };
  A.csvLine = function (arr) {
    return arr.map(function (x) { return A.csvCell(x); }).join(",");
  };
  A.csvContent = function (rows) {
    return "\uFEFF" + rows.map(function (r) { return A.csvLine(r); }).join("\r\n") + "\r\n";
  };
  A.optLetter = function (i) { return LETTERS[i] || "?"; };
  A.diffName = function (d) { return DIFF_NAMES[d] || "中等"; };

  /* ---------- 命题要求解析 ---------- */
  var SUBJECT_WORDS = {
    "信息学": /信息学|信息科技|编程|程序|算法|数据结构|计算思维|C\+\+|Python/,
    "数学": /数学|数论|代数|几何|组合|排列|概率/,
    "物理": /物理|力学|电磁|电学|热学|光学/,
    "化学": /化学|物质|有机|元素|反应原理/,
    "生物": /生物|细胞|遗传|生态|生理/
  };
  A.parseRequirement = function (text, count) {
    var raw = String(text || "").trim();
    var n = Number(count);
    if (!raw) return { ok: false, error: "请先输入命题要求（学段、学科、知识点或难度）。" };
    if ([4, 6, 8].indexOf(n) < 0) n = 4;
    var cm = raw.match(/(\d+)\s*题/);
    var textCount = cm ? Number(cm[1]) : 0;
    if ([4, 6, 8].indexOf(textCount) >= 0) n = textCount;
    var stage = "";
    if (/小学|五年级|六年级|小高/.test(raw)) stage = "小学";
    if (/初中|初一|初二|初三/.test(raw)) {
      if (stage) return { ok: false, error: "一次题组只支持一个学段，请只保留一个学段。" };
      stage = "初中";
    }
    if (/高中|高一|高二|高三/.test(raw)) {
      if (stage) return { ok: false, error: "一次题组只支持一个学段，请只保留一个学段。" };
      stage = "高中";
    }
    if (!stage) return { ok: false, error: "没有识别到学段，请写明小学、初中或高中。" };
    var bestCount = 0;
    var bestSubjects = [];
    SUBJECTS.forEach(function (s) {
      var m = raw.match(new RegExp(SUBJECT_WORDS[s].source, "g"));
      var c = m ? m.length : 0;
      if (c > bestCount) { bestCount = c; bestSubjects = [s]; }
      else if (c === bestCount && c > 0) bestSubjects.push(s);
    });
    if (!bestCount) return { ok: false, error: "没有识别到学科，请写明信息学、数学、物理、化学或生物。" };
    if (bestSubjects.length > 1) return { ok: false, error: "要求中同时出现了多个学科（" + bestSubjects.join("、") + "），请只保留一个学科。" };
    var subject = bestSubjects[0];
    if (stage === "小学" && subject !== "信息学") {
      return { ok: false, error: "小学段仅开放计算思维观察任务（信息学），请选择初中或高中学科，或改用信息学。" };
    }
    var mods = [];
    var pool = (GZ.data.analysisItems || []).filter(function (it) { return it.subject === subject && it.stage === stage; });
    var modMap = {};
    pool.forEach(function (it) {
      if (!modMap[it.module]) modMap[it.module] = [];
      if (it.topic) modMap[it.module].push(it.topic);
    });
    Object.keys(modMap).forEach(function (m) {
      var hit = raw.indexOf(m) >= 0;
      if (!hit) {
        for (var i = 0; i < modMap[m].length; i++) {
          var t = modMap[m][i];
          if (t && raw.indexOf(t) >= 0) { hit = true; break; }
        }
      }
      if (hit) mods.push(m);
    });
    var dm = raw.match(/难度\s*[为：:]?\s*([1-5])/);
    var diff = 3;
    if (dm) diff = Number(dm[1]);
    else if (/基础|容易|入门|简单/.test(raw)) diff = 2;
    else if (/较难|困难|挑战|拔高/.test(raw)) diff = 4;
    else if (/竞赛|高阶|很难|最难/.test(raw)) diff = 5;
    return {
      ok: true,
      criteria: { stage: stage, subject: subject, modules: mods, difficulty: diff, count: n, countFromText: textCount, prompt: raw }
    };
  };
  A.hash = function (str) {
    var h = 2166136261;
    var s = String(str || "");
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  };
  A.selectItems = function (criteria, round) {
    var base = (GZ.data.analysisItems || []).filter(function (it) {
      return it.subject === criteria.subject && it.stage === criteria.stage;
    });
    var mods = criteria.modules || [];
    var matched = mods.length ? base.filter(function (it) { return mods.indexOf(it.module) >= 0; }) : base;
    var rest = mods.length ? base.filter(function (it) { return mods.indexOf(it.module) < 0; }) : [];
    var target = Number(criteria.difficulty) || 3;
    var salt = String(round || 1) + "|" + String(criteria.prompt || "");
    function rank(arr) {
      return arr.slice().sort(function (a, b) {
        var ja = (A.hash(salt + "|j|" + a.id) % 1000) / 1000;
        var jb = (A.hash(salt + "|j|" + b.id) % 1000) / 1000;
        var da = Math.abs((a.difficulty || 3) - target) + ja * 1.1;
        var db = Math.abs((b.difficulty || 3) - target) + jb * 1.1;
        if (Math.abs(da - db) > 1e-9) return da - db;
        return A.hash(salt + "|" + a.id) - A.hash(salt + "|" + b.id);
      });
    }
    var matchedRanked = rank(matched);
    var restRanked = rank(rest);
    var count = Math.max(1, Number(criteria.count) || 4);
    var totalAvailable = matchedRanked.length + restRanked.length;
    if (totalAvailable < count) return { ok: false, available: totalAvailable, need: count };
    var items = [];
    var i;
    if (matchedRanked.length >= count) {
      var stepM = Math.max(1, Math.floor(matchedRanked.length / 4));
      var offM = ((Math.max(1, Number(round) || 1) - 1) * stepM) % matchedRanked.length;
      for (i = 0; i < count; i++) items.push(matchedRanked[(offM + i) % matchedRanked.length]);
    } else {
      items = items.concat(matchedRanked);
      var remaining = count - matchedRanked.length;
      var stepR = Math.max(1, Math.floor(restRanked.length / 4));
      var offR = restRanked.length > remaining ? ((Math.max(1, Number(round) || 1) - 1) * stepR) % restRanked.length : 0;
      for (i = 0; i < remaining; i++) items.push(restRanked[(offR + i) % restRanked.length]);
    }
    var mixed = mods.length > 0 && items.some(function (it) { return mods.indexOf(it.module) < 0; });
    return { ok: true, items: items, mixed: mixed };
  };
  A.createPaper = function (user, criteria, itemIds, round) {
    var mods = criteria.modules || [];
    var title = criteria.stage + criteria.subject + " · " + (mods.length ? mods.join(" / ") : "综合");
    var mixed = false;
    if (mods.length) {
      itemIds.forEach(function (id) {
        var it = A.itemById(id);
        if (it && mods.indexOf(it.module) < 0) mixed = true;
      });
    }
    if (mixed) title += "（含综合补足）";
    title += "（演示" + (round && Number(round) > 1 ? " · 第 " + round + " 轮" : "") + "）";
    return {
      id: GZ.uid("ap"),
      title: title,
      subject: criteria.subject,
      stage: criteria.stage,
      prompt: criteria.prompt || "",
      criteria: { modules: mods.slice(), difficulty: Number(criteria.difficulty) || 3, count: Number(criteria.count) || itemIds.length },
      round: round || 1,
      itemIds: itemIds.slice(),
      observation: criteria.stage === "小学",
      createdBy: user.id,
      schoolId: user.schoolId || null,
      district: A.userDistrict(user) || null,
      createdAt: GZ.stamp()
    };
  };

  /* ---------- 批改与统计 ---------- */
  A.scoreAttempt = function (paper, answers) {
    var items = A.paperItems(paper);
    var correct = 0;
    var total = 0;
    var detail = [];
    items.forEach(function (it, i) {
      if (!it) return;
      total += 1;
      var ok = answers[i] === it.answer;
      if (ok) correct += 1;
      detail.push({ index: i, item: it, chosen: answers[i], ok: ok });
    });
    return {
      score: correct,
      total: total,
      accuracy: total ? Math.round(correct / total * 100) : 0,
      detail: detail
    };
  };
  A.levelName = function (acc) {
    if (acc >= 85) return "表现较充分";
    if (acc >= 70) return "表现较稳定";
    if (acc >= 60) return "基本理解";
    return "建议继续探究";
  };
  A.pLabel = function (p) {
    if (p >= 0.8) return "容易";
    if (p >= 0.6) return "中等";
    if (p >= 0.4) return "较难";
    return "难";
  };
  A.dLabel = function (d, n) {
    if (d === null || d === undefined || n < 8) return "样本不足";
    if (d >= 0.4) return "良好";
    if (d >= 0.3) return "可接受";
    if (d >= 0.2) return "待改进";
    return "不理想";
  };
  A.itemStats = function (paper) {
    var items = A.paperItems(paper);
    var attempts = A.attemptsFor(paper.id);
    var n = attempts.length;
    var k = Math.max(1, Math.floor(n * 0.27));
    var sorted = attempts.slice().sort(function (a, b) { return b.score - a.score; });
    var top = sorted.slice(0, k);
    var bottom = sorted.slice(n - k);
    return items.map(function (it, i) {
      if (!it) return null;
      var dist = [0, 0, 0, 0];
      var unanswered = 0;
      attempts.forEach(function (a) {
        var v = a.answers[i];
        if (v >= 0 && v <= 3) dist[v] += 1; else unanswered += 1;
      });
      var correctCount = dist[it.answer] || 0;
      var p = n ? correctCount / n : 0;
      var d = null;
      if (n >= 8) {
        var pc = top.filter(function (a) { return a.answers[i] === it.answer; }).length / k;
        var bc = bottom.filter(function (a) { return a.answers[i] === it.answer; }).length / k;
        d = pc - bc;
      }
      var warnings = [];
      if (n > 0 && p < 0.4) warnings.push("偏难，建议复核题干 / 选项或补充教学");
      if (d !== null && d < 0.2) warnings.push("区分度偏低，建议复核");
      if (n > 0) {
        for (var w = 0; w < 4; w++) {
          if (w !== it.answer && dist[w] > correctCount) {
            warnings.push("干扰项 " + LETTERS[w] + " 被 " + dist[w] + " 人选（超过正确选项 " + correctCount + " 人），建议复核");
            break;
          }
        }
      }
      if (!warnings.length) warnings.push("数据正常");
      return {
        index: i,
        item: it,
        n: n,
        dist: dist,
        unanswered: unanswered,
        correctCount: correctCount,
        p: p,
        pct: Math.round(p * 100),
        d: d,
        pLabel: A.pLabel(p),
        dLabel: A.dLabel(d, n),
        warnings: warnings,
        flagged: warnings[0] !== "数据正常"
      };
    }).filter(function (x) { return !!x; });
  };
  A.observationStats = function (paper) {
    var items = A.paperItems(paper);
    var attempts = A.attemptsFor(paper.id);
    var n = attempts.length;
    return items.map(function (it, i) {
      if (!it) return null;
      var dist = [0, 0, 0, 0];
      var unanswered = 0;
      attempts.forEach(function (a) {
        var v = a.answers[i];
        if (v >= 0 && v <= 3) dist[v] += 1; else unanswered += 1;
      });
      return { index: i, item: it, n: n, dist: dist, unanswered: unanswered };
    }).filter(function (x) { return !!x; });
  };
  A.moduleStats = function (paper, answers) {
    var items = A.paperItems(paper);
    var map = {};
    var order = [];
    items.forEach(function (it, i) {
      if (!it) return;
      var key = it.module || "未分类";
      if (!map[key]) { map[key] = { module: key, total: 0, correct: 0 }; order.push(key); }
      map[key].total += 1;
      if (answers[i] === it.answer) map[key].correct += 1;
    });
    return order.map(function (k) {
      var o = map[k];
      o.accuracy = o.total ? Math.round(o.correct / o.total * 100) : 0;
      return o;
    }).sort(function (a, b) { return b.total - a.total || a.module.localeCompare(b.module); });
  };
  A.dimensionStats = function (paper, answers) {
    var items = A.paperItems(paper);
    var map = {};
    var order = [];
    items.forEach(function (it, i) {
      if (!it) return;
      (it.literacy || []).forEach(function (dim) {
        if (!map[dim]) { map[dim] = { dim: dim, total: 0, correct: 0 }; order.push(dim); }
        map[dim].total += 1;
        if (answers[i] === it.answer) map[dim].correct += 1;
      });
    });
    return order.map(function (k) {
      var o = map[k];
      o.accuracy = o.total ? Math.round(o.correct / o.total * 100) : 0;
      return o;
    }).sort(function (a, b) { return b.total - a.total || a.dim.localeCompare(b.dim); });
  };
  A.suggestions = function (paper, attempt) {
    var s = A.scoreAttempt(paper, attempt.answers);
    if (s.score === s.total) {
      return [
        "本次全部正确。建议进一步检查解题理由是否完整、方法是否简洁，并尝试综合迁移任务。",
        "可间隔一段时间后选择同类题组，比较解题思路与表达过程，而不只关注最终答案。"
      ];
    }
    var out = [];
    var ms = A.moduleStats(paper, attempt.answers).filter(function (m) { return m.accuracy < 60; })
      .sort(function (a, b) { return a.accuracy - b.accuracy; });
    ms.slice(0, 2).forEach(function (m) {
      out.push("建议回看「" + m.module + "」相关题目的解析，先独立重做，再对照解析说明理由。");
    });
    var wrong = [];
    s.detail.forEach(function (d) { if (!d.ok) wrong.push("第 " + (d.index + 1) + " 题"); });
    if (wrong.length) {
      out.push("重点复盘" + wrong.slice(0, 5).join("、") + (wrong.length > 5 ? " 等" : "") + "，完成“独立重做—对照解析—口述理由”三步订正。");
    }
    out.push("根据本次作答，围绕正确率较低的模块安排少量针对性练习，不机械刷题。");
    return out;
  };

  /* ---------- 文档导出内容 ---------- */
  A.docShell = function (title, bodyHtml) {
    var css = "*{box-sizing:border-box}" +
      "body{margin:0;padding:34px 26px;background:#F4FAF2;font-family:\"Microsoft YaHei\",\"PingFang SC\",sans-serif;color:#1E3A2F;line-height:1.8}" +
      ".doc{max-width:840px;margin:0 auto;background:#FFFFFF;border:1px solid #D6EBDC;border-radius:14px;padding:32px 36px}" +
      ".kicker{font-size:12px;color:#7A9486;letter-spacing:.06em}" +
      "h1{font-size:24px;margin:8px 0 4px;font-family:\"Yuanti SC\",\"YouYuan\",\"Microsoft YaHei\",sans-serif}" +
      "h2{font-size:17px;margin:24px 0 8px;border-left:4px solid #2F9E6B;padding-left:8px}" +
      ".meta{font-size:12.5px;color:#4A6A5C}" +
      "table{width:100%;border-collapse:collapse;font-size:12.5px;margin:8px 0}" +
      "th,td{border:1px solid #D6EBDC;padding:6px 8px;text-align:left;vertical-align:top}" +
      "th{background:#EAF6EE;color:#4A6A5C;font-weight:600}" +
      ".q{margin:14px 0;padding-bottom:10px;border-bottom:1px dashed #D6EBDC}" +
      ".qstem{font-weight:600}" +
      ".opt{margin:3px 0 3px 14px}" +
      ".ans{color:#2F9E6B;font-weight:700}" +
      ".warn{color:#C05A4A}" +
      ".note{font-size:12px;color:#7A9486}" +
      ".sign{display:flex;gap:24px;margin-top:26px;font-size:12.5px;color:#4A6A5C;flex-wrap:wrap}" +
      ".foot{margin-top:26px;padding-top:10px;border-top:1px solid #D6EBDC;font-size:11.5px;color:#7A9486}" +
      "ul{margin:6px 0 0 18px;padding:0}li{margin:4px 0}" +
      "@media print{body{background:#FFFFFF;padding:0}.doc{border:0;padding:0}}";
    return "<!doctype html>" + NL + "<html lang=\"zh-CN\">" + NL + "<head>" + NL +
      "<meta charset=\"utf-8\">" + NL + "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">" + NL +
      "<title>" + GZ.esc(title) + "</title>" + NL + "<style>" + css + "</style>" + NL + "</head>" + NL +
      "<body>" + bodyHtml + "</body>" + NL + "</html>";
  };
  A.docHead = function (paper, heading) {
    var n = A.paperItems(paper).filter(function (x) { return !!x; }).length;
    var meta = paper.stage + " · " + paper.subject + " · " + n + " 题";
    if (!A.isObservation(paper)) meta += " · 难度目标 " + A.diffName(paper.criteria ? paper.criteria.difficulty : 3);
    return '<div class="kicker">广州市五大学科奥赛管理平台 · 命题分析平台（演示）</div>' +
      "<h1>" + GZ.esc(heading) + "</h1>" +
      '<div class="meta">' + GZ.esc(paper.title) + "</div>" +
      '<div class="meta">' + GZ.esc(meta) + "</div>";
  };
  A.obsNote = "本任务为小学观察任务，不计分、不排名、不下结论。";
  A.reportBoundary = "本报告只反映本组任务与本次作答，不用于认定学生类型，也不作为排名、选拔、分班、升学推荐或长期能力的依据。";
  A.footNote = "演示文档 · 非正式 · 供教研参考；题目为演示原创题，正式使用前须由教师复核。";

  A.exportQuestionsHTML = function (paper) {
    var items = A.paperItems(paper);
    var obs = A.isObservation(paper);
    var h = '<div class="doc">' + A.docHead(paper, paper.title + " · 题目卷（演示）");
    h += '<div class="meta">姓名：__________　班级：__________　日期：__________</div>';
    h += '<p class="note">' + (obs ? A.obsNote : "共 " + items.length + " 题，每题 1 分。") + " 请独立作答，把答案写在每题题号前或答题纸上。</p>";
    items.forEach(function (it, i) {
      if (!it) return;
      h += '<div class="q"><div class="qstem">' + (i + 1) + ". " + GZ.esc(it.stem) + "</div>";
      (it.options || []).forEach(function (o, j) {
        h += '<div class="opt">' + LETTERS[j] + ". " + GZ.esc(o) + "</div>";
      });
      h += "</div>";
    });
    h += '<div class="foot">' + A.footNote + "</div></div>";
    return A.docShell(paper.title + " · 题目卷（演示）", h);
  };

  A.exportAnswersHTML = function (paper) {
    var items = A.paperItems(paper);
    var obs = A.isObservation(paper);
    var h = '<div class="doc">' + A.docHead(paper, paper.title + (obs ? " · 参考答案与解析（演示）" : " · 答案与解析（演示）"));
    h += "<h2>答案速查</h2><table><tr><th>题号</th>";
    items.forEach(function (it, i) { if (it) h += "<th>" + (i + 1) + "</th>"; });
    h += "</tr><tr><th>答案</th>";
    items.forEach(function (it) { if (it) h += "<td>" + LETTERS[it.answer] + "</td>"; });
    h += "</tr></table>";
    h += "<h2>逐题解析</h2>";
    items.forEach(function (it, i) {
      if (!it) return;
      var meta = it.module + " · " + it.topic + " · " + (A.isObservation(paper) ? "" : "难度 " + it.difficulty + " · " + it.level + " · ") + (it.literacy || []).join(" / ");
      h += '<div class="q"><div class="qstem">第 ' + (i + 1) + " 题（" + GZ.esc(meta) + "）</div>";
      h += "<div>" + GZ.esc(it.stem) + "</div>";
      (it.options || []).forEach(function (o, j) { h += '<div class="opt">' + LETTERS[j] + ". " + GZ.esc(o) + "</div>"; });
      h += '<div class="ans">' + (obs ? "参考答案：" : "正确答案：") + LETTERS[it.answer] + ". " + GZ.esc(it.options[it.answer]) + "</div>";
      h += "<div>解析：" + GZ.esc(it.analysis) + "</div></div>";
    });
    h += '<div class="foot">' + A.footNote + "</div></div>";
    return A.docShell(paper.title + " · 答案与解析（演示）", h);
  };

  A.exportBlueprintCSV = function (paper) {
    var rows = [["题号", "学段", "学科", "模块", "知识点", "认知层级", "能力素养", "难度", "层级", "题源"]];
    A.paperItems(paper).forEach(function (it, i) {
      if (!it) return;
      rows.push([i + 1, it.stage, it.subject, it.module, it.topic, it.cognitive, (it.literacy || []).join("、"), it.difficulty, it.level, it.source]);
    });
    return A.csvContent(rows);
  };

  A.exportAnalysisCSV = function (paper) {
    var obs = A.isObservation(paper);
    var rows = [];
    if (obs) {
      rows.push(["题号", "知识点", "作答人数", "A", "B", "C", "D", "未答"]);
      A.observationStats(paper).forEach(function (st) {
        rows.push([st.index + 1, st.item.topic, st.n, st.dist[0], st.dist[1], st.dist[2], st.dist[3], st.unanswered]);
      });
    } else {
      rows.push(["题号", "知识点", "模块", "作答人数", "答对人数", "正确率", "难度判断", "区分度", "区分度判断", "诊断建议", "A", "B", "C", "D"]);
      A.itemStats(paper).forEach(function (st) {
        rows.push([st.index + 1, st.item.topic, st.item.module, st.n, st.correctCount, st.pct + "%", st.pLabel,
          st.d === null ? "" : st.d.toFixed(2), st.dLabel, st.warnings.join("；"),
          st.dist[0], st.dist[1], st.dist[2], st.dist[3]]);
      });
    }
    return A.csvContent(rows);
  };

  A.exportReportHTML = function (paper, attempt) {
    var obs = A.isObservation(paper);
    var s = A.scoreAttempt(paper, attempt.answers);
    var items = A.paperItems(paper);
    var h = '<div class="doc">';
    if (obs) {
      h += A.docHead(paper, "观察任务记录（不计分）");
      h += '<div class="meta">记录时间：' + GZ.esc(attempt.createdAt) + " · 完成 " + s.total + " 项</div>";
      h += '<p class="note">' + GZ.esc(A.obsNote) + " 以下内容仅供教师了解参与情况与教研参考。</p>";
      h += "<h2>逐项回看</h2>";
      items.forEach(function (it, i) {
        if (!it) return;
        var chosen = attempt.answers[i];
        h += '<div class="q"><div class="qstem">第 ' + (i + 1) + " 项（" + GZ.esc(it.module + " · " + it.topic) + "）</div>";
        h += "<div>" + GZ.esc(it.stem) + "</div>";
        (it.options || []).forEach(function (o, j) { h += '<div class="opt">' + LETTERS[j] + ". " + GZ.esc(o) + "</div>"; });
        h += "<div>你的选择：" + (chosen >= 0 && chosen <= 3 ? LETTERS[chosen] + ". " + GZ.esc(it.options[chosen]) : "未作答") + "</div>";
        h += '<div class="ans">参考答案：' + LETTERS[it.answer] + ". " + GZ.esc(it.options[it.answer]) + "</div>";
        h += "<div>想一想：" + GZ.esc(it.analysis) + "</div></div>";
      });
      h += "<h2>教师观察记录</h2><p>" + (attempt.comment ? GZ.esc(attempt.comment) : "（留空）") + "</p>";
      h += '<div class="sign"><span>教师复核签名：____________</span><span>日期：____________</span></div>';
      h += '<div class="foot">' + GZ.esc("本记录只用于了解参与情况与教学参考，不评分、不排名、不下结论。") + " " + A.footNote + "</div></div>";
      return A.docShell(paper.title + " · 观察任务记录（演示）", h);
    }
    h += A.docHead(paper, "试答诊断报告（演示）");
    h += '<div class="meta">作答时间：' + GZ.esc(attempt.createdAt) + "</div>";
    h += "<h2>总体表现</h2><table>";
    h += "<tr><th>题量</th><th>答对</th><th>正确率</th><th>总体表现</th></tr>";
    h += "<tr><td>" + s.total + "</td><td>" + s.score + "</td><td>" + s.accuracy + "%</td><td>" + A.levelName(s.accuracy) + "</td></tr></table>";
    h += "<h2>分模块表现</h2><table><tr><th>模块</th><th>题数</th><th>答对</th><th>正确率</th></tr>";
    A.moduleStats(paper, attempt.answers).forEach(function (m) {
      h += "<tr><td>" + GZ.esc(m.module) + "</td><td>" + m.total + "</td><td>" + m.correct + "</td><td>" + m.accuracy + "%</td></tr>";
    });
    h += "</table>";
    h += "<h2>能力 / 素养维度表现</h2><table><tr><th>维度</th><th>关联题数</th><th>关联答对</th><th>达成度</th></tr>";
    A.dimensionStats(paper, attempt.answers).forEach(function (d) {
      h += "<tr><td>" + GZ.esc(d.dim) + "</td><td>" + d.total + "</td><td>" + d.correct + "</td><td>" + d.accuracy + "%</td></tr>";
    });
    h += "</table><p class=\"note\">每题可关联 1—2 项能力 / 素养维度，因此各维度关联题数之和可能大于总题数；题数较少的维度只作线索，不作稳定能力判定。</p>";
    var wrong = s.detail.filter(function (d) { return !d.ok; });
    h += "<h2>错题复盘</h2>";
    if (!wrong.length) {
      h += "<p>本次全部正确。建议进一步检查解题理由是否完整、方法是否简洁。</p>";
    } else {
      wrong.forEach(function (d) {
        var it = d.item;
        h += '<div class="q"><div class="qstem">第 ' + (d.index + 1) + " 题（" + GZ.esc(it.module + " · " + it.topic) + "）</div>";
        h += "<div>" + GZ.esc(it.stem) + "</div>";
        (it.options || []).forEach(function (o, j) { h += '<div class="opt">' + LETTERS[j] + ". " + GZ.esc(o) + "</div>"; });
        h += "<div>你的选择：" + (d.chosen >= 0 && d.chosen <= 3 ? LETTERS[d.chosen] + ". " + GZ.esc(it.options[d.chosen]) : "未作答") + "</div>";
        h += '<div class="ans">正确答案：' + LETTERS[it.answer] + ". " + GZ.esc(it.options[it.answer]) + "</div>";
        h += "<div>解析：" + GZ.esc(it.analysis) + "</div></div>";
      });
    }
    h += "<h2>后续学习建议</h2><ul>";
    A.suggestions(paper, attempt).forEach(function (x) { h += "<li>" + GZ.esc(x) + "</li>"; });
    h += "</ul>";
    h += "<h2>教师补充评语</h2><p>" + (attempt.comment ? GZ.esc(attempt.comment) : "（留空）") + "</p>";
    h += '<div class="sign"><span>教师复核签名：____________</span><span>日期：____________</span></div>';
    h += '<div class="foot">' + GZ.esc(A.reportBoundary) + " " + A.footNote + "</div></div>";
    return A.docShell(paper.title + " · 试答诊断报告（演示）", h);
  };

  A.questionsText = function (paper) {
    var items = A.paperItems(paper);
    var out = [paper.title, paper.stage + " · " + paper.subject + " · " + items.length + " 题", ""];
    items.forEach(function (it, i) {
      if (!it) return;
      out.push((i + 1) + ". " + it.stem);
      (it.options || []).forEach(function (o, j) { out.push(LETTERS[j] + ". " + o); });
      out.push("");
    });
    out.push("（演示题目 · 非正式 · 供教研参考）");
    return out.join(NL);
  };

  /* ---------- 页面片段 ---------- */
  A.paperCreator = function (paper) {
    var u = GZ.userById(paper.createdBy);
    return u ? u.name : "—";
  };
  A.bankSummary = function () {
    var items = GZ.data.analysisItems || [];
    var parts = [];
    SUBJECTS.forEach(function (sub) {
      var byStage = STAGES.map(function (st) {
        var c = items.filter(function (it) { return it.subject === sub && it.stage === st; }).length;
        return c ? st + " " + c + " 题" : "";
      }).filter(function (x) { return !!x; });
      if (byStage.length) parts.push(sub + "：" + byStage.join(" / "));
    });
    return "共 " + items.length + " 道演示原创题。" + parts.join("；") + "。";
  };
  function paperMetaHTML(paper) {
    var items = A.paperItems(paper).filter(function (x) { return !!x; });
    var parts = [paper.stage + " · " + paper.subject, items.length + " 题", "创建：" + A.paperCreator(paper), String(paper.createdAt || "").slice(0, 10)];
    if (A.isObservation(paper)) parts.push("观察任务（不计分）");
    return '<span class="gc-small">' + GZ.esc(parts.join(" · ")) + "</span>";
  }
  function actionsHTML(user, paper) {
    var editable = A.canEditPaper(user, paper);
    var b = [];
    b.push('<button class="btn btn-ghost btn-sm" type="button" data-action="analysisTab" data-tab="practice">去试答</button>');
    if (editable) b.push('<button class="btn btn-ghost btn-sm" type="button" data-action="analysisRegenerate" data-paper="' + GZ.esc(paper.id) + '">换一批</button>');
    b.push('<button class="btn btn-ghost btn-sm" type="button" data-action="analysisDownload" data-kind="questions" data-paper="' + GZ.esc(paper.id) + '">下载题目卷</button>');
    b.push('<button class="btn btn-ghost btn-sm" type="button" data-action="analysisDownload" data-kind="answers" data-paper="' + GZ.esc(paper.id) + '">下载答案与解析</button>');
    b.push('<button class="btn btn-ghost btn-sm" type="button" data-action="analysisDownload" data-kind="blueprint" data-paper="' + GZ.esc(paper.id) + '">下载细目表</button>');
    b.push('<button class="btn btn-ghost btn-sm" type="button" data-action="analysisCopyQuestions" data-paper="' + GZ.esc(paper.id) + '">复制题目</button>');
    if (editable) b.push('<button class="btn btn-danger btn-sm" type="button" data-action="analysisDelete" data-paper="' + GZ.esc(paper.id) + '">删除题组</button>');
    return '<div class="gc-ana-actions">' + b.join("") + "</div>";
  }
  function blueprintHTML(paper) {
    var items = A.paperItems(paper);
    var rows = [];
    var sumDiff = 0;
    var n = 0;
    var modCount = {};
    items.forEach(function (it, i) {
      if (!it) return;
      n += 1;
      sumDiff += it.difficulty || 3;
      modCount[it.module] = (modCount[it.module] || 0) + 1;
      rows.push('<tr><td>' + (i + 1) + "</td><td>" + GZ.esc(it.stage) + "</td><td>" + GZ.esc(it.subject) + "</td><td>" + GZ.esc(it.module) + "</td><td>" + GZ.esc(it.topic) + "</td><td>" + GZ.esc(it.cognitive) + "</td><td>" + GZ.esc((it.literacy || []).join("、")) + "</td><td>难度 " + it.difficulty + "</td><td>" + GZ.esc(it.level) + "</td><td>" + GZ.esc(it.source) + "</td></tr>");
    });
    var modText = Object.keys(modCount).map(function (k) { return k + " " + modCount[k] + " 题"; }).join(" · ");
    var avg = n ? (sumDiff / n).toFixed(1) : "—";
    var table = rows.length
      ? '<div class="gc-table-wrap" style="box-shadow:none"><div class="gc-table-scroll"><table class="gc-table"><thead><tr><th>题号</th><th>学段</th><th>学科</th><th>模块</th><th>知识点</th><th>认知层级</th><th>能力 / 素养</th><th>难度</th><th>层级</th><th>题源</th></tr></thead><tbody>' + rows.join("") + "</tbody></table></div></div>"
      : GZ.emptyHTML("该题组没有可用题目。", "file");
    return '<div class="gc-ana-blueprint">' + table +
      '<div class="gc-ana-bluefoot"><span>题数：<b>' + n + "</b></span><span>平均难度：<b>" + GZ.esc(avg) + "</b></span><span>模块分布：<b>" + GZ.esc(modText || "—") + "</b></span></div></div>";
  }
  function designHTML(user, state, current) {
    var draft = state.drafts && state.drafts["analysis-prompt"] !== undefined ? state.drafts["analysis-prompt"] : (current ? current.prompt : "");
    var count = state.analysisCount || 4;
    var presets = [
      "高中信息学，算法与复杂度，难度中等，6 题",
      "初中信息学，进制与编码，4 题",
      "初中数学，数论与组合，难度中等，6 题",
      "高中物理，力学与电磁学，难度中等，6 题",
      "高中化学，物质的量与反应原理，难度中等，6 题",
      "高中生物，遗传与生态系统，难度中等，6 题",
      "小学高年级，计算思维观察任务，4 题"
    ];
    var quick = presets.map(function (x) {
      return '<button class="btn btn-ghost btn-sm" type="button" data-action="analysisQuick" data-prompt="' + GZ.esc(x) + '">' + GZ.esc(x) + "</button>";
    }).join("");
    var recent = GZ.data.analysisRecent || [];
    var recentHtml = recent.length
      ? recent.map(function (x) { return '<button class="btn btn-ghost btn-sm" type="button" data-action="analysisUseRecent" data-prompt="' + GZ.esc(x) + '">' + GZ.esc(x) + "</button>"; }).join("") + '<button class="gc-link" type="button" data-action="analysisClearRecent">清空</button>'
      : '<span class="gc-small">暂无最近要求。</span>';
    var err = state.analysisError ? '<div class="gc-note-box danger">' + GZ.esc(state.analysisError) + "</div>" : "";
    var counts = [4, 6, 8].map(function (n) {
      return '<label class="gc-ana-count"><input type="radio" name="count" value="' + n + '" data-change="analysisCount"' + (count === n ? " checked" : "") + '><span>' + n + " 题</span></label>";
    }).join("");
    var form = '<form class="gc-ana-form" data-action="analysisGenerate" novalidate>' +
      '<div class="field"><span>命题要求</span><textarea name="prompt" maxlength="200" data-draft="analysis-prompt" placeholder="例如：高中信息学，算法与复杂度，难度中等，6 题">' + GZ.esc(draft) + "</textarea></div>" +
      '<div class="gc-ana-formrow"><div class="field"><span>生成题量</span><div class="gc-ana-counts">' + counts + '</div></div><button class="btn btn-primary" type="submit">' + GZ.icon("pen") + "生成题组</button></div>" +
      err +
      '<p class="gc-modal-note">输入学段、学科、知识点或难度后，系统从内置演示题库按规则选组；不接 AI、不联网。要求中写明「N 题」时以要求为准，否则使用所选题量。主题题量不足时会自动用同学段、同学科题目补足，并在题组名标注「含综合补足」。</p>' +
      "</form>";
    var quickPanel = '<div class="gc-panel"><div class="gc-ph"><h3>快速开始</h3><span class="gc-small">点击即可生成演示题组</span></div><div class="gc-ana-presets">' + quick + '</div><div class="gc-divider"></div><div class="gc-ana-recent"><span class="gc-small">最近要求</span>' + recentHtml + "</div></div>";
    var bankPanel = GZ.panelHTML("演示题库概览", '<div class="gc-muted" style="line-height:1.95">' + GZ.esc(A.bankSummary()) + '</div><p class="gc-modal-note">题库为演示原创题，非竞赛真题；正式使用前请教师逐题复核。</p>');
    var paperPanel;
    if (!current) {
      paperPanel = GZ.panelHTML("题组与多维细目表", GZ.emptyHTML("还没有题组。填写上面的命题要求，或点一个「快速开始」示例。", "pen"));
    } else {
      paperPanel = GZ.panelHTML("题组与多维细目表", blueprintHTML(current) + actionsHTML(user, current), paperMetaHTML(current));
    }
    return '<div class="gc-panel"><div class="gc-ph"><h3>命题要求</h3><span class="gc-small">题量 4 / 6 / 8 题</span></div>' + form + "</div>" +
      '<div class="gc-two" style="margin-top:14px">' + quickPanel + bankPanel + "</div>" +
      '<div style="margin-top:14px">' + paperPanel + "</div>";
  }
  function practiceHTML(user, state, current) {
    if (!current) return GZ.panelHTML("匿名试答", GZ.emptyHTML("还没有题组，请先在「命题设计」中生成或选择题组。", "pen"));
    var items = A.paperItems(current);
    var ans = state.analysisAnswers || {};
    var obs = A.isObservation(current);
    var answered = 0;
    items.forEach(function (it) { if (it && ans[it.id] !== undefined) answered += 1; });
    var qs = items.map(function (it, i) {
      if (!it) return "";
      var chosen = ans[it.id];
      var opts = (it.options || []).map(function (o, j) {
        var checked = chosen === j;
        return '<label class="gc-ana-opt' + (checked ? " picked" : "") + '"><input type="radio" name="q_' + GZ.esc(it.id) + '" value="' + j + '" data-change="analysisPick" data-item="' + GZ.esc(it.id) + '"' + (checked ? " checked" : "") + '><span class="gc-ana-letter">' + LETTERS[j] + '</span><span class="gc-ana-otext">' + GZ.esc(o) + "</span></label>";
      }).join("");
      var qBadges = GZ.badge(it.module, "primary") + (obs ? "" : GZ.badge("难度 " + it.difficulty + " · " + A.diffName(it.difficulty), "muted") + GZ.badge(it.level, "muted"));
      return '<li class="gc-ana-q" id="ana-q-' + GZ.esc(it.id) + '"><div class="gc-ana-qhead"><span class="gc-ana-qno">第 ' + (i + 1) + " 题</span>" + qBadges + '</div><p class="gc-ana-stem">' + GZ.esc(it.stem) + '</p><div class="gc-ana-opts">' + opts + "</div></li>";
    }).join("");
    var top = '<div class="gc-note-box' + (obs ? " warn" : "") + '">' +
      (obs ? "小学观察任务：只记录完成情况，<b>不评分、不排名、不下结论</b>。" : "匿名试答：不记录学生姓名，试答仅保存在当前浏览器；每题选择一个答案，全部作答后提交批改。") +
      "</div>";
    var progress = obs ? ("已完成 " + answered + " / " + items.length + " 项") : ("已完成 " + answered + " / " + items.length + " 题");
    return GZ.panelHTML("试答 · " + current.title, top +
      '<form class="gc-ana-practice" data-action="analysisSubmitAttempt" data-paper="' + GZ.esc(current.id) + '" novalidate>' +
      '<div class="gc-ana-progress"><span id="analysis-progress">' + GZ.esc(progress) + '</span><span class="gc-small">每题选择一个答案；提交前可随时修改。</span></div>' +
      '<ol class="gc-ana-questions">' + qs + "</ol>" +
      '<div class="gc-ana-submitrow"><button class="btn btn-primary" type="submit">' + GZ.icon("check") + (obs ? "提交观察任务" : "提交批改") + '</button><button class="btn btn-ghost" type="button" data-action="analysisTab" data-tab="design">返回命题设计</button></div>' +
      "</form>", '<span class="gc-small">' + GZ.esc(current.stage + " · " + current.subject) + "</span>");
  }
  function commentForm(attempt, label) {
    return '<form class="gc-ana-comment" data-action="analysisSaveComment" data-attempt="' + GZ.esc(attempt.id) + '">' +
      '<div class="field"><span>' + GZ.esc(label || "教师补充评语（写入导出报告）") + '</span><textarea name="comment" maxlength="500" placeholder="可补充课堂表现、解题过程、学习态度及个别化建议。">' + GZ.esc(attempt.comment || "") + "</textarea></div>" +
      '<div class="gc-row"><button class="btn btn-ghost btn-sm" type="submit">保存评语</button><span class="gc-small">保存后会写入下载的诊断报告。</span></div>' +
      "</form>";
  }
  function pickAttempt(user, state, current) {
    var attempts = A.attemptsFor(current.id);
    if (!attempts.length) return { attempts: attempts, attempt: null };
    var chosen = null;
    var i;
    if (state.analysisAttemptId) {
      for (i = 0; i < attempts.length; i++) if (attempts[i].id === state.analysisAttemptId) chosen = attempts[i];
    }
    if (!chosen) {
      for (i = 0; i < attempts.length; i++) if (attempts[i].createdBy === user.id) { chosen = attempts[i]; break; }
    }
    if (!chosen) chosen = attempts[0];
    return { attempts: attempts, attempt: chosen };
  }
  function attemptSelectHTML(attempts, attempt, obs, total) {
    var opts = attempts.map(function (a, idx) {
      var label = "试答 " + (attempts.length - idx) + " · " + a.createdAt + (obs ? "" : " · " + a.score + "/" + total + " 分");
      return '<option value="' + GZ.esc(a.id) + '"' + (a.id === attempt.id ? " selected" : "") + ">" + GZ.esc(label) + "</option>";
    }).join("");
    return '<div class="gc-ana-reportbar"><label>试答记录 <select data-change="analysisSelectAttempt" aria-label="切换试答记录">' + opts + '</select></label><span class="gc-small">共 ' + attempts.length + " 份匿名试答</span></div>";
  }
  function reportHTML(user, state, current) {
    if (!current) return GZ.panelHTML("诊断报告", GZ.emptyHTML("还没有题组，请先在「命题设计」中生成题组。", "pen"));
    var sel = pickAttempt(user, state, current);
    if (!sel.attempt) {
      return GZ.panelHTML("诊断报告", GZ.emptyHTML("这个题组还没有试答记录。完成一次试答后即可查看诊断报告。", "chart") + '<div style="text-align:center"><button class="btn btn-primary" type="button" data-action="analysisTab" data-tab="practice">去试答</button></div>');
    }
    state.analysisAttemptId = sel.attempt.id;
    var obs = A.isObservation(current);
    var s = A.scoreAttempt(current, sel.attempt.answers);
    var items = A.paperItems(current);
    var switcher = attemptSelectHTML(sel.attempts, sel.attempt, obs, s.total);
    var extra = '<span class="gc-small">' + GZ.esc(current.stage + " · " + current.subject) + "</span>";
    if (obs) {
      var rows = items.map(function (it, i) {
        if (!it) return "";
        var chosen = sel.attempt.answers[i];
        var your = (chosen >= 0 && chosen <= 3) ? LETTERS[chosen] + ". " + it.options[chosen] : "未作答";
        return '<div class="gc-ana-review"><div class="gc-ana-reviewhead"><span class="gc-ana-qno">第 ' + (i + 1) + " 项</span>" + GZ.badge(it.module, "primary") + GZ.badge(it.topic, "muted") + "</div>" +
          '<p class="gc-ana-stem">' + GZ.esc(it.stem) + "</p>" +
          '<div class="gc-ana-choice"><span>你的选择</span><b>' + GZ.esc(your) + "</b></div>" +
          '<div class="gc-ana-choice ok"><span>参考答案</span><b>' + GZ.esc(LETTERS[it.answer] + ". " + it.options[it.answer]) + "</b></div>" +
          '<p class="gc-ana-think">想一想：' + GZ.esc(it.analysis) + "</p></div>";
      }).join("");
      var obsActions = '<div class="gc-ana-actions"><button class="btn btn-ghost btn-sm" type="button" data-action="analysisRetry">重新试答</button><button class="btn btn-primary btn-sm" type="button" data-action="analysisDownload" data-kind="report" data-paper="' + GZ.esc(current.id) + '" data-attempt="' + GZ.esc(sel.attempt.id) + '">下载观察记录</button></div>';
      return GZ.panelHTML("观察任务记录（不计分）",
        '<div class="gc-note-box warn">小学观察任务：只记录完成情况，不评分、不排名、不下结论。</div>' + switcher +
        '<div class="gc-stats">' + GZ.statHTML("check", "", "完成项目", s.total, "共 " + items.length + " 项") + GZ.statHTML("users", "i2", "参与试答", sel.attempts.length, "匿名样本") + "</div>" +
        '<div class="gc-ana-reviewlist">' + rows + "</div>" +
        '<div class="gc-ana-actions" style="margin-bottom:8px"><button class="btn btn-ghost btn-sm" type="button" data-action="analysisRetry">重新试答</button><button class="btn btn-primary btn-sm" type="button" data-action="analysisDownload" data-kind="report" data-paper="' + GZ.esc(current.id) + '" data-attempt="' + GZ.esc(sel.attempt.id) + '">下载观察记录</button></div>' +
        commentForm(sel.attempt, "教师观察记录（写入导出记录）"), extra);
    }
    var ms = A.moduleStats(current, sel.attempt.answers);
    var mRows = ms.map(function (m) {
      return "<tr><td>" + GZ.esc(m.module) + "</td><td>" + m.total + "</td><td>" + m.correct + "</td><td>" + m.accuracy + "%</td></tr>";
    }).join("");
    var modulePanel = GZ.panelHTML("分模块表现", '<div class="gc-table-wrap" style="box-shadow:none"><div class="gc-table-scroll"><table class="gc-table"><thead><tr><th>模块</th><th>题数</th><th>答对</th><th>正确率</th></tr></thead><tbody>' + mRows + "</tbody></table></div></div>");
    var ds = A.dimensionStats(current, sel.attempt.answers);
    var dRows = ds.map(function (d) {
      return "<tr><td>" + GZ.esc(d.dim) + "</td><td>" + d.total + "</td><td>" + d.correct + "</td><td>" + d.accuracy + "%</td></tr>";
    }).join("");
    var dimPanel = GZ.panelHTML("能力 / 素养维度表现", '<div class="gc-table-wrap" style="box-shadow:none"><div class="gc-table-scroll"><table class="gc-table"><thead><tr><th>维度</th><th>关联题数</th><th>关联答对</th><th>达成度</th></tr></thead><tbody>' + dRows + "</tbody></table></div></div>" +
      '<p class="gc-modal-note">每题可关联 1—2 项能力 / 素养维度，因此各维度关联题数之和可能大于总题数；题数较少的维度只作线索，不作稳定能力判定。</p>');
    var wrong = s.detail.filter(function (d) { return !d.ok; });
    var wrongHtml = wrong.length
      ? wrong.map(function (d) {
          var it = d.item;
          var your = (d.chosen >= 0 && d.chosen <= 3) ? LETTERS[d.chosen] + ". " + it.options[d.chosen] : "未作答";
          return '<div class="gc-ana-review"><div class="gc-ana-reviewhead"><span class="gc-ana-qno">第 ' + (d.index + 1) + " 题</span>" + GZ.badge(it.module, "primary") + GZ.badge(it.topic, "muted") + "</div>" +
            '<p class="gc-ana-stem">' + GZ.esc(it.stem) + "</p>" +
            '<div class="gc-ana-choice bad"><span>你的选择</span><b>' + GZ.esc(your) + "</b></div>" +
            '<div class="gc-ana-choice ok"><span>正确答案</span><b>' + GZ.esc(LETTERS[it.answer] + ". " + it.options[it.answer]) + "</b></div>" +
            '<p class="gc-ana-think">解析：' + GZ.esc(it.analysis) + "</p></div>";
        }).join("")
      : '<div class="gc-note-box">本次全部正确。建议进一步检查解题理由是否完整、方法是否简洁，并尝试综合迁移任务。</div>';
    var sugg = A.suggestions(current, sel.attempt).map(function (x) { return "<li>" + GZ.esc(x) + "</li>"; }).join("");
    return GZ.panelHTML("试答诊断报告",
      switcher +
      '<div class="gc-stats">' +
      GZ.statHTML("chart", "", "本次得分", s.score + " / " + s.total, "答对 " + s.score + " 题") +
      GZ.statHTML("check", "i2", "正确率", s.accuracy + "%", A.levelName(s.accuracy)) +
      GZ.statHTML("users", "i3", "参与试答", sel.attempts.length, "匿名样本") +
      GZ.statHTML("file", "i4", "总体表现", A.levelName(s.accuracy), "仅反映本次作答") +
      "</div>" +
      '<div class="gc-two">' + modulePanel + dimPanel + "</div>" +
      '<div style="margin-top:14px">' + GZ.panelHTML("错题复盘", '<div class="gc-ana-reviewlist">' + wrongHtml + "</div>") + "</div>" +
      '<div style="margin-top:14px">' + GZ.panelHTML("后续学习建议", "<ul class=\"gc-ana-suggest\">" + sugg + "</ul>") + "</div>" +
      '<div class="gc-note-box" style="margin-top:14px">' + GZ.esc(A.reportBoundary) + "</div>" +
      '<div class="gc-row" style="margin:10px 0"><button class="btn btn-ghost btn-sm" type="button" data-action="analysisRetry">重新作答</button><button class="btn btn-primary btn-sm" type="button" data-action="analysisDownload" data-kind="report" data-paper="' + GZ.esc(current.id) + '" data-attempt="' + GZ.esc(sel.attempt.id) + '">下载诊断报告</button></div>' +
      commentForm(sel.attempt), extra);
  }
  function optionBars(dist, n, correctIndex, showCorrect) {
    var total = 0;
    dist.forEach(function (c) { total += c; });
    return '<div class="gc-ana-optbars">' + dist.map(function (c, i) {
      var pct = n ? Math.round(c / n * 100) : 0;
      var isCorrect = showCorrect && i === correctIndex;
      return '<div class="gc-bar-row gc-ana-optline"><span class="gc-bar-label">' + LETTERS[i] + '</span><span class="gc-bar-track"><span class="gc-bar-fill ' + (isCorrect ? "c1" : "c2") + '" style="width:' + pct + '%"></span></span><span class="gc-bar-val">' + c + " 人 · " + pct + "%" + (isCorrect ? " · 正确" : "") + "</span></div>";
    }).join("") + "</div>";
  }
  function analysisHTML(user, state, current) {
    if (!current) return GZ.panelHTML("命题分析", GZ.emptyHTML("还没有题组，请先在「命题设计」中生成题组。", "pen"));
    var attempts = A.attemptsFor(current.id);
    if (!attempts.length) {
      return GZ.panelHTML("命题分析", GZ.emptyHTML("这个题组还没有试答数据。完成试答后，这里会显示逐题正确率、区分度与选项分布。", "chart") + '<div style="text-align:center"><button class="btn btn-primary" type="button" data-action="analysisTab" data-tab="practice">去试答</button></div>');
    }
    var extra = '<span class="gc-small">' + GZ.esc(current.stage + " · " + current.subject) + "</span>";
    if (A.isObservation(current)) {
      var osts = A.observationStats(current);
      var orows = osts.map(function (st) {
        return "<tr><td>" + (st.index + 1) + "</td><td>" + GZ.esc(st.item.module) + "</td><td>" + GZ.esc(st.item.topic) + "</td><td>" + st.n + "</td>" + st.dist.map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>";
      }).join("");
      var ocards = osts.map(function (st) {
        return '<div class="gc-ana-review"><div class="gc-ana-reviewhead"><span class="gc-ana-qno">第 ' + (st.index + 1) + " 项</span>" + GZ.badge(st.item.module, "primary") + GZ.badge(st.item.topic, "muted") + '</div><p class="gc-ana-stem">' + GZ.esc(st.item.stem) + "</p>" + optionBars(st.dist, st.n, -1, false) + "</div>";
      }).join("");
      return GZ.panelHTML("观察任务参与与选择分布",
        '<div class="gc-note-box warn">小学观察任务：本页只统计参与人数与各选项选择人数，供教研参考，<b>不计算正确率、难度与区分度，不排名、不下结论</b>。</div>' +
        '<div class="gc-stats">' + GZ.statHTML("users", "", "参与试答", attempts.length, "匿名样本") + GZ.statHTML("check", "i2", "完成项目", osts.length, "共 " + osts.length + " 项") + "</div>" +
        '<div class="gc-table-wrap" style="box-shadow:none"><div class="gc-table-scroll"><table class="gc-table"><thead><tr><th>题号</th><th>模块</th><th>知识点</th><th>作答人数</th><th>A</th><th>B</th><th>C</th><th>D</th></tr></thead><tbody>' + orows + "</tbody></table></div></div>" +
        '<div class="gc-ana-reviewlist" style="margin-top:12px">' + ocards + "</div>" +
        '<div class="gc-ana-actions"><button class="btn btn-ghost btn-sm" type="button" data-action="analysisTab" data-tab="practice">去试答</button><button class="btn btn-primary btn-sm" type="button" data-action="analysisDownload" data-kind="analysis" data-paper="' + GZ.esc(current.id) + '">下载观察分布 CSV</button></div>',
        extra);
    }
    var sts = A.itemStats(current);
    var avgP = sts.length ? Math.round(sts.reduce(function (a, s) { return a + s.pct; }, 0) / sts.length) : 0;
    var flagged = sts.filter(function (s) { return s.flagged; }).length;
    var srows = sts.map(function (st) {
      var badges = st.warnings.map(function (w) { return GZ.badge(w, w === "数据正常" ? "success" : "warning"); }).join(" ");
      return "<tr><td>" + (st.index + 1) + "</td><td>" + GZ.esc(st.item.topic) + "</td><td>" + st.pct + "%</td><td>" + GZ.esc(st.pLabel) + "</td><td>" + (st.d === null ? "—" : st.d.toFixed(2)) + ' <span class="gc-small">' + GZ.esc(st.dLabel) + "</span></td><td>" + badges + "</td></tr>";
    }).join("");
    var cards = sts.map(function (st) {
      var badges = st.warnings.map(function (w) { return GZ.badge(w, w === "数据正常" ? "success" : "warning"); }).join(" ");
      return '<div class="gc-ana-review' + (st.flagged ? " flagged" : "") + '"><div class="gc-ana-reviewhead"><span class="gc-ana-qno">第 ' + (st.index + 1) + " 题</span>" + GZ.badge(st.item.module, "primary") + GZ.badge(st.item.topic, "muted") + GZ.badge("正确率 " + st.pct + "%", "muted") + (st.d === null ? "" : GZ.badge("区分度 " + st.d.toFixed(2), st.d < 0.2 ? "warning" : "muted")) + "</div>" +
        '<p class="gc-ana-stem">' + GZ.esc(st.item.stem) + "</p>" + optionBars(st.dist, st.n, st.item.answer, true) + '<div class="gc-ana-warns">' + badges + "</div></div>";
    }).join("");
    var smallNote = attempts.length < 8 ? '<div class="gc-note-box warn">当前作答样本少于 8 份，区分度暂不计算，仅展示正确率与选项分布；样本增加后会自动更新。</div>' : "";
    return GZ.panelHTML("命题分析（题目层）",
      '<div class="gc-note-box">基于 ' + attempts.length + ' 份匿名试答统计：正确率 P 反映题目难度，区分度 D 为总分前 27% 与后 27% 的答对率之差；样本量较小时仅作演示参考，不等同于正式测量学参数。</div>' + smallNote +
      '<div class="gc-stats">' + GZ.statHTML("users", "", "作答样本", attempts.length, "匿名试答") + GZ.statHTML("chart", "i2", "题均正确率", avgP + "%", "按题目正确率平均") + GZ.statHTML("rule", "i3", "需关注题目", flagged, "含诊断提示") + "</div>" +
      '<div class="gc-table-wrap" style="box-shadow:none"><div class="gc-table-scroll"><table class="gc-table"><thead><tr><th>题号</th><th>知识点</th><th>正确率</th><th>难度判断</th><th>区分度</th><th>诊断建议</th></tr></thead><tbody>' + srows + "</tbody></table></div></div>" +
      '<div class="gc-ana-reviewlist" style="margin-top:12px">' + cards + "</div>" +
      '<div class="gc-ana-actions"><button class="btn btn-ghost btn-sm" type="button" data-action="analysisTab" data-tab="practice">去试答</button><button class="btn btn-primary btn-sm" type="button" data-action="analysisDownload" data-kind="analysis" data-paper="' + GZ.esc(current.id) + '">下载题目分析 CSV</button></div>',
      extra);
  }
  function boundaryHTML() {
    return '<details class="gc-ana-boundary"><summary>研究框架与使用边界（点击展开）</summary><div class="gc-ana-boundary-body">' +
      "<p><b>研究框架：</b>五大学科（信息学、数学、物理、化学、生物）、三层学段（小学、初中、高中）；以“内容模块 × 能力 / 素养维度”双轴组织题目，并标注认知层级（识记理解 / 方法运用 / 分析综合 / 迁移创新）与难度（1—5）。模块、能力与难度均为演示标注，正式使用前需教师对照课程标准与竞赛大纲核对。</p>" +
      "<p><b>对象表述：</b>本平台的题组用于教研与训练，不用于给学生贴标签，不以一次作答认定学生能力类型；学生参与以自愿、兴趣为前提，并应结合教师日常观察。</p>" +
      "<p><b>结果用途：</b>只用于改进学习、个别化指导和教学研究，不排名、不公开比较，不用于选拔、分班、升学推荐、评优或证书证明。</p>" +
      "<p><b>实施边界：</b>不组织区域性、跨校或统一检测；小学段仅作参与观察，不评分、不排名、不下结论。</p>" +
      "<p><b>负担控制：</b>按需、少量、自主选择，避免机械重复；4 / 6 / 8 题用于组卷与灵活拆分，不代表一次作答建议，不叠加为统一家庭作业。</p>" +
      "<p><b>评价边界：</b>单选题只能提供部分学习线索，结论应结合课堂观察与教师综合判断，不将一次结果作为学生能力或教师教学水平的定论。</p>" +
      "<p><b>隐私保护：</b>试答匿名，不录入学生姓名、学号、学校或联系方式；试答与最近要求仅保存在当前浏览器本机数据中，不上传、不对外共享。</p>" +
      "<p><b>题源质量：</b>题库为演示原创题，非真实竞赛真题，统一标注“待教师复核”；正式使用前请教师逐题审核答案、解析与选项表述，存疑题目不进入正式题组。</p>" +
      "</div></details>";
  }
  GZ.views.analysis = function (user, state) {
    if (!GZ.isStaff(user)) {
      return '<div class="gc-panel">' + GZ.emptyHTML("当前身份没有访问命题分析的权限。", "lock") + "</div>";
    }
    var papers = A.papersFor(user);
    var current = null;
    var i;
    if (state.analysisPaperId) {
      for (i = 0; i < papers.length; i++) if (papers[i].id === state.analysisPaperId) current = papers[i];
    }
    if (!current && papers.length) current = papers[0];
    state.analysisPaperId = current ? current.id : null;
    if (!current) state.analysisAttemptId = null;
    if (!state.analysisAnswers) state.analysisAnswers = {};
    var tab = state.analysisTab || "design";
    if (["design", "practice", "report", "analysis"].indexOf(tab) < 0) tab = "design";
    var tabs = [["design", "命题设计"], ["practice", "试答"], ["report", "诊断报告"], ["analysis", "命题分析"]];
    var tabHtml = '<div class="tabs gc-ana-tabs">' + tabs.map(function (t) {
      return '<button class="tab' + (tab === t[0] ? " active" : "") + '" type="button" data-action="analysisTab" data-tab="' + t[0] + '">' + t[1] + "</button>";
    }).join("") + "</div>";
    var bar;
    if (!papers.length) {
      bar = '<div class="gc-ana-bar"><span class="gc-muted">还没有题组，请在下方「命题设计」中生成。</span></div>';
    } else {
      var opts = papers.map(function (p) {
        return '<option value="' + GZ.esc(p.id) + '"' + (current && p.id === current.id ? " selected" : "") + ">" + GZ.esc(p.title) + " · " + GZ.esc(String(p.createdAt || "").slice(0, 10)) + "</option>";
      }).join("");
      bar = '<div class="gc-ana-bar"><div class="gc-ana-pick"><span>当前题组</span><select data-change="analysisSelectPaper" aria-label="切换题组">' + opts + '</select></div><span class="gc-small">共 ' + papers.length + " 个可见题组</span></div>";
    }
    var body;
    if (tab === "design") body = designHTML(user, state, current);
    else if (tab === "practice") body = practiceHTML(user, state, current);
    else if (tab === "report") body = reportHTML(user, state, current);
    else body = analysisHTML(user, state, current);
    return GZ.pageHead("命题分析平台", "五大学科 · 三层学段 · 命题设计、匿名试答、诊断报告与题目分析（演示）") + bar + tabHtml + body + boundaryHTML();
  };

  /* ---------- 动作 ---------- */
  function getVisiblePaper(id) {
    if (!id) return null;
    var paper = A.paperById(id);
    if (!paper) return null;
    var visible = A.papersFor(GZ.user);
    for (var i = 0; i < visible.length; i++) if (visible[i].id === id) return paper;
    return null;
  }
  function getEditablePaper(id) {
    var paper = getVisiblePaper(id);
    return paper && A.canEditPaper(GZ.user, paper) ? paper : null;
  }
  function roundTitle(paper, round) {
    var base = String((paper && paper.title) || "题组").replace(/（演示[^）]*）$/, "");
    return base + "（演示 · 第 " + round + " 轮）";
  }
  function generateFor(user, prompt, count) {
    if (!GZ.isStaff(user)) { GZ.toast("当前身份没有访问命题分析的权限"); return; }
    var parsed = A.parseRequirement(prompt, count);
    GZ.state.analysisTab = "design";
    if (!parsed.ok) {
      GZ.state.analysisError = parsed.error;
      GZ.render();
      GZ.toast(parsed.error);
      return;
    }
    var criteria = parsed.criteria;
    if ([4, 6, 8].indexOf(criteria.count) >= 0) GZ.state.analysisCount = criteria.count;
    var sel = A.selectItems(criteria, 1);
    if (!sel.ok) {
      GZ.state.analysisError = "题库中符合条件的题目只有 " + sel.available + " 道，请减少题量或调整要求。";
      GZ.render();
      GZ.toast("题库不足，请调整要求");
      return;
    }
    var paper = A.createPaper(user, criteria, sel.items.map(function (it) { return it.id; }), 1);
    GZ.data.analysisPapers = GZ.data.analysisPapers || [];
    GZ.data.analysisPapers.push(paper);
    A.addRecent(criteria.prompt);
    GZ.save();
    GZ.state.analysisPaperId = paper.id;
    GZ.state.analysisAttemptId = null;
    GZ.state.analysisAnswers = {};
    GZ.state.analysisError = "";
    GZ.state.analysisTab = "design";
    GZ.render();
    if (window.scrollTo) window.scrollTo(0, 0);
    GZ.toast("已生成题组：" + sel.items.length + " 道题" + (sel.mixed ? "（部分模块为综合补足）" : ""));
  }
  function applyPrompt(prompt) {
    GZ.state.drafts = GZ.state.drafts || {};
    GZ.state.drafts["analysis-prompt"] = prompt;
    GZ.state.analysisError = "";
    var parsed = A.parseRequirement(prompt, GZ.state.analysisCount || 4);
    if (parsed.ok) GZ.state.analysisCount = parsed.criteria.count;
    generateFor(GZ.user, prompt, GZ.state.analysisCount || 4);
  }
  function updatePracticeProgress(paper) {
    var el = document.getElementById("analysis-progress");
    if (!el) return;
    var items = A.paperItems(paper);
    var ans = GZ.state.analysisAnswers || {};
    var done = 0;
    items.forEach(function (it) { if (it && ans[it.id] !== undefined) done += 1; });
    el.textContent = A.isObservation(paper)
      ? "已完成 " + done + " / " + items.length + " 项"
      : "已完成 " + done + " / " + items.length + " 题";
  }
  function legacyCopy(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "readonly");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      ta.style.top = "0";
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  }
  function copyPlainText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  GZ.actions.analysisTab = function (el) {
    var tab = el.getAttribute("data-tab") || "design";
    if (["design", "practice", "report", "analysis"].indexOf(tab) < 0) return;
    GZ.state.analysisTab = tab;
    GZ.render();
    if (window.scrollTo) window.scrollTo(0, 0);
  };
  GZ.actions.analysisQuick = function (el) {
    applyPrompt(el.getAttribute("data-prompt") || "");
  };
  GZ.actions.analysisUseRecent = function (el) {
    applyPrompt(el.getAttribute("data-prompt") || "");
  };
  GZ.actions.analysisClearRecent = function () {
    GZ.data.analysisRecent = [];
    GZ.save();
    GZ.render();
    GZ.toast("已清空最近要求");
  };
  GZ.actions.analysisCount = function (el) {
    var v = Number(el.value);
    if ([4, 6, 8].indexOf(v) >= 0) GZ.state.analysisCount = v;
  };
  GZ.actions.analysisGenerate = function (form) {
    var fd = new FormData(form);
    var prompt = String(fd.get("prompt") || "").trim();
    var count = Number(fd.get("count") || GZ.state.analysisCount || 4);
    GZ.state.drafts = GZ.state.drafts || {};
    GZ.state.drafts["analysis-prompt"] = prompt;
    GZ.state.analysisCount = [4, 6, 8].indexOf(count) >= 0 ? count : 4;
    generateFor(GZ.user, prompt, GZ.state.analysisCount);
  };
  GZ.actions.analysisSelectPaper = function (el) {
    var paper = getVisiblePaper(el.value);
    if (!paper) return;
    GZ.state.analysisPaperId = paper.id;
    GZ.state.analysisAttemptId = null;
    GZ.state.analysisAnswers = {};
    GZ.state.analysisError = "";
    GZ.render();
  };
  GZ.actions.analysisRegenerate = function (el) {
    var paper = getEditablePaper(el.getAttribute("data-paper"));
    if (!paper) { GZ.toast("当前身份无法调整该题组"); return; }
    var round = Number(paper.round || 1) + 1;
    var crit = paper.criteria || {};
    var criteria = {
      stage: paper.stage,
      subject: paper.subject,
      modules: crit.modules || [],
      difficulty: Number(crit.difficulty) || 3,
      count: Number(crit.count) || (paper.itemIds || []).length,
      prompt: paper.prompt || ""
    };
    var sel = A.selectItems(criteria, round);
    if (!sel.ok) { GZ.toast("题库中符合条件的题目不足，无法换一批"); return; }
    var newIds = sel.items.map(function (it) { return it.id; });
    var attempts = A.attemptsFor(paper.id);
    var sameSet = newIds.slice().sort().join(",") === (paper.itemIds || []).slice().sort().join(",");
    if (attempts.length) {
      var np = A.createPaper(GZ.user, criteria, newIds, round);
      np.title = roundTitle(paper, round);
      GZ.data.analysisPapers.push(np);
      GZ.state.analysisPaperId = np.id;
      GZ.state.analysisAttemptId = null;
      GZ.state.analysisAnswers = {};
      GZ.save();
      GZ.render();
      if (window.scrollTo) window.scrollTo(0, 0);
      GZ.toast("已生成第 " + round + " 轮题组（原题组与试答记录保留）");
      return;
    }
    paper.itemIds = newIds;
    paper.round = round;
    paper.title = roundTitle(paper, round);
    GZ.state.analysisAttemptId = null;
    GZ.state.analysisAnswers = {};
    GZ.save();
    GZ.render();
    GZ.toast(sameSet ? "题库中同类题目已全部包含，已调整题序" : "已换一批题目");
  };
  GZ.actions.analysisDelete = function (el) {
    var paper = getEditablePaper(el.getAttribute("data-paper"));
    if (!paper) { GZ.toast("当前身份无法删除该题组"); return; }
    var n = A.attemptsFor(paper.id).length;
    var body = '<p class="gc-muted">确定删除题组「' + GZ.esc(paper.title) + '」吗？' + (n ? "该题组下的 " + n + " 份匿名试答记录将一并删除。" : "") + "此操作不可恢复。</p>";
    var foot = '<button class="btn btn-ghost" type="button" data-modal-close>取消</button><button class="btn btn-danger" type="button" data-action="analysisDoDelete" data-paper="' + GZ.esc(paper.id) + '">确认删除</button>';
    GZ.openModal(GZ.modal("删除题组", body, foot));
  };
  GZ.actions.analysisDoDelete = function (el) {
    var id = el.getAttribute("data-paper");
    var paper = A.paperById(id);
    if (!paper || !A.canEditPaper(GZ.user, paper)) { GZ.toast("当前身份无法删除该题组"); return; }
    GZ.data.analysisPapers = (GZ.data.analysisPapers || []).filter(function (p) { return p.id !== id; });
    GZ.data.analysisAttempts = (GZ.data.analysisAttempts || []).filter(function (a) { return a.paperId !== id; });
    if (GZ.state.analysisPaperId === id) {
      GZ.state.analysisPaperId = null;
      GZ.state.analysisAttemptId = null;
      GZ.state.analysisAnswers = {};
    }
    GZ.save();
    GZ.closeModal();
    GZ.render();
    GZ.toast("题组已删除");
  };
  GZ.actions.analysisPick = function (el) {
    var paper = getVisiblePaper(GZ.state.analysisPaperId);
    if (!paper) return;
    var id = el.getAttribute("data-item");
    if (!id) return;
    var v = Number(el.value);
    if (isNaN(v)) return;
    if (!GZ.state.analysisAnswers) GZ.state.analysisAnswers = {};
    GZ.state.analysisAnswers[id] = v;
    var wrap = el.closest ? el.closest(".gc-ana-opts") : null;
    if (wrap) {
      var labels = wrap.querySelectorAll(".gc-ana-opt");
      for (var i = 0; i < labels.length; i++) labels[i].classList.remove("picked");
    }
    var lab = el.closest ? el.closest(".gc-ana-opt") : null;
    if (lab) lab.classList.add("picked");
    updatePracticeProgress(paper);
  };
  GZ.actions.analysisSubmitAttempt = function (form) {
    var paper = getVisiblePaper(form.getAttribute("data-paper") || GZ.state.analysisPaperId);
    if (!paper) { GZ.toast("找不到当前题组，请重新选择题组"); return; }
    var items = A.paperItems(paper);
    var ans = GZ.state.analysisAnswers || {};
    var answers = [];
    var missing = -1;
    items.forEach(function (it, i) {
      if (it && ans[it.id] !== undefined) {
        answers[i] = ans[it.id];
      } else {
        answers[i] = -1;
        if (missing < 0) missing = i;
      }
    });
    if (missing >= 0) {
      var left = answers.filter(function (a) { return a < 0; }).length;
      GZ.toast("还有 " + left + " 题未作答，先完成第一道未作答题目吧");
      var target = items[missing] ? document.getElementById("ana-q-" + items[missing].id) : null;
      if (target && target.scrollIntoView) target.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    var obs = A.isObservation(paper);
    var s = A.scoreAttempt(paper, answers);
    var attempt = {
      id: GZ.uid("att"),
      paperId: paper.id,
      answers: answers,
      score: obs ? null : s.score,
      createdBy: GZ.user.id,
      createdAt: GZ.stamp(),
      comment: ""
    };
    GZ.data.analysisAttempts = GZ.data.analysisAttempts || [];
    GZ.data.analysisAttempts.push(attempt);
    GZ.save();
    GZ.state.analysisAttemptId = attempt.id;
    GZ.state.analysisTab = "report";
    GZ.state.analysisAnswers = {};
    GZ.render();
    if (window.scrollTo) window.scrollTo(0, 0);
    GZ.toast(obs ? "已提交观察任务：完成 " + s.total + " 项" : "批改完成：答对 " + s.score + " 题");
  };
  GZ.actions.analysisRetry = function () {
    GZ.state.analysisAttemptId = null;
    GZ.state.analysisAnswers = {};
    GZ.state.analysisTab = "practice";
    GZ.render();
    if (window.scrollTo) window.scrollTo(0, 0);
  };
  GZ.actions.analysisSelectAttempt = function (el) {
    GZ.state.analysisAttemptId = el.value;
    GZ.render();
  };
  GZ.actions.analysisSaveComment = function (form) {
    var attempt = A.attemptById(form.getAttribute("data-attempt"));
    if (!attempt) { GZ.toast("找不到对应的试答记录"); return; }
    var paper = A.paperById(attempt.paperId);
    if (!paper || !getVisiblePaper(paper.id)) { GZ.toast("当前身份无法查看该题组"); return; }
    var fd = new FormData(form);
    attempt.comment = String(fd.get("comment") || "").trim().slice(0, 500);
    GZ.save();
    GZ.state.analysisAttemptId = attempt.id;
    GZ.render();
    GZ.toast("评语已保存");
  };
  GZ.actions.analysisDownload = function (el) {
    var paper = getVisiblePaper(el.getAttribute("data-paper"));
    if (!paper) { GZ.toast("当前身份无法导出该题组"); return; }
    var kind = el.getAttribute("data-kind") || "questions";
    var obs = A.isObservation(paper);
    var base = A.safeName(paper.title);
    var file = "";
    var content = "";
    var mime = "text/plain;charset=utf-8";
    if (kind === "questions") {
      file = base + "_题目卷_演示.html";
      content = A.exportQuestionsHTML(paper);
      mime = "text/html;charset=utf-8";
    } else if (kind === "answers") {
      file = base + "_答案与解析_演示.html";
      content = A.exportAnswersHTML(paper);
      mime = "text/html;charset=utf-8";
    } else if (kind === "blueprint") {
      file = base + "_多维细目表_演示.csv";
      content = A.exportBlueprintCSV(paper);
      mime = "text/csv;charset=utf-8";
    } else if (kind === "analysis") {
      file = base + (obs ? "_观察分布_演示.csv" : "_题目分析_演示.csv");
      content = A.exportAnalysisCSV(paper);
      mime = "text/csv;charset=utf-8";
    } else if (kind === "report") {
      var attempt = A.attemptById(el.getAttribute("data-attempt"));
      if (!attempt || attempt.paperId !== paper.id) { GZ.toast("找不到对应的试答记录"); return; }
      file = base + (obs ? "_观察记录_演示.html" : "_试答诊断报告_演示.html");
      content = A.exportReportHTML(paper, attempt);
      mime = "text/html;charset=utf-8";
    }
    if (!content) return;
    GZ.downloadFile(file, content, mime);
    GZ.toast("已开始下载：" + file);
  };
  GZ.actions.analysisCopyQuestions = function (el) {
    var paper = getVisiblePaper(el.getAttribute("data-paper"));
    if (!paper) { GZ.toast("当前身份无法读取该题组"); return; }
    var text = A.questionsText(paper);
    copyPlainText(text).then(function (ok) {
      GZ.toast(ok ? "题目已复制到剪贴板（演示题目）" : "复制失败，请使用「下载题目卷」");
    });
  };
})();
