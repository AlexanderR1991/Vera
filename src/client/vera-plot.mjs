import {parseTable,summarize} from "../lib/vera-series.mjs";
import {costOf} from "../lib/vera-space.mjs";

export function plotView(root,t,openNote) {
  const $=q=>root.querySelector(q);
  const chart=$("[data-plot]"), cursor=$("[data-cursor]"), column=$("[data-column]");
  const text=(k,s)=>{$("[data-"+k+"]").textContent=s;};
  const locale=t("de-DE","en-GB");
  const number=new Intl.NumberFormat(locale,{maximumSignificantDigits:7});
  let user=null, source=null, notes, values=[], stats, row=0;
  const decimal=$("[data-decimal]");
  let queued=0;
  function request(){
    if(!queued) queued=requestAnimationFrame(draw);
  }
  function draw(){
    queued=0;
    const W=chart.clientWidth,H=chart.clientHeight;
    if(!W||!H) return;
    const dpr=Math.min(devicePixelRatio||1,2);
    chart.width=Math.floor(W*dpr);chart.height=Math.floor(H*dpr);
    const c=chart.getContext("2d");
    if(!c||!stats) return;
    c.scale(dpr,dpr);
    const x=i=>values.length===1?W/2:10+(W-20)*i/(values.length-1);
    const span=stats.max-stats.min;
    const y=n=>!span?H/2:15+(H-30)*(stats.max-n)/span;
    c.lineWidth=.7;
    for(let i=0;i<5;i++){
      const h=15+(H-30)*i/4;
      c.strokeStyle="#cde3ff38";c.beginPath();c.moveTo(0,h);c.lineTo(W,h);c.stroke();
    }
    const mid=y(stats.mean);
    c.strokeStyle="#ffc48b";c.setLineDash([4,6]);c.beginPath();c.moveTo(0,mid);c.lineTo(W,mid);c.stroke();c.setLineDash([]);
    const g=c.createLinearGradient(0,0,W,0);
    g.addColorStop(0,"#69e7ff");g.addColorStop(.54,"#dfceff");g.addColorStop(1,"#ffbe99");
    c.strokeStyle=g;c.lineWidth=1.8;c.lineJoin="round";
    c.beginPath();
    for(let i=0;i<values.length;i++) {
      if(values[i]===null) continue;
      if(i===0||values[i-1]===null)c.moveTo(x(i),y(values[i]));
      else c.lineTo(x(i),y(values[i]));
    }
    c.stroke();
    c.fillStyle=g;
    for(let i=0;i<values.length;i++) {
      if(values[i]===null || (values.length>150 && values[i-1]!=null && values[i+1]!=null)) continue;
      c.beginPath();c.arc(x(i),y(values[i]),values.length<80?3:1.6,0,Math.PI*2);c.fill();
    }
    c.strokeStyle="#d8efff99";c.lineWidth=1;c.beginPath();c.moveTo(x(row),0);c.lineTo(x(row),H);c.stroke();
    if(values[row]!==null) {
      c.beginPath();c.arc(x(row),y(values[row]),6,0,Math.PI*2);
      c.fillStyle="#101023";c.strokeStyle="white";c.lineWidth=2;c.fill();c.stroke();
    }
  }
  function select(index){
    row=index;cursor.value=index+1;
    const value=values[index]??null;
    const val=value===null?"—":number.format(value);
    const label=source.labels[index]??t("Keine Notiz","No notes");
    text("value",val);text("row-name",label);
    $("[data-value]").title=value===null?"":String(value);
    $("[data-row-name]").title=label;
    cursor.setAttribute("aria-valuetext",label+" · "+val);
    text("row-story",stats?source.columns[+column.value].name+" · "+t("Zeile ","Row ")+(row+1)+" · "+label:
      t("Öffne eine Notiz oder eine CSV-Datei.","Open a note or a CSV file."));
    const track=$(".vf-distance");
    track.hidden=!stats || value===null;
    if(track.hidden) {
      text("comparison","—");
      text("explain-value",stats?t("Hier fehlt ein Wert. Die Kurve bleibt offen.","The value here is missing. The curve has a gap."):"");
    } else {
      const offset=value-stats.mean;
      const pos=n=>stats.min===stats.max?"50%":100*(n-stats.min)/(stats.max-stats.min)+"%";
      $("[data-average]").style.left=pos(stats.mean);
      $("[data-observed]").style.left=pos(value);
      const signed=v=>v<0?"("+number.format(v)+")":number.format(v);
      text("comparison",signed(value)+" − "+signed(stats.mean)+" ≈ "+number.format(offset));
      text("explain-value",t("Wert minus Mittelwert. Auf der Strecke vom Minimum zum Maximum markiert der helle Punkt deine Auswahl, der goldene Strich das Mittel.",
        "Value minus mean. On the span from minimum to maximum, the bright dot marks your selection and the gold line marks the mean."));
    }
    request();
  }
  function refresh(start=true){
    values=source.columns[+column.value].values;
    stats=summarize(values);
    cursor.disabled=values.length<2;
    cursor.max=Math.max(1,values.length);
    for(const [key,field] of Object.entries({mean:"mean",median:"median",minimum:"min",maximum:"max",difference:"delta"}))
      text(key,stats?number.format(stats[field]):"—");
    const count=stats?.count||0,missing=stats?.missing||0;
    text("observations",count+(count===1?t(" Wert · "," value · "):t(" Werte · "," values · "))+
      missing+(missing===1?t(" Lücke"," gap"):t(" Lücken"," gaps")));
    const axis=new Intl.NumberFormat(locale,{maximumSignificantDigits:4,notation:"compact"});
    text("top-value",stats?axis.format(stats.max):"");
    text("bottom-value",stats&&stats.min!==stats.max?axis.format(stats.min):"");
    $("[data-top-value]").style.top=stats?.min===stats?.max?"50%":"15px";
    $(".vf-decimal").hidden=!user;
    text("left-end",source.labels[0]??"");
    text("right-end",values.length>1?source.labels.at(-1):"");
    $("[data-low]").disabled=$("[data-high]").disabled=!stats;
    $("[data-unload]").hidden=!user;
    $("[data-to-note]").hidden=!!user||!stats;
    text("convention",t("Gestrichelt ist der Mittelwert. ","The dashed line shows the mean. ")+
      (user?t("Zeilen in Dateireihenfolge. CSV bleibt im Tab.","Rows in file order. CSV stays in this tab."):
      t("Offene Notizen in der Reihenfolge im Raum.","Open notes in space order.")));
    select(start||row>=values.length?stats?.maxIndex??0:row);
  }
  function populate(data,name) {
    source=data;
    text("source-name",name);
    column.replaceChildren();
    for(const [index,c] of data.columns.entries()) column.add(new Option(c.name,String(index)));
    column.value="0";refresh();
  }
  function showNotes(items) {
    notes=items;
    if(user) return;
    const id=column.value;
    const data={labels:items.map(n=>n.title),columns:[
      {name:t("Restzeit in Minuten","Minutes remaining"),values:items.map(costOf)},
      {name:t("Gewicht","Weight"),values:items.map(n=>n.weight)},
      {name:t("Zeichen im Text","Text length in characters"),values:items.map(n=>Array.from(n.note).length)}
    ]};
    populate(data,t("Offene Notizen","Open notes"));
    if(id) {column.value=id;refresh();}
  }
  $("[data-to-note]").onclick=()=>openNote(notes[row]);
  $("[data-low]").onclick=()=>select(stats.minIndex);
  $("[data-high]").onclick=()=>select(stats.maxIndex);
  $("[data-unload]").onclick=()=>{user=null;column.value="0";showNotes(notes);};
  column.onchange=()=>refresh();
  decimal.onchange=()=>{
    try {
      const current=source.columns[+column.value].name;
      const data=parseTable(user.raw,decimal.value);
      const index=data.columns.findIndex(c=>c.name===current);
      if(index===-1) throw Error();
      user.decimal=decimal.value;
      populate(data,user.name);
      column.value=String(index);refresh();
    } catch {
      decimal.value=user.decimal;
      text("convention",t("Dieses Zahlenformat passt nicht zur Spalte. Die Auswahl bleibt unverändert.",
        "The number format does not fit this column. The selection is unchanged."));
    }
  };
  cursor.oninput=()=>select(+cursor.value-1);
  cursor.onpointermove=e=>{
    if(!stats||e.pointerType!=="mouse") return;
    const rect=cursor.getBoundingClientRect();
    select(Math.round(Math.min(1,Math.max(0,(e.clientX-rect.left-10)/(rect.width-20)))*(values.length-1)));
  };
  new ResizeObserver(request).observe(chart);
  return {
    showNotes,
    load(raw,name){
      const data=parseTable(raw);
      user={raw,name,decimal:"auto"};decimal.value="auto";
      populate(data,name);
    },
    reset(){user=null;column.value="0";showNotes([]);},
    request
  };
}
