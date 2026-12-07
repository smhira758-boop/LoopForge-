class Component extends DCLogic {
  state = { partners: 3, hrs: 120, rate: 250, subs: 60, price: 400, shown: 0 };
  componentDidMount() { this.replay(); }
  componentWillUnmount() { if (this.timer) clearInterval(this.timer); }
  replay() {
    if (this.timer) clearInterval(this.timer);
    this.setState({ shown: 0 });
    this.timer = setInterval(() => {
      const n = this.state.shown + 1;
      this.setState({ shown: n });
      if (n >= 12) { clearInterval(this.timer); this.timer = null; }
    }, 260);
  }
  renderVals() {
    const st = this.state;
    const money = (v) => '$' + Math.round(v).toLocaleString('en-US');
    const hoursRev = st.partners * st.hrs * st.rate;
    const assetEnd = st.subs * st.price;
    const top = Math.max(hoursRev + assetEnd, 1);
    const H = 260;
    let yearAdd = 0;
    const months = [];
    for (let m = 1; m <= 12; m++) {
      const a = Math.round(st.subs * m / 12) * st.price;
      yearAdd += a;
      months.push({ label: 'M' + m, hh: Math.round(hoursRev / top * H), ah: Math.round(a / top * H), op: m <= st.shown ? 1 : 0.08 });
    }
    const share = hoursRev + assetEnd > 0 ? assetEnd / (hoursRev + assetEnd) : 0;
    const C = 2 * Math.PI * 60;
    const ceil = Math.round(hoursRev / top * H);
    const hours = [];
    for (let i = 0; i < 140; i++) hours.push({ d: (i * 0.035).toFixed(3) });
    const set = (k) => (e) => this.setState({ [k]: Number(e.target.value) });
    return {
      hours: hours,
      partners: st.partners, hrs: st.hrs, rate: st.rate, subs: st.subs, price: st.price,
      rateLabel: money(st.rate), priceLabel: money(st.price),
      setPartners: set('partners'), setHrs: set('hrs'), setRate: set('rate'), setSubs: set('subs'), setPrice: set('price'),
      hoursRev: money(hoursRev), assetRev: money(assetEnd), yearAdd: money(yearAdd),
      months: months, ceilY: ceil, ceilLabelY: ceil + 6,
      sharePct: Math.round(share * 100) + '%',
      shareLabel: Math.round(share * 100) + '% of monthly revenue from assets at month 12',
      ringDash: (share * C).toFixed(1) + ' ' + C.toFixed(1),
      replay: () => this.replay()
    };
  }
}
DCLite.mount({ stage: document.getElementById('lf-stage'), template: document.getElementById('lf-tpl'), Component: Component, props: {}, width: 1600, height: 1600 });
