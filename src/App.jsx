import { useState, useEffect, useRef } from "react"

const BOOKS = [
  { id:1, title:"Dune", author:"Frank Herbert", year:1965, genre:"Sci-Fi", isbn:"9780441013593", desc:"On the desert planet Arrakis, young Paul Atreides inherits a destiny that will change the universe forever.", avg:4.2 },
  { id:2, title:"1984", author:"George Orwell", year:1949, genre:"Fiction", isbn:"9780451524935", desc:"In a totalitarian future, Winston Smith secretly rebels against Big Brother and the all-powerful Party.", avg:4.5 },
  { id:3, title:"Project Hail Mary", author:"Andy Weir", year:2021, genre:"Sci-Fi", isbn:"9780593135204", desc:"A lone astronaut wakes with no memory on a desperate mission to save Earth from extinction.", avg:4.7 },
  { id:4, title:"Circe", author:"Madeline Miller", year:2018, genre:"Fantasy", isbn:"9780316556347", desc:"The witch-goddess of Greek myth discovers her powers and carves out a life of her own.", avg:4.3 },
  { id:5, title:"Normal People", author:"Sally Rooney", year:2018, genre:"Literary", isbn:"9781984822185", desc:"A complex love story between two Irish teenagers navigating class, intimacy, and connection.", avg:3.9 },
  { id:6, title:"The Midnight Library", author:"Matt Haig", year:2020, genre:"Fiction", isbn:"9780525559474", desc:"A library between life and death holds every book of every life Nora Seed could have lived.", avg:4.0 },
  { id:7, title:"Sapiens", author:"Yuval Noah Harari", year:2011, genre:"Non-Fiction", isbn:"9780062316097", desc:"A provocative brief history of humankind from the Stone Age through the twenty-first century.", avg:4.4 },
  { id:8, title:"Piranesi", author:"Susanna Clarke", year:2020, genre:"Fantasy", isbn:"9781635575637", desc:"A mysterious man lives alone in a labyrinthine house with infinite halls and tidal waters.", avg:4.5 },
  { id:9, title:"The Name of the Wind", author:"Patrick Rothfuss", year:2007, genre:"Fantasy", isbn:"9780756404741", desc:"The legendary Kvothe recounts his rise from orphaned street rat to the world's most feared wizard.", avg:4.5 },
  { id:10, title:"Where the Crawdads Sing", author:"Delia Owens", year:2018, genre:"Fiction", isbn:"9780735224292", desc:"A girl raised alone in the wild NC marshes becomes the prime suspect in a local murder.", avg:4.5 },
  { id:11, title:"All the Light We Cannot See", author:"Anthony Doerr", year:2014, genre:"Historical", isbn:"9781476746586", desc:"Two young people's fates converge in occupied France during the last days of WWII.", avg:4.5 },
  { id:12, title:"Educated", author:"Tara Westover", year:2018, genre:"Non-Fiction", isbn:"9780399590504", desc:"A memoir of a woman who grew up in a survivalist family and fought to discover the world through education.", avg:4.5 },
  { id:13, title:"The Seven Husbands of Evelyn Hugo", author:"Taylor Jenkins Reid", year:2017, genre:"Fiction", isbn:"9781501139239", desc:"An aging Hollywood icon chooses an unknown journalist to reveal the scandalous truth of her dazzling life.", avg:4.6 },
  { id:14, title:"The Hitchhiker's Guide to the Galaxy", author:"Douglas Adams", year:1979, genre:"Sci-Fi", isbn:"9780345391803", desc:"Moments before Earth is demolished, Arthur Dent is swept into a madcap adventure across the universe.", avg:4.4 },
  { id:15, title:"Pachinko", author:"Min Jin Lee", year:2017, genre:"Literary", isbn:"9781455563920", desc:"A sweeping multigenerational saga following a Korean family across four generations in Japan.", avg:4.5 },
  { id:16, title:"Fourth Wing", author:"Rebecca Yarros", year:2023, genre:"Fantasy", isbn:"9781649374042", desc:"A young woman enters a war college where the students are bonded to deadly dragons.", avg:4.1 },
  { id:17, title:"Klara and the Sun", author:"Kazuo Ishiguro", year:2021, genre:"Literary", isbn:"9780593311295", desc:"An Artificial Friend watches the human world from a store window, learning what it means to love.", avg:3.8 },
  { id:18, title:"The Great Gatsby", author:"F. Scott Fitzgerald", year:1925, genre:"Literary", isbn:"9780743273565", desc:"Jay Gatsby throws lavish parties in pursuit of a lost love in the glittering Jazz Age.", avg:3.9 },
  { id:19, title:"Atomic Habits", author:"James Clear", year:2018, genre:"Non-Fiction", isbn:"9780735211292", desc:"A proven framework for building good habits and breaking bad ones through tiny daily changes.", avg:4.4 },
  { id:20, title:"The Remains of the Day", author:"Kazuo Ishiguro", year:1989, genre:"Literary", isbn:"9780679731726", desc:"An English butler's dignified road trip becomes a meditation on regret, loyalty, and a life unlived.", avg:4.3 },
]

