#include "Seq.h"
#include "Voice.h"
#include "Space.h"
#include <cstdio>
#include <memory>
#include <set>
#include <map>
#include <chrono>
#include <cstring>
#include <string>
using std::vector;
static int bad=0; static void ok(bool c,const char*n,const std::string&d=""){printf("%s %s %s\n",c?"ok ":"NO ",n,d.c_str());if(!c)bad++;}
static const double SR=48000;
struct Hit{int v;double b;double vel;double lk[6];};
struct Rig{
 vector<float> dat=vector<float>(16384,0),par=vector<float>(32,0),st=vector<float>(128,0);
 std::unique_ptr<Seq> s=std::make_unique<Seq>();double bpm=93.5;double pos=0,loS=0,loL=0;long n=0;bool warm=false;
 Rig(){s->bind_dat({dat.data(),16384,1});s->bind_par({par.data(),32,1});s->bind_st({st.data(),128,1});s->prepare(SR);}
 void put(int ab,int v,int i,double vel=.8,double prob=1,double rat=1){float*q=&dat[((ab*8+v)*64+i)*16];q[0]=1;q[1]=(float)vel;q[2]=(float)prob;q[3]=(float)rat;}
 vector<Hit> run(double sec,bool play=true){vector<Hit> h;if(!warm){warm=true;s->set(Seq::p_play,0);s->set(Seq::p_bt,pos);double i0[1]={pos-std::floor(pos)},o0[10];for(int k=0;k<64;k++)s->tick(i0,o0);}long N=(long)(sec*SR);double inc=bpm/60/SR;s->set(Seq::p_play,play);
  for(long k=0;k<N;k++,n++){if(n%64==0)s->set(Seq::p_bt,std::max(0.0,pos-(n%128?0.002:0.004)*bpm/60)); // posizione dell'host in ritardo
   double in[1]={pos-std::floor(pos)},o[10];s->tick(in,o);for(int v=0;v<8;v++)if(o[v]>0){Hit x{v,o[8],o[v],{}};for(int j=0;j<6;j++)x.lk[j]=st[16+v*8+j];h.push_back(x);}
   if(play){pos+=inc;if(loL>0&&pos>=loS+loL)pos-=loL;}}
  return h;}
};
static void fillAB(Rig&r){std::set<int> a={0,7,16,21,32,39,43},b={0,3,11,14,22,25,33,36,44};for(int v=0;v<8;v++){for(int i:a)r.put(0,v,(i+v*3)%48,.7);for(int i:b)r.put(1,v,(i+v*5)%48,.9);}}
static vector<std::pair<int,int>> keys(const vector<Hit>&h){vector<std::pair<int,int>> k;for(auto&x:h)k.push_back({x.v,(int)std::lround(x.b*4)});std::sort(k.begin(),k.end());return k;}
int main(){
 const double cyc=48/4*60/93.5; char t[200];
 {Rig r;fillAB(r);auto h=r.run(cyc*2-.01);double e=0;bool inA=true;for(auto&x:h){int k=(int)std::lround(x.b*4);e=std::max(e,std::fabs(x.b*4-k)/4*60/93.5*SR);if(r.dat[(x.v*64+k%48)*16]<.5)inA=false;}
  sprintf(t,"%zu colpi, scarto max %.1f campioni",h.size(),e);ok(h.size()==112&&inA&&e<=9,"Morph 0 = pattern A",t);
  Rig q;fillAB(q);q.s->set(Seq::p_mset,3);h=q.run(cyc-.01);bool inB=true;for(auto&x:h)if(q.dat[8192+(x.v*64+(int)std::lround(x.b*4)%48)*16]<.5)inB=false;ok(h.size()==72&&inB,"Morph 1 = pattern B",std::to_string(h.size()));}
 {vector<vector<std::pair<int,int>>> ks;for(int m=0;m<=10;m++){Rig r;fillAB(r);r.s->set(Seq::p_mset,m==10?3:2+m*.1);ks.push_back(keys(r.run(cyc-.01)));}
  // ogni colpo comune ad A e B c'e' sempre; ogni passo cambia una volta sola
  std::map<std::pair<int,int>,int> ch;for(int m=1;m<=10;m++){std::set<std::pair<int,int>> a(ks[m-1].begin(),ks[m-1].end()),b(ks[m].begin(),ks[m].end());for(auto&x:a)if(!b.count(x))ch[x]++;for(auto&x:b)if(!a.count(x))ch[x]++;}
  int mx=0;for(auto&c:ch)mx=std::max(mx,c.second);sprintf(t,"%zu passi cambiano, al massimo %d volta",ch.size(),mx);ok(mx==1&&ch.size()>60,"Morph: un passo alla volta",t);}
 {auto go=[&](double seed,double start,double sec){Rig r;fillAB(r);r.pos=start;r.s->set(Seq::p_mset,2.5);r.s->set(Seq::p_mut,.6);r.s->set(Seq::p_slk,.5);r.s->set(Seq::p_seed,seed);return r.run(sec);};
  auto a=go(5,0,cyc*4-.05),b=go(5,0,cyc*4-.05),c=go(6,0,cyc*4-.05),d=go(5,24,cyc*2-.05);ok(keys(a)==keys(b)&&a.size()==b.size(),"stesso seed = stesso risultato");ok(keys(a)!=keys(c),"seed diverso = risultato diverso");
  vector<Hit> a2;for(auto&x:a)if(x.b>=24.3)a2.push_back(x);vector<Hit> d2;for(auto&x:d)if(x.b>=24.3)d2.push_back(x);bool same=a2.size()==d2.size();for(size_t i=0;same&&i<a2.size();i++)same=a2[i].v==d2[i].v&&std::fabs(a2[i].b-d2[i].b)<.001&&std::fabs(a2[i].lk[0]-d2[i].lk[0])<1e-4;sprintf(t,"%zu e %zu colpi",a2.size(),d2.size());ok(same,"partire a meta' brano da' lo stesso ritmo",t);}
 {Rig r;fillAB(r);r.warm=true;r.s->set(Seq::p_play,1);auto h=r.run(1);int c=0;for(auto&x:h)if(x.v==0&&std::lround(x.b*4)==0)c++;ok(c==1,"audio e Play insieme: il passo 1 suona",std::to_string(c));}
 for(double stale:{0.0,.7,2.3}){Rig r;fillAB(r);auto&s=*r.s;double in[1]={stale-std::floor(stale)},o[10];std::map<int,int> c;auto tk=[&](double p){in[0]=p-std::floor(p);s.tick(in,o);for(int v=0;v<8;v++)if(o[v]>0)c[v*100+(int)std::lround(o[8]*4)]++;};s.set(Seq::p_bt,stale);for(int i=0;i<200;i++)tk(stale);s.set(Seq::p_play,1);for(int i=0;i<500;i++)tk(stale);double p=512*93.5/60/SR;s.set(Seq::p_bt,0);for(int i=0;i<30000;i++){tk(p);p+=93.5/60/SR;}sprintf(t,"posizione vecchia %.1f: Kick al passo 1 suona %d volta",stale,c[0]);ok(c[0]==1,"Play in anticipo sulla posizione",t);}
 {Rig r;fillAB(r);r.s->set(Seq::p_slk,1);auto h=r.run(cyc*6-.2);double e=0;for(auto&x:h)e=std::max(e,std::fabs(x.b*4-std::lround(x.b*4)));Rig q;fillAB(q);auto h0=q.run(cyc*6-.2);sprintf(t,"%zu colpi contro %zu, spostamento max %.2f passi",h.size(),h0.size(),e);ok(std::abs((int)h.size()-(int)h0.size())<=1&&e<.46&&e>.35,"Slack non perde ne' raddoppia colpi",t);}
 {Rig r;fillAB(r);r.s->set(Seq::p_run,1);r.s->set(Seq::p_bars,2);r.run(8*60/93.5*.5);double m=r.st[2];r.run(8*60/93.5*.6);double m1=r.st[2];sprintf(t,"a meta' %.3f, alla fine %.3f",m,m1);ok(std::fabs(m-.5)<.01&&m1==1,"Run arriva a B in 2 battute",t);
  Rig q;fillAB(q);q.s->set(Seq::p_run,1);q.s->set(Seq::p_bars,2);q.s->set(Seq::p_ping,1);q.run(12*60/93.5);sprintf(t,"%.3f",q.st[2]);ok(std::fabs(q.st[2]-.5)<.01&&q.st[5]==-1,"A <> B torna indietro",t);
  Rig z;fillAB(z);z.s->set(Seq::p_run,1);z.s->set(Seq::p_bars,6);z.s->set(Seq::p_mmd,1);auto h=z.run(cyc-.02);bool inA=h.size()==56;ok(inA,"modo Cycle: il primo ciclo resta A",std::to_string(h.size()));}
 {Rig r;fillAB(r);r.par[8+4]=1;r.s->set(Seq::p_bac,2);r.run(.0);auto h=r.run(2.5,false);double d0=0,d1=0;/*fermo: beats non avanza, conto i colpi*/sprintf(t,"%zu colpi in 2.5 s a trasporto fermo",h.size());ok(h.size()>25&&h.size()<80&&h[0].v==4,"Burst a trasporto fermo",t);
  Rig q;fillAB(q);q.run(1);q.par[8+4]=1;h=q.run(3);vector<double> b;for(auto&x:h)if(x.v==4)b.push_back(x.b);d0=b[1]-b[0];d1=b[b.size()-1]-b[b.size()-2];sprintf(t,"da %.4f a %.4f beat",d0,d1);ok(std::fabs(d0-.25)<.03&&std::fabs(d1-.0625)<.002,"Burst accelera",t);}
 {Rig r;r.put(0,0,0,.8,1,4);auto h=r.run(cyc-.05);bool g=h.size()==4;for(size_t i=1;g&&i<4;i++)g=std::fabs(h[i].b-h[i-1].b-.0625)<.001&&h[i].vel<h[i-1].vel;ok(g,"ratchet 4",std::to_string(h.size()));
  Rig m;fillAB(m);m.par[0]=1;h=m.run(cyc-.05);bool z=true;for(auto&x:h)if(x.v==0)z=false;ok(z&&h.size()==49,"mute");
  Rig p;for(int v=0;v<8;v++)for(int i=0;i<48;i++)p.put(0,v,i,.8,.3);h=p.run(cyc*3-.02);double f=h.size()/(8*48*3.0);sprintf(t,"%.3f",f);ok(std::fabs(f-.3)<.05,"probabilita' 30%",t);}
 {Rig r;fillAB(r);auto a=keys(r.run(cyc*8-.02));Rig q;fillAB(q);q.s->set(Seq::p_mut,.5);auto h=q.run(cyc*8-.02);vector<std::set<std::pair<int,int>>> c(8);for(auto&x:h){int k=(int)std::lround(x.b*4);c[std::min(7,k/48)].insert({x.v,k%48});}int d=0;for(int i=1;i<8;i++){for(auto&x:c[i])if(!c[i-1].count(x))d++;for(auto&x:c[i-1])if(!c[i].count(x))d++;}sprintf(t,"%.1f passi cambiano a ogni ciclo, %zu colpi contro %zu",d/7.0,h.size(),a.size());ok(d/7.0>1&&d/7.0<15,"Mutate cambia poco alla volta",t);}
 {Rig r;fillAB(r);r.loS=4;r.loL=8;r.pos=4;r.s->set(Seq::p_lon,1);r.s->set(Seq::p_ls,4);r.s->set(Seq::p_ll,8);auto h=r.run(8*60/93.5*3-.02);std::map<std::pair<int,int>,int> c;for(auto&x:h)c[{x.v,(int)std::lround(x.b*4)}]++;bool g=true;for(auto&x:c)if(x.second!=3)g=false;ok(g&&c.size()>30,"loop di Live: ogni colpo una volta a giro",std::to_string(c.size()));}
 // ---- voci
 const char*nm[]={"Kick","Snare","Tom","Metal","Noise","Click","Zap","Bass"};
 struct VP{double pit,swp,tim,dec,fm,rto,nz,cut,gat,drv,pan,lev;};
 VP vp[8]={{33,30,28,260,.1,1.41,.03,7000,2000,.35,0,0},{54,7,18,170,.25,1.73,.6,9500,140,.25,0,-3},{45,12,45,240,.2,1.5,.08,6000,2000,.2,-.3,-4},{76,0,20,200,.3,1.31,.05,14000,90,.1,.4,-9},{88,-12,60,110,.4,1.7,0,13000,60,.2,-.5,-5},{98,24,6,28,.2,2.1,.3,16000,2000,0,.6,-8},{60,36,70,190,.45,.51,0,8000,120,.3,.2,-9},{29,0,10,900,.12,1,0,900,420,.4,0,-4}};
 auto mk=[&](int v,vector<float>&st){auto e=std::make_unique<Voice>();e->bind_st({st.data(),128,1});e->prepare(SR);e->seedNoise(77+v);double q[]={(double)v,(double)v,vp[v].pit,vp[v].swp,vp[v].tim,vp[v].dec,vp[v].fm,vp[v].rto,vp[v].nz,vp[v].cut,vp[v].gat,vp[v].drv,vp[v].pan,1,vp[v].lev};int id[]={Voice::p_trk,Voice::p_typ,Voice::p_pit,Voice::p_swp,Voice::p_tim,Voice::p_dec,Voice::p_fm,Voice::p_rto,Voice::p_nzz,Voice::p_cut,Voice::p_gat,Voice::p_drv,Voice::p_pan,Voice::p_wid,Voice::p_lev};for(int i=0;i<15;i++)e->set(id[i],q[i]);return e;};
 for(int v=0;v<8;v++){vector<float> st(128,0);auto e=mk(v,st);double pk=0,last=0,mj=0,pr=0,dcs=0;bool fin=true;int N=96000;vector<double> y(N);for(int i=0;i<N;i++){double in[1]={i==100?1.0:0.0},o[2];e->tick(in,o);y[i]=o[0]+o[1];if(!std::isfinite(y[i]))fin=false;pk=std::max(pk,std::fabs(y[i])/2);dcs+=y[i];}
  for(int i=0;i<N;i++)if(std::fabs(y[i])/2>pk*.001)last=i;
  auto cl=std::chrono::steady_clock::now();for(int i=0;i<480000;i++){double in[1]={0},o[2];e->tick(in,o);}double rest=std::chrono::duration<double>(std::chrono::steady_clock::now()-cl).count()/10*100;
  cl=std::chrono::steady_clock::now();for(int i=0;i<480000;i++){double in[1]={i%4800==0?1.0:0},o[2];e->tick(in,o);}double busy=std::chrono::duration<double>(std::chrono::steady_clock::now()-cl).count()/10*100;
  sprintf(t,"picco %.2f, dura %.0f ms, CPU %.2f%% (a riposo %.2f%%)",pk,(last-100)/48,busy,rest);ok(fin&&pk>.1&&pk<1.6,nm[v],t);
  // colpo sopra un altro: salto massimo fra due campioni rispetto a un colpo solo
  (void)mj;(void)pr;}
 {vector<float> st(128,0);auto e=mk(7,st);e->set(Voice::p_drv,0);e->set(Voice::p_nzz,0);e->set(Voice::p_fm,0);e->set(Voice::p_gat,2000);double p=0,mj1=0,mj2=0;for(int i=0;i<30000;i++){double in[1]={i==0||i==11111?1.0:0},o[2];e->tick(in,o);double j=std::fabs(o[0]-p);p=o[0];if(i>2000&&i<11000)mj1=std::max(mj1,j);if(i>=11111&&i<11400)mj2=std::max(mj2,j);}sprintf(t,"salto %.4f contro %.4f in corsa",mj2,mj1);ok(mj2<mj1*6,"colpo ripetuto senza clic",t);}
 {vector<float> st(128,0);auto e=mk(0,st);e->set(Voice::p_swp,0);e->set(Voice::p_fm,0);e->set(Voice::p_nzz,0);e->set(Voice::p_drv,0);e->set(Voice::p_dec,5000);e->set(Voice::p_pit,69);st[16]=12;int z=0;double p=0;for(int i=0;i<48000;i++){double in[1]={i==0?1.0:0},o[2];e->tick(in,o);if(p<0&&o[0]>=0)z++;p=o[0];}sprintf(t,"%d Hz",z);ok(std::abs(z-880)<=2,"altezza: LA 440 piu' 12 del passo",t);
  auto g=mk(0,st);g->set(Voice::p_dec,5000);g->set(Voice::p_gat,50);int last=0;for(int i=0;i<48000;i++){double in[1]={i==0?1.0:0},o[2];g->tick(in,o);if(std::fabs(o[0])>.002)last=i;}sprintf(t,"%.1f ms",last/48.0);ok(last/48.0>50&&last/48.0<62,"Gate 50 ms",t);}
 for(int big=0;big<2;big++){auto s=std::make_unique<Space>();s->prepare(SR);s->set(Space::p_rom,1);s->set(Space::p_siz,.8);s->set(Space::p_rgt,100);s->set(Space::p_wid,0);Rig d;d.s->seedNoise(3);gen::Noise nz;double pk=0,df=0,tail=0,mid=0;for(int i=0;i<96000;i++){double x=i>9600&&i<10560?nz.noise()*(big?6:.5):0;double in[2]={x,x},o[2];s->tick(in,o);pk=std::max(pk,std::fabs(o[0]));df=std::max(df,std::fabs(o[0]-o[1]));if(i>12000&&i<14000)mid=std::max(mid,std::fabs(o[0]));if(i>17500)tail=std::max(tail,std::fabs(o[0]));}sprintf(t,"picco %.3f, stanza %.3f, dopo il gate %.5f",pk,mid,tail);ok(pk<=1&&df<1e-4&&mid>.02&&(big||mid<.5)&&tail<1e-4,"Room tagliata, mono a Width 0, tetto a 1",t);}
 // ---- brano di prova: pattern miei, A > B in 8 battute, burst, mutazioni
 {Rig r;auto P=[&](int ab,int v,std::initializer_list<int> l,double a=.85){int n=0;for(int i:l)r.put(ab,v,i,a*(n++%2?.75:1));};auto L=[&](int ab,int v,int i,int f,double x){r.dat[((ab*8+v)*64+i)*16+4+f]=(float)x;};
  P(0,0,{0,7,16,23,32,39,43},1);P(0,1,{4,12,20,28,36,46});P(0,2,{10,26,29,41});P(0,3,{2,5,13,18,24,34,37});P(0,4,{4,14,23,36,47});P(0,5,{0,2,4,6,8,10,12,14,16,18,20,22,24,26,28,30,32,34,36,38,40,42,44,46},.5);P(0,6,{15,31});P(0,7,{0,16,35});
  P(1,0,{0,3,11,14,22,25,33,36,44},1);P(1,1,{8,19,30,41});P(1,2,{5,6,7,16,27,38,39});P(1,3,{1,12,23,34,45});P(1,4,{8,9,19,30,31,41});P(1,5,{0,3,6,9,12,15,18,21,24,27,30,33,36,39,42,45},.6);P(1,6,{4,15,26,37,46});P(1,7,{0,11,22,33});
  for(int i=0;i<48;i++){L(0,3,i,0,(i*7)%5*3-6);L(1,3,i,0,(i*5)%7*2-7);L(0,2,i,0,i%3*4);L(1,2,i,0,-(i%4)*3);L(1,7,i,0,i==22?5:i==33?-2:0);L(0,4,i,5,(i%3-1)*.4);L(1,4,i,4,(i%4)*-.12);L(1,1,i,1,i==30?.5:-.2);L(1,6,i,0,(i%5)*3-6);}
  r.dat[((0*8+4)*64+47)*16+3]=4;r.dat[((1*8+1)*64+41)*16+3]=3;r.dat[((1*8+5)*64+21)*16+3]=3;
  r.s->set(Seq::p_seed,217);vector<vector<float>> dummy;vector<std::unique_ptr<Voice>> vs;for(int v=0;v<8;v++){vs.push_back(mk(v,r.st));}
  auto sp=std::make_unique<Space>();sp->prepare(SR);sp->set(Space::p_rom,.35);sp->set(Space::p_siz,.45);sp->set(Space::p_rgt,150);sp->set(Space::p_olv,-5);
  double beatS=60/93.5;int bars=21;long N=(long)(bars*4*beatS*SR);vector<int16_t> w;double inc=93.5/60/SR,pk=0;r.run(0);r.s->set(Seq::p_play,1);r.s->set(Seq::p_bars,8);auto cl=std::chrono::steady_clock::now();
  for(long k=0;k<N;k++){double bar=r.pos/4;if(k%64==0){r.s->set(Seq::p_bt,std::max(0.0,r.pos-.004));r.s->set(Seq::p_run,bar>=5?1:0);double m=bar<3?0:std::min(.45,(bar-3)*.03);r.s->set(Seq::p_mut,m);r.s->set(Seq::p_slk,bar<9?0:bar<17?(bar-9)*.05:.1);double wd=bar<7?0:std::min(.9,(bar-7)*.15);sp->set(Space::p_wid,wd);for(auto&v:vs)v->set(Voice::p_wid,wd);r.par[8+4]=(bar>12.5&&bar<13)?1:0;r.par[8+3]=(bar>16.5&&bar<17)?1:0;for(int v=0;v<6;v++)r.par[v]=(bar>=17&&bar<17.75&&v!=5)?1:0;}
   double in[1]={r.pos-std::floor(r.pos)},o[10];r.s->tick(in,o);double x[2]={0,0};for(int v=0;v<8;v++){double y[2];vs[v]->tick(&o[v],y);x[0]+=y[0]*.62;x[1]+=y[1]*.62;}double z[2];sp->tick(x,z);pk=std::max({pk,std::fabs(z[0]),std::fabs(z[1])});for(int c=0;c<2;c++)w.push_back((int16_t)std::lround(gen::clamp(z[c],-1,1)*32000));r.pos+=inc;}
  double el=std::chrono::duration<double>(std::chrono::steady_clock::now()-cl).count();sprintf(t,"%.1f s, picco %.2f, CPU di tutto il motore %.1f%% di un core",N/SR,pk,el/(N/SR)*100);ok(pk<=1,"brano di prova",t);
  FILE*f=fopen("demo.wav","wb");uint32_t db=(uint32_t)w.size()*2,u;uint16_t s;auto W4=[&](uint32_t a){u=a;fwrite(&u,4,1,f);};auto W2=[&](uint16_t a){s=a;fwrite(&s,2,1,f);};fwrite("RIFF",1,4,f);W4(36+db);fwrite("WAVEfmt ",1,8,f);W4(16);W2(1);W2(2);W4(48000);W4(192000);W2(4);W2(16);fwrite("data",1,4,f);W4(db);fwrite(w.data(),2,w.size(),f);fclose(f);
  f=fopen("dat.f32","wb");fwrite(r.dat.data(),4,r.dat.size(),f);fclose(f);}
 printf(bad?"FALLITI: %d\n":"tutto ok\n",bad);return bad;}
