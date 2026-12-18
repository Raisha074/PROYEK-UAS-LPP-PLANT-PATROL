const fs=require('fs/promises'),path=require('path');
exports.exportReport=async(sh,events,player)=>{
  const f=path.join(__dirname,'..','reports',`shift-${sh.id}.json`);
  await fs.writeFile(f,JSON.stringify({player:player.name,shift:sh.toJSON(),events},null,2));return f;
};
