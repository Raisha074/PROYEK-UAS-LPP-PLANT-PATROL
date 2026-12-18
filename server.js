const express=require('express'),layouts=require('express-ejs-layouts'),path=require('path'),fs=require('fs/promises');
const {sequelize}=require('./models'),app=express(),pad=n=>String(n).padStart(2,'0');
app.set('view engine','ejs');app.set('layout','layouts/main');app.set('layout extractScripts',true);
app.locals.bg='night';app.locals.fmt=s=>pad(s/60|0)+':'+pad(s%60);
app.use(layouts);app.use(express.urlencoded({extended:false}));app.use(express.json());
app.use(express.static(path.join(__dirname,'public')));
app.use('/',require('./routes'));
app.use((e,q,s,n)=>{console.error(e);s.status(500).send('Terjadi kesalahan server')});
fs.mkdir('reports',{recursive:true}).then(()=>sequelize.sync()).then(()=>app.listen(process.env.PORT||3000,()=>console.log('Plant Patrol: http://localhost:'+(process.env.PORT||3000))));
