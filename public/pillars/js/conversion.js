class Component extends DCLogic {
  state = { propDays: 14, hrs: 12, decDays: 10, t: 0, running: false };
  componentDidMount() { if (this.props.autoplay ?? true) this.go(); }
  componentWillUnmount() { this.stop(); }
  stop() { if (this.timer) { clearInterval(this.timer); this.timer = null; } }
  go() {
    this.stop();
    this.setState({ t: 0, running: true });
    const end = this.state.propDays + this.state.decDays + 1;
    this.timer = setInterval(() => {
      const t = Math.min(end, this.state.t + end / 110);
      this.setState({ t: t });
      if (t >= end) { this.stop(); this.setState({ running: false }); }
    }, 45);
  }
  renderVals() {
    const st = this.state;
    const P = st.propDays, D = st.decDays, t = st.t;
    const endA = P + D, endB = 1 + D, max = endA + 1;
    const W = 1376;
    const X = (day) => 48 + Math.round(Math.min(day, max) / max * W);
    const dayWord = (d) => 'Day ' + Math.floor(d);
    const lane = (cfg) => {
      const end = cfg.end;
      const now = Math.min(t, end);
      const done = t >= end;
      return {
        kick: cfg.kick, name: cfg.name, bg: cfg.bg, ink: cfg.ink, border: cfg.border, kickColor: cfg.kickColor,
        track: cfg.track, fillBg: cfg.fillBg, runner: cfg.runner, runnerRing: cfg.runnerRing,
        clockLabel: done ? 'DECIDED ON' : 'NOW', clock: t <= 0 ? 'Day 0' : dayWord(now),
        fill: X(now) - 48, runnerX: X(now),
        pins: cfg.pins.map((p, i) => {
          const hit = t >= p.d;
          const dup = i > 0 && cfg.pins[i - 1].d === p.d;
          return { n: String(i + 1), day: 'Day ' + p.d, label: p.label, x: X(p.d) + (dup ? 30 : 0), bg: hit ? cfg.pinOn : cfg.pinOffBg, fg: hit ? cfg.pinOnFg : cfg.pinOffFg, ring: hit ? cfg.pinOn : cfg.pinRing, textOp: hit ? 1 : 0.45 };
        })
      };
    };
    const lanes = [
      lane({ kick: 'TODAY', name: 'How the deal moves now', end: endA, bg: '#f1f0eb', ink: '#0f1217', border: '1px solid #dcd9d0', kickColor: '#5b5f66', track: '#dcd9d0', fillBg: 'repeating-linear-gradient(90deg,#8a8378 0 24px,#a19a8f 24px 48px)', runner: '#5b5f66', runnerRing: '#ffffff', pinOn: '#5b5f66', pinOnFg: '#ffffff', pinOffBg: '#ffffff', pinOffFg: '#8a8378', pinRing: '#cfcac0',
        pins: [ { d: 0, label: 'First call, then notes by hand' }, { d: Math.min(2, P - 1), label: 'Follow-up questions by email' }, { d: P, label: 'Proposal built from scratch: ' + st.hrs + ' partner hours' }, { d: endA, label: 'Prospect decides' } ] }),
      lane({ kick: 'WITH LOOPFORGE', name: 'How it moves on Conversion Infrastructure', end: endB, bg: '#0f1217', ink: '#f1f0eb', border: '1px solid #0f1217', kickColor: '#ec6a2e', track: '#2b313b', fillBg: 'repeating-linear-gradient(90deg,#c2410c 0 24px,#ec6a2e 24px 48px)', runner: '#ec6a2e', runnerRing: '#0f1217', pinOn: '#ec6a2e', pinOnFg: '#0f1217', pinOffBg: '#0f1217', pinOffFg: '#a3a7ad', pinRing: '#3a414d',
        pins: [ { d: 0, label: 'Assessment done: gap report shown instantly, your team alerted' }, { d: 1, label: 'Proposal drafted from their answers, partner reviews' }, { d: endB, label: 'Prospect decides' } ] })
    ];
    const finished = t >= endA;
    const fmtH = (h) => (Math.round(h * 4) / 4).toString().replace(/\.0+$/, '');
    const set = (k) => (e) => { this.stop(); this.setState({ [k]: Number(e.target.value), t: 0, running: false }); };
    return {
      propDays: P, hrs: st.hrs, decDays: D,
      setProp: set('propDays'), setHrs: set('hrs'), setDec: set('decDays'),
      race: () => this.go(),
      raceLabel: st.running ? 'Racing…' : (t > 0 ? 'Race again' : 'Race'),
      lanes: lanes,
      sooner: finished ? (P - 1) + (P - 1 === 1 ? ' day' : ' days') : '…',
      hoursBack: finished ? fmtH(Math.max(0, st.hrs - 0.75)) + ' hrs' : '…',
      decisionDay: finished ? 'Day ' + endB : '…',
      decisionVs: finished ? 'instead of day ' + endA : ''
    };
  }
}
DCLite.mount({ stage: document.getElementById('lf-stage'), template: document.getElementById('lf-tpl'), Component: Component, props: {"autoplay": true}, width: 1600, height: 1280 });
