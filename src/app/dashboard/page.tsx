import {redirect} from 'next/navigation'
import {createClient} from '@/lib/supabase/server'
import {logout} from '../auth/actions'
import Link from 'next/link'

async function account(){
 const db=await createClient()
 const {data:{user}}=await db.auth.getUser()
 if(!user?.email_confirmed_at) redirect('/auth')
 const {data:p}=await db.from('gm_profiles').select('*').eq('id',user.id).single()
 if(!p) redirect('/auth?error=Profile+unavailable')
 return {db,p}
}
async function save(f:FormData){
 'use server'
 const {db,p}=await account()
 const zip=String(f.get('zip'))
 const {error}=p.role==='contractor'?await db.from('gm_profiles').update({zip}).eq('id',p.id):await db.from('gm_requests').insert({zip,stories:Number(f.get('stories'))})
 redirect('/dashboard?result='+(error?error.code==='23505'?'duplicate':'failed':'saved'))
}
export default async function Page({searchParams}:{searchParams:Promise<{result?:string}>}){
 const {p,db}=await account()
 const owner=p.role==='owner',pro=p.role==='contractor'
 const {data:rows,error}=await db.from('gm_requests').select('*').order('created_at',{ascending:false}).limit(500)
 if(error||!rows)throw Error('Request lookup failed')
 const {data:pros}=owner?await db.from('gm_profiles').select('id,full_name,zip,approved').eq('role','contractor'):{data:[]}
 const days=Array.from({length:7},(_,i)=>new Date(Date.now()-(6-i)*86400000).toISOString().slice(0,10))
 const counts=days.map(d=>rows.filter(r=>r.created_at.startsWith(d)).length)
 const result=(await searchParams).result
 return <div className="app"><aside className="sidebar"><Link className="brand" href="/">guttermade</Link><span className="side-label">{p.role}</span><a className="side-link active" href="#overview">Overview</a><a className="side-link" href="#records">{pro?'Service area':'Waitlist'}</a>{owner&&<a className="side-link" href="#network">Contractors</a>}</aside>
 <main className="main" id="overview"><header className="topbar"><strong>guttermade / {p.role}</strong><form action={logout}><button>Sign out ↗</button></form></header>
 <div className="content"><section className="welcome"><div><h1>{owner?'Operations':pro?'Your service area':'Your cleanings'}</h1><p>Welcome, {p.full_name}. {pro?'Applications are reviewed before jobs open.':'Waitlist only · No payment collected'}</p></div></section>
 {result&&<p role="status" className="panel">{result==='saved'?'Saved successfully.':result==='duplicate'?'Already on the list.':'Could not save. Check your ZIP and try again.'}</p>}
 {!pro&&<><section className="metrics">{Object.entries({'Requests':rows.length,'ZIP codes':new Set(rows.map(r=>r.zip)).size,'One story':rows.filter(r=>r.stories===1).length,'Two stories':rows.filter(r=>r.stories===2).length}).map(([k,v])=><article key={k} className="metric"><span className="metric-top">{k}</span><b className="metric-value">{v}</b></article>)}</section>
 <article className="panel"><h2>Requests by day</h2><small>Last seven days · UTC · Based on latest 500 requests</small><div className="chart">{days.map((d,i)=><div key={d}>{counts[i]}<div className="bar" style={{height:140*counts[i]/Math.max(1,...counts)}}/>{d.slice(5)}</div>)}</div></article></>}
 <section className="dashboard-grid" id="records">
 {!owner&&<form action={save} className="panel"><h2>{pro?'Primary ZIP':'Join the waitlist'}</h2><label className="field">US ZIP code<input required className="input" defaultValue={p.zip||''} name="zip" pattern="[0-9]{5}" inputMode="numeric"/></label>{!pro&&<select className="input" aria-label="Home height" name="stories"><option value="1">Single story · $199</option><option value="2">Two stories · $249</option></select>}<br/><br/><button className="btn btn-dark">{pro?'Save area':'Join waitlist'}</button></form>}
 <article className="panel"><h2>{pro?'Application':'Recent requests'}</h2>{pro?<p>{p.zip||'No ZIP saved'} · {p.approved?'Approved':'Pending review'}</p>:rows.length?rows.map(r=><div key={r.id} className="job">{r.zip} · {r.stories===1?'$199':'$249'}<span className="tag">{r.created_at.slice(0,10)}</span></div>):<p className="empty">No requests yet.</p>}</article>
 {owner&&<article id="network" className="panel"><h2>Contractors</h2>{pros?.length?pros.map(c=><div className="job" key={c.id}>{c.full_name} · {c.zip}<small>{c.approved?'Approved':'Pending'}</small></div>):'No applications yet.'}</article>}</section></div></main></div>
}
