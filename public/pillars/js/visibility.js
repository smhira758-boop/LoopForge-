class Component extends DCLogic {
  state = { idea: 'proposal speed', draft: '', phase: 0, sample: 0, typed: false };
  componentDidMount() { this.run(); }
  componentWillUnmount() { this.clear(); }
  clear() { if (this.tick) { clearInterval(this.tick); this.tick = null; } if (this.next) { clearTimeout(this.next); this.next = null; } }
  run() {
    this.clear();
    this.setState({ phase: 0 });
    this.tick = setInterval(() => {
      const p = this.state.phase + 1;
      this.setState({ phase: p });
      if (p >= 12) {
        clearInterval(this.tick); this.tick = null;
        if ((this.props.autoplay ?? true) && !this.state.typed) {
          this.next = setTimeout(() => {
            const ideas = ['proposal speed', 'pricing strategy', 'client retention', 'hiring senior talent'];
            const n = (this.state.sample + 1) % ideas.length;
            this.setState({ sample: n, idea: ideas[n] });
            this.run();
          }, 4000);
        }
      }
    }, 450);
  }
  renderVals() {
    const st = this.state, p = st.phase;
    const raw = (st.idea || 'your topic').trim().slice(0, 40);
    const idea = raw.toLowerCase();
    const Idea = raw.charAt(0).toUpperCase() + raw.slice(1);
    const cx = 1100, cy = 600, R = 300;
    const defs = [
      { a: -90, kind: 'LINKEDIN POST', when: 'Tue 08:00', title: 'The truth about ' + idea + ' nobody tells you' },
      { a: -18, kind: 'CAROUSEL', when: 'Wed 09:00', title: '5 mistakes firms make with ' + idea },
      { a: 54, kind: 'ARTICLE', when: 'Thu 10:00', title: "A partner's guide to " + idea },
      { a: 126, kind: 'NEWSLETTER', when: 'Fri 07:30', title: 'This week: what we learned about ' + idea },
      { a: 198, kind: 'SHORT VIDEO', when: 'Sat 12:00', title: Idea + ' in 60 seconds' }
    ];
    const pts = defs.map((d) => ({ x: Math.round(cx + R * Math.cos(d.a * Math.PI / 180)), y: Math.round(cy + R * Math.sin(d.a * Math.PI / 180)) }));
    const nodes = defs.map((d, i) => {
      const on = p >= i + 2;
      return { kind: d.kind, when: d.when, title: d.title, left: pts[i].x - 125, top: pts[i].y - 52, op: on ? 1 : 0, tf: on ? 'scale(1)' : 'scale(.6)' };
    });
    const spokes = pts.map((pt, i) => ({ x: pt.x, y: pt.y, op: p >= i + 1 ? 0.9 : 0 }));
    const sdefs = [
      { a: -126, label: 'Comment from a target firm', from: 0 },
      { a: -54, label: 'Profile visit', from: 1 },
      { a: 90, label: 'Direct message: “Can we talk?”', from: 2 },
      { a: 162, label: 'Call request', from: 4 }
    ];
    const SR = 430;
    const signals = sdefs.map((g, i) => {
      const x = Math.round(cx + SR * Math.cos(g.a * Math.PI / 180)), y = Math.round(cy + SR * Math.sin(g.a * Math.PI / 180));
      const on = p >= 8 + i;
      const w = 18 + g.label.length * 8;
      return { label: g.label, left: Math.max(640, Math.min(1560 - w, x - w / 2)), top: y - 18, op: on ? 1 : 0, tf: on ? 'translateY(0)' : 'translateY(10px)', x: x, y: y, src: pts[g.from] };
    });
    const rays = signals.map((g, i) => ({ x1: g.src.x, y1: g.src.y, x2: g.x, y2: g.y, op: p >= 8 + i ? 0.8 : 0 }));
    const shown = nodes.filter((n) => n.op === 1).length;
    const hot = '#c2410c', dim = '#cfcac0';
    return {
      ideaTitle: Idea,
      draft: st.draft,
      setDraft: (e) => this.setState({ draft: e.target.value }),
      spread: (e) => { if (e && e.preventDefault) e.preventDefault(); const v = (st.draft || '').trim(); this.setState({ idea: v || st.idea, typed: true }); this.run(); },
      nodes: nodes, spokes: spokes, signals: signals, rays: rays,
      sigNoteOp: p >= 8 ? 1 : 0,
      sys1: p >= 1 ? hot : dim, sys2: p >= 2 ? hot : dim, sys3: p >= 7 ? hot : dim,
      countIdeas: '1', countPieces: String(shown)
    };
  }
}
DCLite.mount({ stage: document.getElementById('lf-stage'), template: document.getElementById('lf-tpl'), Component: Component, props: {"autoplay": true}, width: 1600, height: 1200 });