const GENRES = ["All","Fiction","Sci-Fi","Fantasy","Literary","Historical","Non-Fiction"]
const S = { read:"Read", reading:"Reading", want:"Want to read" }
const cover = isbn => `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg`
// Recommendations need an API key, which can't live in a static site. Point
// VITE_RECS_URL at a small backend that takes {prompt} and returns {text};
// without it the AI picks button stays hidden.
const RECS_URL = import.meta.env.VITE_RECS_URL || ""

const C = {
  bg:"#0f0d0a", surf:"#181410", card:"#211c14", border:"#3a3020",
  text:"#ede3d0", muted:"#8a7a65", accent:"#cf8e40", accentDim:"#a06a28",
}

function Stars({ val, onRate, size=15 }) {
  const [hov, setHov] = useState(null)
  const v = hov ?? val ?? 0
  return (
    <span style={{display:"flex",gap:1}} onMouseLeave={()=>setHov(null)}>
      {[1,2,3,4,5].map(n=>(
        <span key={n} style={{position:"relative",fontSize:size,lineHeight:1,cursor:onRate?"pointer":"default"}}
          onMouseMove={e=>{if(!onRate)return;const r=e.currentTarget.getBoundingClientRect();setHov((e.clientX-r.left)<r.width/2?n-0.5:n)}}
          onClick={()=>onRate&&onRate(hov)}>
          <span style={{color:"#3a3020"}}>★</span>
          <span style={{position:"absolute",left:0,top:0,overflow:"hidden",width:v>=n?"100%":v>=n-0.5?"50%":"0%",color:C.accent,whiteSpace:"nowrap"}}>★</span>
        </span>
      ))}
    </span>
  )
}

function Cover({ isbn, title, h=160 }) {
  const [err, setErr] = useState(false)
  if (err) return <div style={{height:h,display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,flexDirection:"column",gap:6,padding:8,textAlign:"center"}}>
    <span>📖</span>
    <span style={{fontSize:10,color:C.muted,lineHeight:1.3}}>{title}</span>
  </div>
  return <img src={cover(isbn)} alt={title} onError={()=>setErr(true)} style={{width:"100%",height:h,objectFit:"cover",display:"block"}}/>
}

