#include "Seq.h"
#include <cstdio>
#include <memory>
#include <vector>
int main(){std::vector<float> d(16384),p(32,0),st(128,0);FILE*f=fopen("dat.f32","rb");fread(d.data(),4,16384,f);fclose(f);auto s=std::make_unique<Seq>();s->bind_dat({d.data(),16384,1});s->bind_par({p.data(),32,1});s->bind_st({st.data(),128,1});s->prepare(48000);
s->set(Seq::p_mset,2.45);s->set(Seq::p_mut,.5);s->set(Seq::p_slk,.4);s->set(Seq::p_seed,217);double inc=93.5/60/48000,pos=0;double in[1]={0},o[10];for(int i=0;i<64;i++)s->tick(in,o);s->set(Seq::p_play,1);
f=fopen("hits.txt","w");while(pos<48*20/4.0-.2){s->set(Seq::p_bt,pos);in[0]=pos-std::floor(pos);s->tick(in,o);for(int v=0;v<8;v++)if(o[v]>0)fprintf(f,"%d %.5f %.4f %.4f %.4f\n",v,o[8]*4,o[v],st[16+v*8],st[21+v*8]);pos+=inc;}fclose(f);}
