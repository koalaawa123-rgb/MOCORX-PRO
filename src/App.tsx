import { useEffect, useMemo, useState } from 'react';
import { Search, Settings, Star, Clock3, Sparkles, ArrowLeft, ChevronRight, Power, CheckSquare, Square, Calculator, Send, X, Menu } from 'lucide-react';
import { domains, iconMap } from './data';

type Domain = {id:number; name:string; icon:string; desc:string};
const catalog: Domain[] = domains.map((d,i)=>({id:i+1,name:d[0],icon:d[1],desc:d[2]}));
  const read = <T,>(key:string, fallback:T): T => { try { return JSON.parse(localStorage.getItem(key)||'null') ?? fallback; } catch { return fallback; } };

function safeCalc(source:string): string {
  const s=source.trim().replace(/×/g,'*').replace(/÷/g,'/').replace(/\^/g,'**');
  if(!s || !/^[0-9+\-*/().%\s*]+$/.test(s)) throw new Error('Expression non valide');
  // No identifiers, property access, or function calls are accepted.
  const value = Function('"use strict"; return ('+s+')')();
  if(typeof value!=='number' || !Number.isFinite(value)) throw new Error('Résultat non défini');
  return String(Number(value.toPrecision(12)));
}
export default function App(){
  const [query,setQuery]=useState('');
  const [active,setActive]=useState<number|null>(null);
  const [favorites,setFavorites]=useState<number[]>(()=>read('mx-favs',[]));
  const [enabled,setEnabled]=useState<number[]>(()=>read('mx-enabled',catalog.map(x=>x.id)));
  const [selected,setSelected]=useState<number[]>(()=>read('mx-selected',[]));
  const [recent,setRecent]=useState<number[]>(()=>read('mx-recent',[]));
  const [showFav,setShowFav]=useState(false);
  const [showSettings,setShowSettings]=useState(false);
  const [assistant,setAssistant]=useState(false);
  const [level,setLevel]=useState('Débutant');
  const [calc,setCalc]=useState('12*(8+4)');
  const [calcResult,setCalcResult]=useState('48');
  const [message,setMessage]=useState('');
  useEffect(()=>{localStorage.setItem('mx-favs',JSON.stringify(favorites));},[favorites]);
  useEffect(()=>{localStorage.setItem('mx-enabled',JSON.stringify(enabled));},[enabled]);
  useEffect(()=>{localStorage.setItem('mx-selected',JSON.stringify(selected));},[selected]);
  useEffect(()=>{localStorage.setItem('mx-recent',JSON.stringify(recent));},[recent]);
  useEffect(()=>{const saved=localStorage.getItem('mx-last'); if(saved && !active) setActive(Number(saved));},[]);
  const filtered=useMemo(()=>catalog.filter(d=>(!showFav||favorites.includes(d.id)) && (d.name+' '+d.desc).toLowerCase().includes(query.toLowerCase())),[query,showFav,favorites]);
  function open(id:number){setActive(id);setRecent(old=>[id,...old.filter(x=>x!==id)].slice(0,5));localStorage.setItem('mx-last',String(id));}
  function toggle(list:number[],setter:(v:number[])=>void,id:number){setter(list.includes(id)?list.filter(x=>x!==id):[...list,id]);}
  const current=catalog.find(d=>d.id===active);
  const Icon=current?iconMap[current.icon]:null;
  return <div className="shell">
    <header className="topbar"><div className="brand"><div className="mark">M</div><div><b>MOCORX <em>PRO</em></b><small>TECHNOLOGIES GROUP</small></div></div><div className="top-actions"><span className="online"><i/> SYSTÈME LOCAL</span><button className="icon-btn" onClick={()=>setShowSettings(!showSettings)} aria-label="Paramètres"><Settings size={18}/></button></div></header>
    {showSettings&&<div className="settings"><b>Paramètres rapides</b><p>Thème sombre permanent · Données enregistrées sur cet appareil.</p><button onClick={()=>{localStorage.clear();location.reload();}}>Réinitialiser les données locales</button></div>}
    {active===null ? <main>
      <section className="hero"><div><div className="eyebrow">TECHNOLOGIES GROUP <span>●</span> V.0.1</div><h1>BUILD THE <strong>FUTURE.</strong></h1><p>THINK. DESIGN. BUILD. INNOVATE.</p></div><div className="hero-art"><div className="orbit o1"/><div className="orbit o2"/><div className="core">MX</div></div></section>
      <div className="toolbar"><div className="search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher un domaine..."/></div><button className={showFav?'filter active':'filter'} onClick={()=>setShowFav(!showFav)}><Star size={15}/> Favoris</button></div>
      <section className="stats"><div><b>{catalog.length}</b><span>DOMAINES</span></div><div><b>{enabled.length}</b><span>ACTIFS</span></div><div><b>{favorites.length}</b><span>FAVORIS</span></div><div><b>{recent.length}</b><span>RÉCENTS</span></div></section>
      {recent.length>0&&<section className="mini-section"><h3><Clock3 size={15}/> RÉCEMMENT UTILISÉS</h3><div className="recent-row">{recent.map(id=><button key={id} onClick={()=>open(id)}>{catalog[id-1].name}<ChevronRight size={13}/></button>)}</div></section>}
      <section className="module-head"><h2>DOMAINES TECHNOLOGIQUES</h2><span>{filtered.length} MODULES</span></section>
      <div className="module-grid">{filtered.map(d=>{const I=iconMap[d.icon]; const on=enabled.includes(d.id); return <article className={'module '+(!on?'disabled':'')} key={d.id}><div className="module-top"><div className="module-icon"><I size={19}/></div><button className={'star '+(favorites.includes(d.id)?'chosen':'')} onClick={()=>toggle(favorites,setFavorites,d.id)} aria-label="Favori"><Star size={15} fill={favorites.includes(d.id)?'currentColor':'none'}/></button></div><h3>{d.name}</h3><p>{d.desc}</p><div className="module-bottom"><span className={on?'status':'status off'}>{on?'● ACTIF':'○ INACTIF'}</span><div><button className="tiny" onClick={()=>toggle(enabled,setEnabled,d.id)} title="Activer/désactiver"><Power size={14}/></button><button className="open" disabled={!on} onClick={()=>open(d.id)}>OUVRIR <ChevronRight size={13}/></button></div></div><label className="select-line"><input type="checkbox" checked={selected.includes(d.id)} onChange={()=>toggle(selected,setSelected,d.id)}/> Sélectionner</label></article>})}</div>
      <div className="bulk"><span>{selected.length} sélectionné(s)</span><button onClick={()=>setSelected(catalog.map(d=>d.id))}>Tout sélectionner</button><button onClick={()=>setSelected([])}>Tout désélectionner</button></div>
    </main> : <main className="workspace">
      <button className="back" onClick={()=>setActive(null)}><ArrowLeft size={16}/> RETOUR AU TABLEAU DE BORD</button>
      <div className="workspace-title"><div className="module-icon large">{Icon&&<Icon size={25}/>}</div><div><div className="eyebrow">ESPACE DE TRAVAIL / MODULE {String(active).padStart(2,'0')}</div><h1>{current?.name}</h1><p>{current?.desc}</p></div></div>
      <div className="workspace-grid"><section className="panel"><h3>SOUS-MODULES</h3>{['Vue d’ensemble','Outils et fonctions','Documentation','Historique'].map((x,i)=><button className="submodule" key={x} onClick={()=>setMessage(x+' sélectionné')}>{x}<ChevronRight size={15}/></button>)}<p className="muted">Les fonctions spécialisées de ce domaine sont en cours d’intégration.</p></section>
      <section className="panel"><h3>OUTIL SCIENTIFIQUE · CALCULATRICE</h3><p className="muted">Calcul arithmétique local. Pas d’exécution de commandes système.</p><input className="calc-input" value={calc} onChange={e=>setCalc(e.target.value)} aria-label="Expression"/><button className="primary" onClick={()=>{try{setCalcResult(safeCalc(calc));}catch(e){setCalcResult((e as Error).message)}}}>CALCULER</button><div className="result"><small>RÉSULTAT</small><b>{calcResult}</b></div><div className="notice">⚠ Vérifiez les unités et les hypothèses avant toute application réelle.</div></section></div>
      <section className="panel history"><h3>HISTORIQUE DU MODULE</h3><p className="muted">{message||'Aucune opération enregistrée dans cette session.'}</p></section>
    </main>}
    <footer><span>© 2026 MOCORX PRO</span><span>THINK. DESIGN. BUILD. INNOVATE.</span><span>20 DOMAINES · MVP 0.1</span></footer>
    <button className="assistant-fab" onClick={()=>setAssistant(true)}><Sparkles size={17}/> <span>ASSISTANT IA</span></button>
    {assistant&&<div className="modal-backdrop" onClick={()=>setAssistant(false)}><section className="assistant-modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><div><Sparkles size={18}/> <b>ASSISTANT MOCORX</b></div><button onClick={()=>setAssistant(false)}><X size={18}/></button></div><p className="muted">Interface prête à connecter à un véritable moteur IA. Aucun modèle distant n’est connecté dans cette version.</p><label>NIVEAU D’EXPLICATION</label><select value={level} onChange={e=>setLevel(e.target.value)}>{['Débutant','Intermédiaire','Professionnel','Expert'].map(x=><option>{x}</option>)}</select><div className="notice">Mode démonstration : les réponses IA ne sont pas simulées. Connectez un fournisseur côté backend pour activer la conversation.</div><div className="chat-input"><input placeholder="Votre question (connexion IA requise)" disabled/><button disabled><Send size={16}/></button></div></section></div>}
  </div>
}