function BookCard({ book, entry, onClick }) {
  const badge = { read:"#2d4a2d", reading:"#1e3550", want:"#4a3820" }
  const badgeText = { read:"#6ec46e", reading:"#7eb4e4", want:"#cfaa6e" }
  return (
    <div onClick={()=>onClick(book)} style={{cursor:"pointer"}}
      onMouseEnter={e=>e.currentTarget.querySelector(".card-inner").style.transform="scale(1.04)"}
      onMouseLeave={e=>e.currentTarget.querySelector(".card-inner").style.transform="scale(1)"}>
      <div className="card-inner" style={{borderRadius:6,overflow:"hidden",background:C.card,border:`1px solid ${C.border}`,transition:"transform 0.15s",position:"relative"}}>
        <Cover isbn={book.isbn} title={book.title} h={155} />
        {entry?.status && <div style={{position:"absolute",bottom:4,left:4,background:badge[entry.status],color:badgeText[entry.status],fontSize:9,padding:"2px 6px",borderRadius:10,fontWeight:600,textTransform:"uppercase",letterSpacing:0.5}}>{S[entry.status]}</div>}
        {entry?.rating && <div style={{position:"absolute",top:4,right:4,background:"rgba(0,0,0,0.8)",color:C.accent,fontSize:10,padding:"2px 6px",borderRadius:4,fontWeight:700}}>★{entry.rating}</div>}
      </div>
      <div style={{marginTop:6}}>
        <div style={{fontSize:11,color:C.text,fontWeight:600,lineHeight:1.3,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{book.title}</div>
        <div style={{fontSize:10,color:C.muted,marginTop:1}}>{book.author}</div>
      </div>
    </div>
  )
}

function Modal({ book, entry, onClose, onSave }) {
  const [status, setStatus] = useState(entry?.status||null)
  const [rating, setRating] = useState(entry?.rating||null)
  const [review, setReview] = useState(entry?.review||"")
  const ta = useRef()

  return (
    <div onClick={e=>e.target===e.currentTarget&&onClose()} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.88)",zIndex:999,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
      <div style={{background:C.surf,border:`1px solid ${C.border}`,borderRadius:14,maxWidth:600,width:"100%",maxHeight:"90vh",overflowY:"auto",padding:24}}>
        <div style={{display:"flex",gap:18,marginBottom:20}}>
          <div style={{width:110,flexShrink:0,borderRadius:8,overflow:"hidden",background:C.card}}>
            <Cover isbn={book.isbn} title={book.title} h={165} />
          </div>
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:20,fontWeight:700,color:C.text,lineHeight:1.2,marginBottom:4}}>{book.title}</div>
            <div style={{color:C.accent,fontSize:13,marginBottom:2}}>{book.author}</div>
            <div style={{color:C.muted,fontSize:11,marginBottom:10}}>{book.year} · {book.genre}</div>
            <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:10}}>
              <Stars val={book.avg} size={12}/><span style={{color:C.muted,fontSize:11}}>{book.avg} community avg</span>
            </div>
            <p style={{color:"#c4b89a",fontSize:12,lineHeight:1.7,margin:0}}>{book.desc}</p>
          </div>
        </div>

        <div style={{borderTop:`1px solid ${C.border}`,paddingTop:18}}>
          <div style={{marginBottom:14}}>
            <Label>Your rating</Label>
            <div style={{display:"flex",alignItems:"center",gap:8,marginTop:4}}>
              <Stars val={rating} onRate={setRating} size={26}/>
              {rating&&<span style={{color:C.accent,fontSize:13,fontWeight:600}}>{rating} / 5</span>}
            </div>
          </div>

          <div style={{marginBottom:14}}>
            <Label>Reading status</Label>
            <div style={{display:"flex",gap:6,marginTop:6,flexWrap:"wrap"}}>
              {Object.entries(S).map(([k,v])=>(
                <button key={k} onClick={()=>setStatus(k===status?null:k)} style={{
                  background:status===k?C.accent:"transparent",color:status===k?C.bg:C.muted,
                  border:`1px solid ${status===k?C.accent:C.border}`,borderRadius:20,
                  padding:"4px 14px",fontSize:11,cursor:"pointer",fontFamily:"inherit",transition:"all 0.12s"
                }}>{v}</button>
              ))}
            </div>
          </div>

          <div style={{marginBottom:18}}>
            <Label>Review</Label>
            <textarea ref={ta} value={review} onChange={e=>setReview(e.target.value)} rows={3}
              placeholder="Write your thoughts…"
              style={{width:"100%",marginTop:6,background:C.bg,border:`1px solid ${C.border}`,borderRadius:8,color:C.text,fontSize:12,padding:"8px 10px",resize:"vertical",fontFamily:"inherit",boxSizing:"border-box",lineHeight:1.6}}/>
          </div>

          <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
            <Btn ghost onClick={onClose}>Cancel</Btn>
            <Btn onClick={()=>onSave(book.id,{status,rating,review,added:entry?.added||new Date().toISOString()})}>Save to library</Btn>
          </div>
        </div>
      </div>
    </div>
  )
}

