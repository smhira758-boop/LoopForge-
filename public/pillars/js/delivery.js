class Component extends DCLogic {
  state = { step: 0, playing: false };
  steps() { return [
    { caption: 'Step 1 of 7 · A client signs and the project is created', time: 'Mon 09:00', text: 'Northbridge Advisory signs; project created from your playbook with 7 milestones, owners and checkpoints', x: 180, y: 476, top: 'Project created from playbook · kickoff Monday' },
    { caption: 'Step 2 of 7 · System 01 runs the playbook', time: 'Mon 09:05', text: 'Week 1 tasks assigned automatically; kickoff checklist complete', x: 472, y: 476, top: 'Phase 1 · tasks assigned, checkpoint 1 passed' },
    { caption: 'Step 3 of 7 · System 02 tracks everything live', time: 'Daily', text: 'Hours, budget and milestones synced from your tools into one dashboard', x: 776, y: 476, top: 'Phase 2 · all numbers live' },
    { caption: 'Step 4 of 7 · Drift is caught early', time: 'Day 9', text: 'Phase 2 running past planned hours; partner alerted in time to re-scope', x: 776, y: 822, top: 'Alert · Phase 2 hours over plan' },
    { caption: 'Step 5 of 7 · System 03 keeps the client in the loop', time: 'Day 12', text: 'Client sees status and approves deliverable 4 in the portal; no status-update emails', x: 1080, y: 476, top: 'Deliverable 4 approved in the portal' },
    { caption: 'Step 6 of 7 · Delivered on plan', time: 'Week 7', text: 'Example: project closed on schedule and inside budget; client asks about phase two', x: 1396, y: 476, top: 'Project closed · margin protected' },
    { caption: 'Step 7 of 7 · Every project improves the next', time: 'Retro', text: 'Retro data updates the playbook: estimates, templates and checkpoints', x: 934, y: 292, top: 'Retro logged · playbook updated' }
  ]; }
  componentDidMount() { if (this.props.autoplay ?? true) this.play(); }
  componentWillUnmount() { this.stop(); }
  play() { this.stop(); this.timer = setInterval(() => this.advance(), 2300); this.setState({ playing: true, step: this.state.step || 1 }); }
  stop() { if (this.timer) { clearInterval(this.timer); this.timer = null; } }
  advance() { this.setState({ step: this.state.step >= 7 ? 1 : this.state.step + 1 }); }
  renderVals() {
    const s = this.state.step;
    const all = this.steps();
    const cur = s > 0 ? all[s - 1] : all[0];
    const on = 'border: 2px solid #c2410c; box-shadow: 0 0 0 6px rgba(194,65,12,.15), 0 18px 36px -18px rgba(15,18,23,.35); transform: translateY(-6px)';
    const off = 'border: 1px solid #dcd9d0; box-shadow: 0 8px 20px -16px rgba(15,18,23,.25); transform: none';
    const hot = '#c2410c', ink = '#0f1217', good = '#2f6f5e', warn = '#b97a0f';
    const live = s >= 3;
    const milestones = s >= 6 ? ['7 of 7', 100] : s >= 5 ? ['4 of 7', 57] : live ? ['3 of 7', 43] : ['–', 0];
    const hours = s === 4 ? ['112% of plan', 100, hot] : s >= 5 ? ['101% of plan', 100, warn] : live ? ['96% of plan', 96, good] : ['–', 0, good];
    const budget = s >= 6 ? ['97% used', 97] : live ? ['48% used', 48] : ['–', 0];
    const approvals = s >= 5 ? ['4 of 4', 100] : live ? ['3 of 3', 100] : ['–', 0];
    return {
      c1: s === 1 ? on : 'border: 1.5px dashed #8a8378; box-shadow: none; transform: none',
      c2: s === 2 ? on : off,
      c3: s === 3 ? on : off,
      c4: s === 4 ? on : off,
      c5: s === 5 ? on : off,
      c6: s === 6 ? 'box-shadow: 0 0 0 10px rgba(194,65,12,.25), 0 24px 40px -18px rgba(194,65,12,.6); transform: scale(1.03)' : 'box-shadow: 0 18px 36px -20px rgba(194,65,12,.55); transform: none',
      a1: s === 2 ? hot : ink,
      a2: s === 3 ? hot : ink,
      aDown: s === 4 ? hot : ink,
      a3: s === 5 ? hot : ink,
      a4: s === 6 ? hot : ink,
      aLoop: s === 7 ? hot : '#8a8378',
      dotX: cur.x - 9, dotY: cur.y - 9, dotOpacity: s > 0 ? 1 : 0,
      caption: s > 0 ? cur.caption : 'See it work: press Run a project',
      progress: all.map((_, i) => ({ c: i < s ? '#c2410c' : '#dcd9d0' })),
      liveLabel: this.state.playing ? 'LIVE' : 'PAUSED',
      liveColor: this.state.playing ? '#c2410c' : '#8a8378',
      previewTop: s > 0 ? cur.top : 'Waiting for a signed engagement…',
      bars: [
        { name: 'Milestones', v: milestones[0], w: milestones[1], c: good },
        { name: 'Hours vs plan', v: hours[0], w: hours[1], c: hours[2] },
        { name: 'Budget', v: budget[0], w: budget[1], c: warn },
        { name: 'Approvals', v: approvals[0], w: approvals[1], c: good }
      ],
      propLine: s === 4 ? 'Drift alert sent to the partner · re-scope proposed' : s >= 6 ? 'Closed on schedule · margin protected' : s >= 5 ? 'Client approved deliverable 4 in the portal' : 'No drift detected',
      propColor: s === 4 ? hot : s >= 5 ? good : '#8a8378',
      idle: s === 0,
      events: all.slice(0, s).map((e) => ({ time: e.time, text: e.text })),
      btnLabel: this.state.playing ? 'Pause' : 'Run a project',
      btnIcon: this.state.playing ? 'M2 1h3.5v12H2zM8.5 1H12v12H8.5z' : 'M2 1l11 6-11 6z',
      toggle: () => { if (this.state.playing) { this.stop(); this.setState({ playing: false }); } else { this.play(); } },
      next: () => { this.stop(); this.setState({ playing: false, step: this.state.step >= 7 ? 1 : this.state.step + 1 }); },
      reset: () => { this.stop(); this.setState({ playing: false, step: 0 }); }
    };
  }
}
DCLite.mount({ stage: document.getElementById('lf-stage'), template: document.getElementById('lf-tpl'), Component: Component, props: {"autoplay": true}, width: 1600, height: 1400 });
