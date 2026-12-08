/* Pure score-order timeline. MIDI pitch matching is deliberately not used. */
const ScoreSequence = {
  prepare(data,duration){
    const source=data.sequence||[];
    const end=Math.max(...source.map(n=>n.scoreEnd||n.scoreTime+.1),.001);
    const scale=Math.max(.001,duration-1)/end;
    const bySystem=data.systems.map(()=>[]);
    for(const n of source){const t=n.scoreTime*scale;bySystem[n.si].push({...n,t,end:Math.max(t+.025,(n.scoreEnd||n.scoreTime+.1)*scale)});}
    const starts=bySystem.map(ns=>Math.min(...ns.map(n=>n.t)));
    starts[0]=0;
    return {bySystem,starts,scale,count:source.length};
  },
  at(timeline,t){
    let si=0;for(let i=1;i<timeline.starts.length;i++)if(t>=timeline.starts[i])si=i;
    return {si,notes:timeline.bySystem[si].filter(n=>n.t<=t&&t<n.end)};
  }
};