const Label = ({children})=><div style={{fontSize:10,color:C.muted,textTransform:"uppercase",letterSpacing:1.2,fontWeight:600}}>{children}</div>
const Btn = ({children,onClick,ghost})=><button onClick={onClick} style={{background:ghost?"transparent":C.accent,color:ghost?C.muted:C.bg,border:`1px solid ${ghost?C.border:C.accent}`,borderRadius:8,padding:"7px 18px",cursor:"pointer",fontSize:12,fontWeight:ghost?400:600,fontFamily:"inherit",transition:"opacity 0.12s"}} onMouseEnter={e=>e.currentTarget.style.opacity="0.8"} onMouseLeave={e=>e.currentTarget.style.opacity="1"}>{children}</button>

function Home({ library, onBook }) {
  const recent = BOOKS.filter(b=>library[b.id]).slice(0,6)
  const trending = BOOKS.slice(2,8)
  const feat = BOOKS[2]
  const [coverErr, setCoverErr] = useState(false)
  return (
    <div>
      <div style={{display:"flex",gap:18,background:C.surf,borderRadius:12,padding:20,marginBottom:28,border:`1px solid ${C.border}`,alignItems:"center"}}>
        <div style={{width:70,flexShrink:0,borderRadius:6,overflow:"hidden",background:C.card}}>
          {!coverErr?<img src={cover(feat.isbn)} alt="" onError={()=>setCoverErr(true)} style={{width:"100%",display:"block"}}/>
          :<div style={{aspectRatio:"2/3",display:"flex",alignItems:"center",justifyContent:"center",fontSize:24}}>📖</div>}
        </div>
        <div>
          <div style={{fontSize:9,color:C.accent,textTransform:"uppercase",letterSpacing:2,marginBottom:5}}>Featured</div>
          <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:18,fontWeight:700,color:C.text,lineHeight:1.2,marginBottom:3}}>{feat.title}</div>
          <div style={{fontSize:11,color:C.muted,marginBottom:10}}>by {feat.author}</div>
          <Btn onClick={()=>onBook(feat)}>Add to shelf</Btn>
        </div>
      </div>

      {recent.length>0&&(
        <Section title="Your recent reads">
          <Grid cols={6}>{recent.map(b=><BookCard key={b.id} book={b} entry={library[b.id]} onClick={onBook}/>)}</Grid>
        </Section>
      )}
      <Section title="Trending this week">
        <Grid cols={6}>{trending.map(b=><BookCard key={b.id} book={b} entry={library[b.id]} onClick={onBook}/>)}</Grid>
      </Section>
    </div>
  )
}

const Section = ({title,children})=><div style={{marginBottom:28}}>
  <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:15,fontWeight:700,color:C.text,marginBottom:14,borderBottom:`1px solid ${C.border}`,paddingBottom:8}}>{title}</div>
  {children}
</div>
const Grid = ({cols=5,children})=><div style={{display:"grid",gridTemplateColumns:`repeat(${cols},1fr)`,gap:14}}>{children}</div>

