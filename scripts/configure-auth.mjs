import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {spawnSync} from 'node:child_process';import dotenv from 'dotenv';
const credentials=fs.existsSync('.env.credentials')?dotenv.parse(fs.readFileSync('.env.credentials')):{};
if(credentials.SMTP_PASS)credentials.SMTP_PASS=credentials.SMTP_PASS.replace(/\s/g,'');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'future-academy-auth-'));fs.mkdirSync(root+'/supabase/templates',{recursive:true});
let config=`project_id = "future-academy-auth"
[auth]
site_url = "https://future-academy-six.vercel.app"
additional_redirect_urls = ["https://future-academy-six.vercel.app/", "https://future-academy-six.vercel.app/redefinir-senha", "http://localhost:5173/", "http://localhost:5173/redefinir-senha", "http://127.0.0.1:5173/", "http://127.0.0.1:5173/redefinir-senha"]
enable_signup = true
minimum_password_length = 10
[auth.email]
enabled = true
enable_confirmations = true
`;
for(const [name,subject]of Object.entries({confirmation:'Confirme seu e-mail · Future Academy',recovery:'Redefina sua senha · Future Academy',magic_link:'Seu acesso · Future Academy',email_change:'Confirme seu novo e-mail · Future Academy'})){
 fs.copyFileSync('supabase/templates/'+name+'.html',root+'/supabase/templates/'+name+'.html');
 config+=`\n[auth.email.template.${name}]\nsubject = ${JSON.stringify(subject)}\ncontent_path = "./supabase/templates/${name}.html"\n`;
}
if(credentials.SMTP_PASS){for(const k of ['SMTP_HOST','SMTP_PORT','SMTP_USER','SMTP_SENDER_EMAIL'])if(!credentials[k])throw Error('Configure '+k+' in .env.credentials');
 config+=`\n[auth.email.smtp]\nenabled = true\nhost = ${JSON.stringify(credentials.SMTP_HOST)}\nport = ${Number(credentials.SMTP_PORT)}\nuser = "env(SMTP_USER)"\npass = "env(SMTP_PASS)"\nadmin_email = ${JSON.stringify(credentials.SMTP_SENDER_EMAIL)}\nsender_name = ${JSON.stringify(credentials.SMTP_SENDER_NAME||'Future Academy')}\n`;
}
// `config push` replaces the remote auth config: a provider left out (or written
// as enabled = false) is switched off in production. Refuse to push without both.
const socialProviders=['google','facebook'];
const missingProviders=socialProviders.filter(p=>!credentials[p.toUpperCase()+'_CLIENT_ID']||!credentials[p.toUpperCase()+'_CLIENT_SECRET']);
if(missingProviders.length)throw Error('Configure '+missingProviders.map(p=>p.toUpperCase()+'_CLIENT_ID/'+p.toUpperCase()+'_CLIENT_SECRET').join(', ')+' in .env.credentials; pushing without them would disable that login in Supabase.');
for(const provider of socialProviders){const prefix=provider.toUpperCase();config+=`\n[auth.external.${provider}]\nenabled = true\nclient_id = "env(${prefix}_CLIENT_ID)"\nsecret = "env(${prefix}_CLIENT_SECRET)"\nredirect_uri = "https://unjaamgdenspepspxzle.supabase.co/auth/v1/callback"\n`;}
fs.writeFileSync(root+'/supabase/config.toml',config);
try{const result=spawnSync('node_modules/.bin/supabase',['config','push','--remote=unjaamgdenspepspxzle','--workdir',root,'--yes'],{encoding:'utf8',env:{...process.env,...credentials}});
 if(result.status!==0){let out=result.stderr+'\n'+result.stdout;for(const [k,v]of Object.entries(credentials))if(v&&/PASS|SECRET/.test(k))out=out.replaceAll(v,'[hidden]');console.log(out);process.exitCode=1;}
 else{console.log('Auth templates and redirect configuration applied.');console.log('SMTP:',credentials.SMTP_PASS?'configured':'waiting for app password');console.log('Social login: google and facebook enabled.');}
}finally{fs.rmSync(root,{recursive:true,force:true});}
