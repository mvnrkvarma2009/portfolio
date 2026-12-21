varying vec2 bladeUV;
varying float softLight;
float stripe(float x,float w){float d=max(0.,1.-abs(x)/w);return d*d;}
void main(){
 float u=bladeUV.x,v=bladeUV.y;
 float light=softLight*softLight;
 float face=.066+.105*u+.168*light+.045*light*light;
 face*=mix(.58,1.,smoothstep(0.,.31,v));
 face*=mix(.38,1.,smoothstep(.0,.25,u));
 face+=stripe(u-.978,.03)*.18+stripe(u-.932,.015)*.08;
 face*=.35+.65*smoothstep(.005,.035,min(u,1.-u));
 face*=1.-.64*stripe(u-.87,.018)*smoothstep(.2,.44,v);
 vec3 metal=vec3(.96,.98,1.)*face;
 vec3 red=vec3(1.,.075,.043);
 metal+=red*(stripe(v,.087)*.39+stripe(v-.018,.021)*.58+stripe(v-.94,.18)*.19);
 metal+=red*stripe(u-.88,.012)*smoothstep(.26,.32,v)*.24;
 float fast=length(vec2((u-.53)*.46,(v-.89)*.5));
 metal+=vec3(.19)*stripe(fast-.014,.004);
 metal*=.31+.69*smoothstep(.009,.013,fast);
 metal+=vec3(.21)*stripe(v-.985,.012);
 gl_FragColor=vec4(metal,1.);
}