function Discover({ library, onBook }) {
  const [q, setQ] = useState("")
  const [genre, setGenre] = useState("All")
  const books = BOOKS.filter(b=>{
    const mq = !q||b.title.toLowerCase().includes(q.toLowerCase())||b.author.toLowerCase().includes(q.toLowerCase())
    const mg = genre==="All"||b.genre===genre
    return mq&&mg
  })
  return (
    <div>
      <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search books or authors…"
        style={{width:"100%",background:C.surf,border:`1px solid ${C.border}`,borderRadius:8,color:C.text,padding:"8px 14px",fontSize:13,fontFamily:"inherit",marginBottom:14,boxSizing:"border-box"}}/>
      <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:20}}>
        {GENRES.map(g=>(
          <button key={g} onClick={()=>setGenre(g)} style={{
            background:genre===g?C.accent:"transparent",color:genre===g?C.bg:C.muted,
            border:`1px solid ${genre===g?C.accent:C.border}`,borderRadius:20,
            padding:"4px 12px",fontSize:11,cursor:"pointer",fontFamily:"inherit"
          }}>{g}</button>
        ))}
      </div>
      {books.length>0
        ?<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(105px,1fr))",gap:14}}>
          {books.map(b=><BookCard key={b.id} book={b} entry={library[b.id]} onClick={onBook}/>)}
        </div>
        :<div style={{textAlign:"center",color:C.muted,padding:48}}>No books found.</div>
      }
    </div>
  )
}

function MyShelf({ library, onBook }) {
  const [tab, setTab] = useState("read")
  const tabs=[["read","Read"],["reading","Currently Reading"],["want","Want to Read"]]
  const books = BOOKS.filter(b=>library[b.id]?.status===tab)
  const readCount = BOOKS.filter(b=>library[b.id]?.status==="read").length
  const rated = BOOKS.filter(b=>library[b.id]?.rating).map(b=>library[b.id].rating)
  const avg = rated.length?(rated.reduce((a,b)=>a+b,0)/rated.length).toFixed(1):"—"

  return (
    <div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:24}}>
        {[["📚",readCount,"Books read"],["⭐",avg,"Avg rating"],["📖",BOOKS.filter(b=>library[b.id]?.status==="reading").length,"Reading now"]].map(([icon,val,label])=>(
          <div key={label} style={{background:C.surf,borderRadius:10,padding:"14px 16px",border:`1px solid ${C.border}`,textAlign:"center"}}>
            <div style={{fontSize:18,marginBottom:4}}>{icon}</div>
            <div style={{fontSize:22,fontWeight:700,color:C.accent,marginBottom:2,fontFamily:"'Playfair Display',Georgia,serif"}}>{val}</div>
            <div style={{fontSize:11,color:C.muted}}>{label}</div>
          </div>
        ))}
      </div>
      <div style={{display:"flex",borderBottom:`1px solid ${C.border}`,marginBottom:18}}>
        {tabs.map(([k,v])=>(
          <button key={k} onClick={()=>setTab(k)} style={{
            background:"transparent",border:"none",color:tab===k?C.accent:C.muted,
            padding:"8px 16px",cursor:"pointer",fontSize:12,fontFamily:"inherit",
            borderBottom:`2px solid ${tab===k?C.accent:"transparent"}`,marginBottom:-1,transition:"all 0.12s"
          }}>{v} ({BOOKS.filter(b=>library[b.id]?.status===k).length})</button>
        ))}
      </div>
      {books.length>0
        ?<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(105px,1fr))",gap:14}}>
          {books.map(b=><BookCard key={b.id} book={b} entry={library[b.id]} onClick={onBook}/>)}
        </div>
        :<div style={{textAlign:"center",padding:52,color:C.muted}}>
          <div style={{fontSize:36,marginBottom:10}}>📚</div>
          <div style={{fontSize:13}}>Nothing here yet.</div>
          <div style={{fontSize:11,marginTop:4}}>Head to Discover to find your next read.</div>
        </div>
      }
    </div>
  )
}

