/* dc-lite.js: tiny runtime that runs the LoopForge diagram files outside the design canvas.
   Supports {{path}} holes in text and attributes, <sc-for>, <sc-if>, onClick/onChange handlers,
   and a DCLogic class with state, setState and componentDidMount. No dependencies. */
(function () {
  'use strict';

  function DCLogic(props) { this.props = props || {}; }
  DCLogic.prototype.setState = function (patch) {
    var next = typeof patch === 'function' ? patch(this.state, this.props) : patch;
    this.state = Object.assign({}, this.state, next);
    if (this.__dc) this.__dc.schedule();
  };
  DCLogic.prototype.forceUpdate = function () { if (this.__dc) this.__dc.schedule(); };
  window.DCLogic = DCLogic;

  var HOLE = /\{\{([^}]+)\}\}/g;
  var WHOLE = /^\s*\{\{([^}]+)\}\}\s*$/;

  function lookup(path, scopes) {
    path = path.trim();
    if (path === 'true') return true;
    if (path === 'false') return false;
    if (path === 'null') return null;
    if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
    var parts = path.split('.');
    for (var i = 0; i < scopes.length; i++) {
      var s = scopes[i];
      if (s && Object.prototype.hasOwnProperty.call(s, parts[0])) {
        var v = s;
        for (var j = 0; j < parts.length; j++) { if (v == null) return undefined; v = v[parts[j]]; }
        return v;
      }
    }
    return undefined;
  }

  function interp(str, scopes) {
    var m = str.match(WHOLE);
    if (m) return lookup(m[1], scopes);
    return str.replace(HOLE, function (_, p) { var v = lookup(p, scopes); return v == null ? '' : String(v); });
  }

  function hasHole(s) { HOLE.lastIndex = 0; var r = HOLE.test(s); HOLE.lastIndex = 0; return r; }

  function compile(node, getScopes, binds) {
    if (node.nodeType === 3) {
      if (hasHole(node.nodeValue)) {
        var t = node.nodeValue;
        binds.push(function () { var v = interp(t, getScopes()); node.nodeValue = v == null ? '' : String(v); });
      }
      return;
    }
    if (node.nodeType !== 1) return;
    var tag = node.tagName.toLowerCase();

    if (tag === 'sc-for' || tag === 'sc-if') {
      var anchor = document.createComment(tag);
      node.parentNode.replaceChild(anchor, node);
      var tpl = Array.prototype.slice.call(node.childNodes);
      var makeInstance = function (local) {
        var nodes = tpl.map(function (n) { return n.cloneNode(true); });
        var ib = [];
        var holder = document.createDocumentFragment();
        nodes.forEach(function (n) { holder.appendChild(n); });
        var sc = function () { return [local].concat(getScopes()); };
        Array.prototype.slice.call(holder.childNodes).forEach(function (n) { compile(n, sc, ib); });
        return { nodes: Array.prototype.slice.call(holder.childNodes), holder: holder, binds: ib, local: local };
      };
      if (tag === 'sc-for') {
        var listExpr = node.getAttribute('list');
        var as = node.getAttribute('as') || 'item';
        var inst = [];
        binds.push(function () {
          var list = interp(listExpr, getScopes()) || [];
          if (inst.length !== list.length) {
            inst.forEach(function (i) { i.nodes.forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); }); });
            inst = [];
            var frag = document.createDocumentFragment();
            list.forEach(function () { var i = makeInstance({}); inst.push(i); frag.appendChild(i.holder); });
            anchor.parentNode.insertBefore(frag, anchor.nextSibling);
          }
          inst.forEach(function (i, idx) { i.local[as] = list[idx]; i.local.$index = idx; i.binds.forEach(function (b) { b(); }); });
        });
      } else {
        var valExpr = node.getAttribute('value');
        var cur = null;
        binds.push(function () {
          var on = !!interp(valExpr, getScopes());
          if (on && !cur) { cur = makeInstance({}); anchor.parentNode.insertBefore(cur.holder, anchor.nextSibling); }
          if (!on && cur) { cur.nodes.forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); }); cur = null; }
          if (cur) cur.binds.forEach(function (b) { b(); });
        });
      }
      return;
    }

    Array.prototype.slice.call(node.attributes).forEach(function (attr) {
      var name = attr.name, value = attr.value;
      if (name.indexOf('hint-') === 0) { node.removeAttribute(name); return; }
      if (!hasHole(value)) return;
      if (/^(data-)?on-?[a-z]+$/i.test(name)) {
        node.removeAttribute(name);
        var evt = name.replace(/^data-on-|^on/i, '').toLowerCase();
        var handler = function (e) { var f = interp(value, getScopes()); if (typeof f === 'function') f(e); };
        if (evt === 'change' && (node.tagName === 'TEXTAREA' || (node.tagName === 'INPUT' && !/^(checkbox|radio|file)$/.test(node.type)))) node.addEventListener('input', handler);
        else node.addEventListener(evt, handler);
        return;
      }
      if (name === 'value' && 'value' in node) {
        node.removeAttribute('value');
        binds.push(function () { var v = interp(value, getScopes()); node.value = v == null ? '' : String(v); });
        return;
      }
      binds.push(function () {
        var v = interp(value, getScopes());
        if (v == null || v === false) node.removeAttribute(name); else node.setAttribute(name, String(v));
      });
    });

    Array.prototype.slice.call(node.childNodes).forEach(function (c) { compile(c, getScopes, binds); });
  }

  function mount(opts) {
    var stage = opts.stage;
    stage.appendChild(opts.template.content.cloneNode(true));
    var comp = new opts.Component(opts.props || {});
    comp.props = opts.props || {};
    if (!comp.state) comp.state = {};
    var vals = {};
    var binds = [];
    var scopes = function () { return [vals]; };
    Array.prototype.slice.call(stage.childNodes).forEach(function (n) { compile(n, scopes, binds); });
    var render = function () { vals = comp.renderVals() || {}; binds.forEach(function (b) { b(); }); };
    var pending = false;
    comp.__dc = { schedule: function () { if (pending) return; pending = true; Promise.resolve().then(function () { pending = false; render(); }); } };
    render();
    if (comp.componentDidMount) comp.componentDidMount();
    var W = opts.width, H = opts.height;
    var fit = function () {
      var s = Math.min(1, document.documentElement.clientWidth / W);
      stage.style.width = W + 'px';
      stage.style.height = H + 'px';
      stage.style.transformOrigin = '0 0';
      stage.style.transform = 'scale(' + s + ')';
      document.body.style.height = Math.ceil(H * s) + 'px';
    };
    window.addEventListener('resize', fit);
    fit();
    return comp;
  }

  window.DCLite = { mount: mount };
})();
