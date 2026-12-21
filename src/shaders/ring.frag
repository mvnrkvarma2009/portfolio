varying vec2 surface;
uniform float sweep;
void main(){
 float r=length(surface);
 float a=atan(surface.y,surface.x);
 float rad=a/6.2831853+.5;
 float sheen=.5+.5*cos(a*2.+sweep);
 float soft=sheen*sheen;
 float aa=clamp(fwidth(r),.001,.005);
 vec3 col=vec3(.96,.975,1.)*(.109+.145*soft+.062*soft*soft);
 vec3 red=vec3(.96,.088,.05);
 if(r<.866||r>.987)col*=.5;
 float bevel=min(abs(r-.871),abs(r-.978));
 col+=vec3(.105+.13*sheen)*(1.-smoothstep(.002,.004+aa,bevel));
 if(abs(r-.891)<.009||abs(r-.953)<.003)col*=.26;
 if(abs(r-.892)<.004&&fract(rad*6.)<.77)col=red*.95;
 float stepper=abs(fract(rad*120.+.5)-.5);
 if(r>.957&&r<.976)col+=.21*(1.-smoothstep(.05,.15,stepper));
 float segment=fract(rad*12.);
 if(abs(segment-.5)<.0025&&r>.937&&r<.979)col+=.25;
 if(segment<.009)col*=.38;
 float fastener=length(vec2((segment-.5)*.487,r-.924));
 if(fastener<.019)col=vec3(.04);
 if(fastener<.015)col=vec3(.145+sheen*.22);
 if(fastener<.009)col=vec3(.055);
 if(abs(r-.84)<.006)col=red;
 col+=red*.15*(1.-smoothstep(.0,.034,abs(r-.845)));
 gl_FragColor=vec4(col,1.);
}