export default function App() {
  const [view, setView] = useState("home")
  const [library, setLibrary] = useState({})
  const [modal, setModal] = useState(null)
  const [aiRec, setAiRec] = useState("")
  const [aiLoad, setAiLoad] = useState(false)

  useEffect(()=>{
    (async()=>{
      try { const r=await window.storage.get("folio_lib"); if(r) setLibrary(JSON.parse(r.value)) } catch{}
    })()
  },[])

  const save = async(id, entry)=>{
    const next = {...library,[id]:entry}
    setLibrary(next)
    setModal(null)
    try { await window.storage.set("folio_lib",JSON.stringify(next)) } catch{}
  }

  const getAI = async()=>{
    setAiLoad(true); setAiRec("")
    const read = BOOKS.filter(b=>library[b.id]?.status==="read").map(b=>b.title)
    const prompt = read.length ? `I've read: ${read.join(", ")}. Recommend 3 books I'd love next. Be brief and specific.` : "Recommend 3 must-read books across different genres. Be brief."
    try {
      const res = await fetch(RECS_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt})})
      const d = await res.json()
      setAiRec(d.text||"")
    } catch { setAiRec("Couldn't load recommendations right now.") }
    setAiLoad(false)
  }

  const nav = [["home","Home"],["discover","Discover"],["shelf","My Shelf"]]

  return (
    <>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&display=swap');*{margin:0;padding:0;box-sizing:border-box}input,textarea{outline:none}input:focus,textarea:focus{border-color:#cf8e40!important}::-webkit-scrollbar{width:4px}::-webkit-scrollbar-thumb{background:#3a3020;border-radius:2px}`}</style>
      <div style={{background:C.bg,minHeight:"100vh",color:C.text,fontFamily:"Georgia,serif"}}>

        {/* Nav */}
        <div style={{background:C.surf,borderBottom:`1px solid ${C.border}`,padding:"0 20px",display:"flex",alignItems:"center",justifyContent:"space-between",height:52,position:"sticky",top:0,zIndex:100}}>
          <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:18,fontWeight:700,color:C.accent,letterSpacing:-0.5}}>folio</div>
          <div style={{display:"flex",gap:2}}>
            {nav.map(([k,v])=>(
              <button key={k} onClick={()=>setView(k)} style={{background:view===k?"#2a2118":"transparent",border:"none",color:view===k?C.accent:C.muted,padding:"5px 14px",borderRadius:6,cursor:"pointer",fontSize:12,fontFamily:"inherit",fontWeight:view===k?600:400}}>
                {v}
              </button>
            ))}
          </div>
          {RECS_URL?<button onClick={getAI} disabled={aiLoad} style={{background:"transparent",border:`1px solid ${C.border}`,color:aiLoad?C.muted:C.accent,borderRadius:20,padding:"4px 12px",fontSize:11,cursor:"pointer",fontFamily:"inherit"}}>
            {aiLoad?"thinking…":"✦ AI picks"}
          </button>:<span style={{width:70}}/>}
        </div>

        {/* AI banner */}
        {aiRec&&(
          <div style={{background:"#1a1408",borderBottom:`1px solid ${C.border}`,padding:"12px 20px",position:"relative"}}>
            <div style={{fontSize:9,color:C.accent,textTransform:"uppercase",letterSpacing:2,marginBottom:6}}>✦ AI recommendations</div>
            <div style={{fontSize:12,color:"#c4b89a",lineHeight:1.8,whiteSpace:"pre-wrap"}}>{aiRec}</div>
            <button onClick={()=>setAiRec("")} style={{position:"absolute",top:12,right:16,background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:18,lineHeight:1}}>×</button>
          </div>
        )}

        {/* Content */}
        <div style={{maxWidth:820,margin:"0 auto",padding:"24px 20px"}}>
          {view==="home"&&<Home library={library} onBook={setModal}/>}
          {view==="discover"&&<Discover library={library} onBook={setModal}/>}
          {view==="shelf"&&<MyShelf library={library} onBook={setModal}/>}
        </div>
      </div>

      {modal&&<Modal book={modal} entry={library[modal.id]} onClose={()=>setModal(null)} onSave={save}/>}
    </>
  )
}
