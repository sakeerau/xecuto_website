import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import dotenv from 'dotenv'
import multer from 'multer'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
dotenv.config()
const app=express(), PORT=process.env.PORT||5000
const dir=process.env.UPLOAD_DIR||'/var/data/xecuto-assets'
fs.mkdirSync(dir,{recursive:true})
const slots=['brand_logo','hero_character','approach_observe','approach_identify','approach_analyze','approach_plan','approach_organise','approach_execute','approach_align','approach_systems','approach_growth','approach_results','approach_partner']
const types={'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp','image/svg+xml':'.svg'}
const origins=(process.env.CLIENT_ORIGIN||'http://localhost:5173,https://xecuto-web.onrender.com,https://xecuto.com,https://www.xecuto.com').split(',').map(x=>x.trim())
app.use(helmet({crossOriginResourcePolicy:{policy:'cross-origin'}}))
app.use(cors({origin(o,cb){if(!o||origins.includes(o))return cb(null,true);cb(new Error('Origin not allowed'))}}))
app.use(express.json({limit:'20kb'}))
app.use('/uploads',express.static(dir,{maxAge:'1h'}))
function auth(req,res,next){const expected=process.env.XECUTO_ADMIN_PASSWORD||'', got=(req.headers.authorization||'').replace(/^Bearer\\s+/i,'');const a=Buffer.from(got),b=Buffer.from(expected);if(!expected||a.length!==b.length||!crypto.timingSafeEqual(a,b))return res.status(401).json({error:'Admin password is invalid or not configured.'});next()}
function getAssets(){const out={};for(const slot of slots){const name=Object.keys(types).map(t=>slot+types[t]).find(n=>fs.existsSync(path.join(dir,n)));if(name)out[slot]={url:'/uploads/'+name,updatedAt:fs.statSync(path.join(dir,name)).mtimeMs}}return out}
const storage=multer.diskStorage({destination:(_r,_f,cb)=>cb(null,dir),filename:(req,file,cb)=>cb(null,req.body.slot+path.extname(file.originalname).toLowerCase())})
const upload=multer({storage,limits:{fileSize:10*1024*1024},fileFilter:(_r,f,cb)=>cb(null,!!types[f.mimetype])})
app.get('/api/health',(_r,res)=>res.json({status:'ok',service:'XECUTO API'}))
app.post('/api/admin/login',(req,res)=>{const a=Buffer.from(String(req.body?.password||'')),b=Buffer.from(process.env.XECUTO_ADMIN_PASSWORD||'');if(!b.length||a.length!==b.length||!crypto.timingSafeEqual(a,b))return res.status(401).json({error:'Incorrect password or admin access is not configured.'});res.json({token:b.toString()})})
app.get('/api/admin/assets',auth,(_r,res)=>res.json({assets:getAssets()}))
app.get('/api/assets',(_r,res)=>res.json({assets:getAssets()}))
app.post('/api/admin/upload',auth,(req,res)=>upload.single('image')(req,res,err=>{if(err)return res.status(400).json({error:err.code==='LIMIT_FILE_SIZE'?'Image exceeds 10 MB.':'Use JPG, PNG, WebP or SVG.'});const slot=req.body?.slot;if(!slots.includes(slot)){if(req.file)fs.unlinkSync(req.file.path);return res.status(400).json({error:'Unknown image slot.'})}if(!req.file)return res.status(400).json({error:'Choose an image first.'});for(const ext of Object.values(types)){const old=path.join(dir,slot+ext);if(old!==req.file.path&&fs.existsSync(old))fs.unlinkSync(old)}res.json({success:true,asset:{url:'/uploads/'+req.file.filename,updatedAt:Date.now()}})}))
app.post('/api/contact',(req,res)=>{const {name,email,message}=req.body||{};if(!name?.trim()||!email?.trim()||!message?.trim())return res.status(400).json({error:'Name, email and message are required.'});if(!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email))return res.status(400).json({error:'Please provide a valid email address.'});console.log('XECUTO contact enquiry:',{name:name.trim(),email:email.trim(),message:message.trim(),receivedAt:new Date().toISOString()});res.status(201).json({success:true,message:'Enquiry received.'})})
app.listen(PORT,'0.0.0.0',()=>console.log('XECUTO API listening on '+PORT))
